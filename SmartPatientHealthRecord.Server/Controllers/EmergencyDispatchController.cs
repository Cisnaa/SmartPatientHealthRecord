using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Hubs;
using SmartPatientHealthRecord.Server.Models;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "EmergencyDispatcher,Hospital")]
    public class EmergencyDispatchController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IHubContext<EmergencyHub> _hubContext;

        public EmergencyDispatchController(ApplicationDbContext context, IHubContext<EmergencyHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        // ====================================================================
        // GET /api/EmergencyDispatch/requests
        // ====================================================================
        [HttpGet("requests")]
        public async Task<ActionResult<List<EmergencyRequestDto>>> GetAllRequests([FromQuery] string? status = null, [FromQuery] bool activeOnly = false)
        {
            var query = _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .AsNoTracking();

            if (activeOnly)
            {
                query = query.Where(r => r.Status == "Received" || r.Status == "DispatcherViewed" || r.Status == "AmbulanceDispatched");
            }
            else if (!string.IsNullOrWhiteSpace(status) && !status.Equals("All", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(r => r.Status == status);
            }

            var list = await query
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return Ok(list.Select(r => MapToDto(r, r.AuditLogs)).ToList());
        }

        // ====================================================================
        // GET /api/EmergencyDispatch/requests/{id}
        // ====================================================================
        [HttpGet("requests/{id:int}")]
        public async Task<ActionResult<EmergencyRequestDto>> GetRequestById(int id)
        {
            var req = await _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null)
                return NotFound("Emergency request not found.");

            return Ok(MapToDto(req, req.AuditLogs));
        }

        // ====================================================================
        // POST /api/EmergencyDispatch/requests/{id}/view
        // ====================================================================
        [HttpPost("requests/{id:int}/view")]
        public async Task<ActionResult<EmergencyRequestDto>> MarkAsViewed(int id)
        {
            var req = await _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null)
                return NotFound("Emergency request not found.");

            var now = DateTime.UtcNow;
            var dispatcherName = User.Identity?.Name ?? "EmergencyDispatcher";

            if (req.Status == "Received")
            {
                req.Status = "DispatcherViewed";
            }

            req.DispatcherViewedAt = req.DispatcherViewedAt ?? now;
            req.DispatcherViewedBy = dispatcherName;

            var audit = new EmergencyDispatchAudit
            {
                EmergencyRequestId = req.Id,
                PatientId = req.PatientId,
                EventType = "DispatcherViewed",
                CreatedAt = now,
                ActorId = dispatcherName,
                Details = $"Control room dispatcher ({dispatcherName}) opened and viewed emergency details.",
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
        // POST /api/EmergencyDispatch/requests/{id}/dispatch
        // ====================================================================
        [HttpPost("requests/{id:int}/dispatch")]
        public async Task<ActionResult<EmergencyRequestDto>> DispatchAmbulance(int id, [FromBody] DispatchAmbulanceRequestDto? body)
        {
            var req = await _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null)
                return NotFound("Emergency request not found.");

            var now = DateTime.UtcNow;
            var dispatcherName = User.Identity?.Name ?? "EmergencyDispatcher";

            req.Status = "AmbulanceDispatched";
            req.DispatchedAt = now;
            req.DispatchedBy = dispatcherName;
            req.AmbulanceNotes = !string.IsNullOrWhiteSpace(body?.Notes)
                ? body.Notes.Trim()
                : "Ambulance Unit 108 dispatched to patient emergency location.";

            var audit = new EmergencyDispatchAudit
            {
                EmergencyRequestId = req.Id,
                PatientId = req.PatientId,
                EventType = "AmbulanceDispatchSimulated",
                CreatedAt = now,
                ActorId = dispatcherName,
                Details = $"Simulated emergency ambulance dispatch. Notes: {req.AmbulanceNotes}",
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
        // POST /api/EmergencyDispatch/requests/{id}/complete
        // ====================================================================
        [HttpPost("requests/{id:int}/complete")]
        public async Task<ActionResult<EmergencyRequestDto>> CompleteEmergency(int id, [FromBody] CompleteEmergencyRequestDto? body)
        {
            var req = await _context.EmergencyRequests
                .Include(r => r.AuditLogs)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (req == null)
                return NotFound("Emergency request not found.");

            var now = DateTime.UtcNow;
            var dispatcherName = User.Identity?.Name ?? "EmergencyDispatcher";

            req.Status = "Completed";
            req.CompletedAt = now;
            req.CompletedBy = dispatcherName;

            var audit = new EmergencyDispatchAudit
            {
                EmergencyRequestId = req.Id,
                PatientId = req.PatientId,
                EventType = "EmergencyCompleted",
                CreatedAt = now,
                ActorId = dispatcherName,
                Details = !string.IsNullOrWhiteSpace(body?.Notes)
                    ? $"Emergency completed. Notes: {body.Notes.Trim()}"
                    : "Emergency incident marked completed by control room dispatcher.",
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
        // HELPER METHODS
        // ====================================================================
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
