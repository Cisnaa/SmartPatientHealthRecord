using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Models;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmergencyAccessController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EmergencyAccessController(ApplicationDbContext context)
        {
            _context = context;
        }

        // ====================================================================
        // PATIENT ACTIONS (Authenticated)
        // ====================================================================

        [Authorize(Roles = "Patient")]
        [HttpPost("create")]
        public async Task<ActionResult<CreateEmergencyAccessResponseDto>> CreateEmergencyAccess([FromBody] CreateEmergencyAccessRequestDto? request)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients
                .Include(p => p.EmergencyProfile)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient not found.");

            // Revoke any previous active emergency sessions for this patient
            var now = DateTime.UtcNow;
            var activeSessions = await _context.EmergencyAccessSessions
                .Where(s => s.PatientId == patient.PatientId && !s.IsRevoked && s.ExpiresAt > now)
                .ToListAsync();

            foreach (var active in activeSessions)
            {
                active.IsRevoked = true;
                active.RevokedAt = now;

                _context.EmergencyAccessAudits.Add(new EmergencyAccessAudit
                {
                    EmergencyAccessSessionId = active.Id,
                    PatientId = patient.PatientId,
                    EventType = "EmergencyAccessRevoked",
                    CreatedAt = now,
                    ActorId = $"Patient:{patient.PatientId}",
                    IPAddress = GetClientIp(),
                    UserAgent = Request.Headers.UserAgent.ToString()
                });
            }

            // Generate cryptographically secure token (32 random bytes -> 64 hex characters)
            var tokenBytes = RandomNumberGenerator.GetBytes(32);
            var token = Convert.ToHexString(tokenBytes).ToLowerInvariant();
            var tokenHash = ComputeSha256Hash(token);

            var createdAt = DateTime.UtcNow;
            var expiresAt = createdAt.AddMinutes(15);

            var session = new EmergencyAccessSession
            {
                PatientId = patient.PatientId,
                TokenHash = tokenHash,
                CreatedAt = createdAt,
                ExpiresAt = expiresAt,
                IsRevoked = false,
                LocationLatitude = request?.Latitude,
                LocationLongitude = request?.Longitude,
                LocationAddress = request?.Address?.Trim()
            };

            _context.EmergencyAccessSessions.Add(session);
            await _context.SaveChangesAsync();

            // Record audit log
            _context.EmergencyAccessAudits.Add(new EmergencyAccessAudit
            {
                EmergencyAccessSessionId = session.Id,
                PatientId = patient.PatientId,
                EventType = "EmergencyAccessCreated",
                CreatedAt = createdAt,
                ActorId = $"Patient:{patient.PatientId}",
                IPAddress = GetClientIp(),
                UserAgent = Request.Headers.UserAgent.ToString()
            });
            await _context.SaveChangesAsync();

            var requestBaseUrl = $"{Request.Scheme}://{Request.Host}";
            var accessUrl = $"/emergency-access/{token}";

            return Ok(new CreateEmergencyAccessResponseDto
            {
                SessionId = session.Id,
                Token = token,
                AccessUrl = accessUrl,
                CreatedAt = createdAt,
                ExpiresAt = expiresAt,
                RemainingSeconds = 900 // Exactly 15 minutes
            });
        }

        [Authorize(Roles = "Patient")]
        [HttpGet("active")]
        public async Task<ActionResult<ActiveEmergencySessionDto>> GetActiveSession()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients
                .Include(p => p.EmergencyProfile)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient not found.");

            var now = DateTime.UtcNow;
            var activeSession = await _context.EmergencyAccessSessions
                .Where(s => s.PatientId == patient.PatientId && !s.IsRevoked && s.ExpiresAt > now)
                .OrderByDescending(s => s.CreatedAt)
                .FirstOrDefaultAsync();

            if (activeSession == null)
            {
                return Ok(new ActiveEmergencySessionDto
                {
                    HasActiveSession = false,
                    RemainingSeconds = 0
                });
            }

            var remainingSeconds = (int)Math.Max(0, (activeSession.ExpiresAt - now).TotalSeconds);
            var ep = patient.EmergencyProfile;
            var sharedItems = new List<string>();

            if (ep != null)
            {
                if (ep.ShareBloodGroup && !string.IsNullOrWhiteSpace(ep.BloodGroup))
                    sharedItems.Add("Blood Group");
                if (ep.ShareEmergencyContact && (!string.IsNullOrWhiteSpace(ep.EmergencyContactName) || !string.IsNullOrWhiteSpace(ep.EmergencyContactPhone)))
                    sharedItems.Add("Emergency Contact");
                if (ep.ShareEmergencyInformation && !string.IsNullOrWhiteSpace(ep.EmergencyInformation))
                    sharedItems.Add("Emergency Information");
            }
            if (activeSession.LocationLatitude.HasValue && activeSession.LocationLongitude.HasValue)
            {
                sharedItems.Add("Current Location");
            }

            return Ok(new ActiveEmergencySessionDto
            {
                HasActiveSession = true,
                SessionId = activeSession.Id,
                CreatedAt = activeSession.CreatedAt,
                ExpiresAt = activeSession.ExpiresAt,
                RemainingSeconds = remainingSeconds,
                Latitude = activeSession.LocationLatitude,
                Longitude = activeSession.LocationLongitude,
                Address = activeSession.LocationAddress,
                SharedItems = sharedItems
            });
        }

        [Authorize(Roles = "Patient")]
        [HttpPost("{sessionId:int}/revoke")]
        public async Task<IActionResult> RevokeEmergencyAccess(int sessionId)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null)
                return NotFound("Patient not found.");

            var session = await _context.EmergencyAccessSessions
                .FirstOrDefaultAsync(s => s.Id == sessionId && s.PatientId == patient.PatientId);

            if (session == null)
                return NotFound("Emergency access session not found.");

            if (!session.IsRevoked)
            {
                var now = DateTime.UtcNow;
                session.IsRevoked = true;
                session.RevokedAt = now;

                _context.EmergencyAccessAudits.Add(new EmergencyAccessAudit
                {
                    EmergencyAccessSessionId = session.Id,
                    PatientId = patient.PatientId,
                    EventType = "EmergencyAccessRevoked",
                    CreatedAt = now,
                    ActorId = $"Patient:{patient.PatientId}",
                    IPAddress = GetClientIp(),
                    UserAgent = Request.Headers.UserAgent.ToString()
                });

                await _context.SaveChangesAsync();

                // Notification removed per user request
            }

            return Ok(new { message = "Emergency access revoked successfully." });
        }

        // ====================================================================
        // PUBLIC EMERGENCY ACCESS VIEW (Unauthenticated / Dedicated token only)
        // ====================================================================

        [AllowAnonymous]
        [HttpGet("view/{token}")]
        public async Task<ActionResult<EmergencyAccessViewDto>> ViewEmergencyAccess(string token)
        {
            if (string.IsNullOrWhiteSpace(token) || token.Length < 16)
                return BadRequest(new { message = "Invalid emergency access token format." });

            var tokenHash = ComputeSha256Hash(token.Trim());

            var session = await _context.EmergencyAccessSessions
                .Include(s => s.Patient)
                    .ThenInclude(p => p.EmergencyProfile)
                .FirstOrDefaultAsync(s => s.TokenHash == tokenHash);

            if (session == null)
                return NotFound(new { message = "Emergency access link is invalid or does not exist." });

            var now = DateTime.UtcNow;

            if (session.IsRevoked)
            {
                return StatusCode(StatusCodes.Status410Gone, new
                {
                    message = "This emergency access session was revoked by the patient and is no longer available.",
                    isRevoked = true
                });
            }

            if (now >= session.ExpiresAt)
            {
                // Record expired audit if not already present
                var hasExpiredAudit = await _context.EmergencyAccessAudits
                    .AnyAsync(a => a.EmergencyAccessSessionId == session.Id && a.EventType == "EmergencyAccessExpired");

                if (!hasExpiredAudit)
                {
                    _context.EmergencyAccessAudits.Add(new EmergencyAccessAudit
                    {
                        EmergencyAccessSessionId = session.Id,
                        PatientId = session.PatientId,
                        EventType = "EmergencyAccessExpired",
                        CreatedAt = now,
                        ActorId = "System",
                        IPAddress = GetClientIp(),
                        UserAgent = Request.Headers.UserAgent.ToString()
                    });
                    await _context.SaveChangesAsync();
                }

                return StatusCode(StatusCodes.Status410Gone, new
                {
                    message = "This temporary emergency access link has expired. Access was limited to 15 minutes.",
                    isExpired = true
                });
            }

            // Log access audit event
            _context.EmergencyAccessAudits.Add(new EmergencyAccessAudit
            {
                EmergencyAccessSessionId = session.Id,
                PatientId = session.PatientId,
                EventType = "EmergencyAccessViewed",
                CreatedAt = now,
                ActorId = "PublicEmergencyViewer",
                IPAddress = GetClientIp(),
                UserAgent = Request.Headers.UserAgent.ToString()
            });
            await _context.SaveChangesAsync();

            // Expose ONLY explicitly approved Emergency Profile fields
            var patient = session.Patient;
            var ep = patient.EmergencyProfile;
            var remainingSeconds = (int)Math.Max(0, (session.ExpiresAt - now).TotalSeconds);

            var viewDto = new EmergencyAccessViewDto
            {
                PatientName = patient.FullName,
                PatientCode = patient.PatientCode,
                // Only provide blood group if explicitly enabled
                BloodGroup = (ep != null && ep.ShareBloodGroup && !string.IsNullOrWhiteSpace(ep.BloodGroup))
                    ? ep.BloodGroup
                    : null,
                // Only provide emergency contact name if explicitly enabled
                EmergencyContactName = (ep != null && ep.ShareEmergencyContact && !string.IsNullOrWhiteSpace(ep.EmergencyContactName))
                    ? ep.EmergencyContactName
                    : null,
                // Only provide emergency contact phone if explicitly enabled
                EmergencyContactPhone = (ep != null && ep.ShareEmergencyContact && !string.IsNullOrWhiteSpace(ep.EmergencyContactPhone))
                    ? ep.EmergencyContactPhone
                    : null,
                // Only provide emergency information notes if explicitly enabled
                EmergencyInformation = (ep != null && ep.ShareEmergencyInformation && !string.IsNullOrWhiteSpace(ep.EmergencyInformation))
                    ? ep.EmergencyInformation
                    : null,
                // Coordinates attached to session
                Latitude = session.LocationLatitude,
                Longitude = session.LocationLongitude,
                Address = session.LocationAddress,
                CreatedAt = session.CreatedAt,
                ExpiresAt = session.ExpiresAt,
                RemainingSeconds = remainingSeconds,
                IsActive = true
            };

            return Ok(viewDto);
        }

        // ====================================================================
        // HELPER METHODS
        // ====================================================================

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
        }

        private static string ComputeSha256Hash(string rawData)
        {
            using var sha256 = SHA256.Create();
            var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(rawData));
            return Convert.ToHexString(bytes).ToLowerInvariant();
        }

        private string? GetClientIp()
        {
            try
            {
                if (Request.Headers.TryGetValue("X-Forwarded-For", out var forwarded))
                {
                    var ip = forwarded.ToString().Split(',').FirstOrDefault()?.Trim();
                    if (!string.IsNullOrEmpty(ip)) return ip;
                }
                return HttpContext.Connection.RemoteIpAddress?.ToString();
            }
            catch
            {
                return null;
            }
        }
    }
}
