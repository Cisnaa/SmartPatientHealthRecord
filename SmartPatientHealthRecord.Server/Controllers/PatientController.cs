using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PatientController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PatientController(ApplicationDbContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Patient")]
        [HttpGet("profile")]
        public async Task<ActionResult<PatientProfileDto>> GetProfile()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var patient = await _context.Patients
                .Include(p => p.User)
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient profile was not found.");

            return Ok(ToProfileDto(patient));
        }

        [Authorize(Roles = "Patient")]
        [HttpPut("profile")]
        public async Task<ActionResult<PatientProfileDto>> UpdateProfile(UpdatePatientProfileDto request)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            if (request.DOB == default || request.DOB.Date > DateTime.UtcNow.Date)
                return BadRequest("Date of birth must be a valid date in the past.");

            var patient = await _context.Patients
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null)
                return NotFound("Patient profile was not found.");

            patient.FullName = request.FullName.Trim();
            patient.Gender = request.Gender.Trim();
            patient.DOB = request.DOB.Date;
            patient.BloodGroup = request.BloodGroup.Trim();
            patient.Phone = request.Phone.Trim();
            patient.Address = request.Address.Trim();
            patient.EmergencyContact = request.EmergencyContact.Trim();
            patient.User.Email = request.Email.Trim();

            await _context.SaveChangesAsync();
            return Ok(ToProfileDto(patient));
        }

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
        }

        private static PatientProfileDto ToProfileDto(Models.Patient patient)
        {
            return new PatientProfileDto
            {
                PatientId = patient.PatientId,
                PatientCode = patient.PatientCode,
                FullName = patient.FullName,
                Gender = patient.Gender,
                DOB = patient.DOB,
                BloodGroup = patient.BloodGroup,
                Phone = patient.Phone,
                Address = patient.Address,
                EmergencyContact = patient.EmergencyContact,
                Email = patient.User.Email
            };
        }
    }
}
