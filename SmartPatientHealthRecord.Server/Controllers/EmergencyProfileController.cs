using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Models;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Patient")]
    public class EmergencyProfileController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public EmergencyProfileController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<EmergencyProfileDto>> GetEmergencyProfile()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients
                .Include(p => p.EmergencyProfile)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient profile not found.");

            if (patient.EmergencyProfile == null)
            {
                // Return default values derived from patient profile, but with sharing disabled by default
                return Ok(new EmergencyProfileDto
                {
                    BloodGroup = patient.BloodGroup ?? string.Empty,
                    ShareBloodGroup = false,
                    EmergencyContactName = string.Empty,
                    EmergencyContactPhone = patient.EmergencyContact ?? string.Empty,
                    ShareEmergencyContact = false,
                    EmergencyInformation = string.Empty,
                    ShareEmergencyInformation = false,
                    IsEnabled = false,
                    UpdatedAt = null
                });
            }

            var ep = patient.EmergencyProfile;
            return Ok(new EmergencyProfileDto
            {
                BloodGroup = string.IsNullOrWhiteSpace(ep.BloodGroup) ? patient.BloodGroup : ep.BloodGroup,
                ShareBloodGroup = ep.ShareBloodGroup,
                EmergencyContactName = ep.EmergencyContactName,
                EmergencyContactPhone = string.IsNullOrWhiteSpace(ep.EmergencyContactPhone) ? patient.EmergencyContact : ep.EmergencyContactPhone,
                ShareEmergencyContact = ep.ShareEmergencyContact,
                EmergencyInformation = ep.EmergencyInformation,
                ShareEmergencyInformation = ep.ShareEmergencyInformation,
                IsEnabled = ep.IsEnabled,
                UpdatedAt = ep.UpdatedAt
            });
        }

        [HttpPut]
        public async Task<ActionResult<EmergencyProfileDto>> UpdateEmergencyProfile(UpdateEmergencyProfileDto request)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients
                .Include(p => p.EmergencyProfile)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient profile not found.");

            var ep = patient.EmergencyProfile;
            if (ep == null)
            {
                ep = new EmergencyProfile
                {
                    PatientId = patient.PatientId,
                    BloodGroup = (request.BloodGroup ?? patient.BloodGroup ?? string.Empty).Trim(),
                    ShareBloodGroup = request.ShareBloodGroup,
                    EmergencyContactName = (request.EmergencyContactName ?? string.Empty).Trim(),
                    EmergencyContactPhone = (request.EmergencyContactPhone ?? patient.EmergencyContact ?? string.Empty).Trim(),
                    ShareEmergencyContact = request.ShareEmergencyContact,
                    EmergencyInformation = (request.EmergencyInformation ?? string.Empty).Trim(),
                    ShareEmergencyInformation = request.ShareEmergencyInformation,
                    IsEnabled = request.IsEnabled,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                _context.EmergencyProfiles.Add(ep);
            }
            else
            {
                ep.BloodGroup = (request.BloodGroup ?? patient.BloodGroup ?? string.Empty).Trim();
                ep.ShareBloodGroup = request.ShareBloodGroup;
                ep.EmergencyContactName = (request.EmergencyContactName ?? string.Empty).Trim();
                ep.EmergencyContactPhone = (request.EmergencyContactPhone ?? patient.EmergencyContact ?? string.Empty).Trim();
                ep.ShareEmergencyContact = request.ShareEmergencyContact;
                ep.EmergencyInformation = (request.EmergencyInformation ?? string.Empty).Trim();
                ep.ShareEmergencyInformation = request.ShareEmergencyInformation;
                ep.IsEnabled = request.IsEnabled;
                ep.UpdatedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();

            return Ok(new EmergencyProfileDto
            {
                BloodGroup = ep.BloodGroup,
                ShareBloodGroup = ep.ShareBloodGroup,
                EmergencyContactName = ep.EmergencyContactName,
                EmergencyContactPhone = ep.EmergencyContactPhone,
                ShareEmergencyContact = ep.ShareEmergencyContact,
                EmergencyInformation = ep.EmergencyInformation,
                ShareEmergencyInformation = ep.ShareEmergencyInformation,
                IsEnabled = ep.IsEnabled,
                UpdatedAt = ep.UpdatedAt
            });
        }

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
        }
    }
}
