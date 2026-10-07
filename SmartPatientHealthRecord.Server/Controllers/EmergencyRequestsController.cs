using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Hubs;
using SmartPatientHealthRecord.Server.Models;
using System.Net.Http;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmergencyRequestsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IHubContext<EmergencyHub> _hubContext;

        public EmergencyRequestsController(ApplicationDbContext context, IHubContext<EmergencyHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        // ====================================================================
        // POST /api/EmergencyRequests (PATIENT CLICKS "CALL 108")
        // ====================================================================
        [Authorize(Roles = "Patient")]
        [HttpPost]
        public async Task<ActionResult<EmergencyRequestDto>> CreateEmergencyRequest([FromBody] CreateEmergencyRequestDto? request)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients
                .Include(p => p.EmergencyProfile)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient not found.");

            var now = DateTime.UtcNow;
            var ep = patient.EmergencyProfile;

            // Only attach explicitly approved emergency information from EmergencyProfile
            string? bloodGroupSnapshot = null;
            if (ep != null && ep.ShareBloodGroup && !string.IsNullOrWhiteSpace(ep.BloodGroup))
            {
                bloodGroupSnapshot = ep.BloodGroup;
            }
            else if (ep == null && !string.IsNullOrWhiteSpace(patient.BloodGroup))
            {
                // Fallback to basic profile if no emergency profile custom settings exist
                bloodGroupSnapshot = patient.BloodGroup;
            }

            string? contactNameSnapshot = null;
            string? contactPhoneSnapshot = null;
            if (ep != null && ep.ShareEmergencyContact)
            {
                contactNameSnapshot = ep.EmergencyContactName;
                contactPhoneSnapshot = !string.IsNullOrWhiteSpace(ep.EmergencyContactPhone)
                    ? ep.EmergencyContactPhone
                    : patient.EmergencyContact;
            }
            else if (ep == null && !string.IsNullOrWhiteSpace(patient.EmergencyContact))
            {
                contactPhoneSnapshot = patient.EmergencyContact;
            }

            string? emergencyInfoSnapshot = null;
            if (ep != null && ep.ShareEmergencyInformation && !string.IsNullOrWhiteSpace(ep.EmergencyInformation))
            {
                emergencyInfoSnapshot = ep.EmergencyInformation;
            }

            var hasLocation = request?.Latitude.HasValue == true && request?.Longitude.HasValue == true;

            var emergencyRequest = new EmergencyRequest
            {
                PatientId = patient.PatientId,
                PatientNameSnapshot = patient.FullName,
                PatientCodeSnapshot = patient.PatientCode,
                BloodGroupSnapshot = bloodGroupSnapshot,
                EmergencyContactNameSnapshot = contactNameSnapshot,
                EmergencyContactPhoneSnapshot = contactPhoneSnapshot,
                EmergencyInformationSnapshot = emergencyInfoSnapshot,
                Latitude = request?.Latitude,
                Longitude = request?.Longitude,
                LocationCapturedAt = hasLocation ? now : null,
                LocationAddress = request?.Address?.Trim(),
                CreatedAt = now,
                Status = "Received",
                PhoneCallInitiatedAt = now
            };

            _context.EmergencyRequests.Add(emergencyRequest);
            await _context.SaveChangesAsync();

            // Record Audits
            var ip = GetClientIp();
            var ua = Request.Headers.UserAgent.ToString();

            var audits = new List<EmergencyDispatchAudit>
            {
                new EmergencyDispatchAudit
                {
                    EmergencyRequestId = emergencyRequest.Id,
                    PatientId = patient.PatientId,
                    EventType = "EmergencyCreated",
                    CreatedAt = now,
                    ActorId = $"Patient:{patient.PatientId}",
                    Details = "Patient initiated CALL 108 emergency request.",
                    IPAddress = ip,
                    UserAgent = ua
                }
            };

            if (hasLocation)
            {
                audits.Add(new EmergencyDispatchAudit
                {
                    EmergencyRequestId = emergencyRequest.Id,
                    PatientId = patient.PatientId,
                    EventType = "LocationCaptured",
                    CreatedAt = now,
                    ActorId = $"Patient:{patient.PatientId}",
                    Details = $"GPS Coordinates: {request?.Latitude:F5}, {request?.Longitude:F5}",
                    IPAddress = ip,
                    UserAgent = ua
                });
            }

            audits.Add(new EmergencyDispatchAudit
            {
                EmergencyRequestId = emergencyRequest.Id,
                PatientId = patient.PatientId,
                EventType = "EmergencySentToControlRoom",
                CreatedAt = now,
                ActorId = "System",
                Details = "Dispatched event to MediRegister Emergency Control Room in real-time.",
                IPAddress = ip,
                UserAgent = ua
            });

            _context.EmergencyDispatchAudits.AddRange(audits);
            await _context.SaveChangesAsync();

            var responseDto = MapToDto(emergencyRequest, audits);

            // Broadcast real-time event to all connected Emergency Control Room dashboards
            try
            {
                await _hubContext.Clients.All.SendAsync("NewEmergencyRequest", responseDto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[SignalR Broadcast Warning] {ex.Message}");
            }

            return Ok(responseDto);
        }

        // ====================================================================
        // GET /api/EmergencyRequests/active (Check for current active emergency)
        // ====================================================================
        [Authorize(Roles = "Patient")]
        [HttpGet("active")]
        public async Task<ActionResult<EmergencyRequestDto?>> GetActiveEmergencyRequest()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null)
                return NotFound("Patient not found.");

            var active = await _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .Where(r => r.PatientId == patient.PatientId && (r.Status == "Received" || r.Status == "DispatcherViewed" || r.Status == "AmbulanceDispatched"))
                .OrderByDescending(r => r.CreatedAt)
                .FirstOrDefaultAsync();

            if (active == null)
                return Ok(null);

            return Ok(MapToDto(active, active.AuditLogs));
        }

        // ====================================================================
        // GET /api/EmergencyRequests/{id}
        // ====================================================================
        [Authorize]
        [HttpGet("{id:int}")]
        public async Task<ActionResult<EmergencyRequestDto>> GetEmergencyRequest(int id)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var role = User.FindFirstValue(ClaimTypes.Role);

            var req = await _context.EmergencyRequests
                .Include(r => r.Patient)
                .Include(r => r.AuditLogs)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null)
                return NotFound("Emergency request not found.");

            // Ordinary patients can only access their own emergency request
            if (role == "Patient" && req.Patient.UserId != userId)
                return Forbid();

            return Ok(MapToDto(req, req.AuditLogs));
        }

        // ====================================================================
        // POST /api/EmergencyRequests/{id}/cancel
        // ====================================================================
        [Authorize(Roles = "Patient")]
        [HttpPost("{id:int}/cancel")]
        public async Task<ActionResult<EmergencyRequestDto>> CancelEmergencyRequest(int id)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null)
                return NotFound("Patient not found.");

            var req = await _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .FirstOrDefaultAsync(r => r.Id == id && r.PatientId == patient.PatientId);

            if (req == null)
                return NotFound("Emergency request not found.");

            if (req.Status == "Completed" || req.Status == "Cancelled")
                return BadRequest("Emergency request is already completed or cancelled.");

            var now = DateTime.UtcNow;
            req.Status = "Cancelled";

            var audit = new EmergencyDispatchAudit
            {
                EmergencyRequestId = req.Id,
                PatientId = patient.PatientId,
                EventType = "EmergencyCancelled",
                CreatedAt = now,
                ActorId = $"Patient:{patient.PatientId}",
                Details = "Patient cancelled the emergency request.",
                IPAddress = GetClientIp(),
                UserAgent = Request.Headers.UserAgent.ToString()
            };

            _context.EmergencyDispatchAudits.Add(audit);
            await _context.SaveChangesAsync();

            var dto = MapToDto(req, req.AuditLogs);

            try
            {
                await _hubContext.Clients.All.SendAsync("EmergencyStatusUpdated", dto);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[SignalR Broadcast Warning] {ex.Message}");
            }

            return Ok(dto);
        }

        // ====================================================================
        // GET /api/EmergencyRequests/search-location?query=...
        // ====================================================================
        [HttpGet("search-location")]
        public async Task<IActionResult> SearchLocation([FromQuery] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return Ok(Array.Empty<object>());

            try
            {
                using var client = new HttpClient();
                client.DefaultRequestHeaders.Add("User-Agent", "SmartPatientHealthRecord/1.0");
                client.Timeout = TimeSpan.FromSeconds(5);

                var url = $"https://nominatim.openstreetmap.org/search?q={Uri.EscapeDataString(query)}&countrycodes=in&format=json&limit=5";
                var res = await client.GetAsync(url);
                if (res.IsSuccessStatusCode)
                {
                    var content = await res.Content.ReadAsStringAsync();
                    return Content(content, "application/json");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Geocoding Error] {ex.Message}");
            }

            return Ok(Array.Empty<object>());
        }

        // ====================================================================
        // GET /api/EmergencyRequests/reverse-geocode?lat=...&lon=...
        // ====================================================================
        [HttpGet("reverse-geocode")]
        public async Task<IActionResult> ReverseGeocode([FromQuery] double lat, [FromQuery] double lon)
        {
            try
            {
                using var client = new HttpClient();
                client.DefaultRequestHeaders.Add("User-Agent", "SmartPatientHealthRecord/1.0");
                client.Timeout = TimeSpan.FromSeconds(5);

                var url = $"https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lon}&format=json";
                var res = await client.GetAsync(url);
                if (res.IsSuccessStatusCode)
                {
                    var content = await res.Content.ReadAsStringAsync();
                    return Content(content, "application/json");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Reverse Geocoding Error] {ex.Message}");
            }

            return Ok(new { display_name = $"{lat:F5}°, {lon:F5}°" });
        }

        // ====================================================================
        // HELPER METHODS
        // ====================================================================
        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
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

        private static EmergencyRequestDto MapToDto(EmergencyRequest r, IEnumerable<EmergencyDispatchAudit>? audits)
        {
            return new EmergencyRequestDto
            {
                Id = r.Id,
                PatientId = r.PatientId,
                PatientName = r.PatientNameSnapshot,
                PatientCode = r.PatientCodeSnapshot,
                BloodGroup = r.BloodGroupSnapshot,
                EmergencyContactName = r.EmergencyContactNameSnapshot,
                EmergencyContactPhone = r.EmergencyContactPhoneSnapshot,
                EmergencyInformation = r.EmergencyInformationSnapshot,
                Latitude = r.Latitude,
                Longitude = r.Longitude,
                LocationCapturedAt = r.LocationCapturedAt.HasValue ? DateTime.SpecifyKind(r.LocationCapturedAt.Value, DateTimeKind.Utc) : null,
                LocationAddress = r.LocationAddress,
                CreatedAt = DateTime.SpecifyKind(r.CreatedAt, DateTimeKind.Utc),
                Status = r.Status,
                PhoneCallInitiatedAt = r.PhoneCallInitiatedAt.HasValue ? DateTime.SpecifyKind(r.PhoneCallInitiatedAt.Value, DateTimeKind.Utc) : null,
                DispatcherViewedAt = r.DispatcherViewedAt.HasValue ? DateTime.SpecifyKind(r.DispatcherViewedAt.Value, DateTimeKind.Utc) : null,
                DispatcherViewedBy = r.DispatcherViewedBy,
                DispatchedAt = r.DispatchedAt.HasValue ? DateTime.SpecifyKind(r.DispatchedAt.Value, DateTimeKind.Utc) : null,
                DispatchedBy = r.DispatchedBy,
                AmbulanceNotes = r.AmbulanceNotes,
                CompletedAt = r.CompletedAt.HasValue ? DateTime.SpecifyKind(r.CompletedAt.Value, DateTimeKind.Utc) : null,
                CompletedBy = r.CompletedBy,
                AuditLogs = (audits ?? Enumerable.Empty<EmergencyDispatchAudit>())
                    .OrderBy(a => a.CreatedAt)
                    .Select(a => new EmergencyDispatchAuditDto
                    {
                        Id = a.Id,
                        EventType = a.EventType,
                        CreatedAt = DateTime.SpecifyKind(a.CreatedAt, DateTimeKind.Utc),
                        ActorId = a.ActorId,
                        Details = a.Details
                    })
                    .ToList()
            };
        }
    }
}
