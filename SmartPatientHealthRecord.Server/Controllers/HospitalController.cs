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
    [Authorize(Roles = "Hospital")]
    public class HospitalController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public HospitalController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("profile")]
        public async Task<ActionResult<HospitalProfileDto>> GetProfile()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var hospital = await _context.Hospitals
                .Include(h => h.User)
                .AsNoTracking()
                .FirstOrDefaultAsync(h => h.UserId == userId);

            if (hospital == null)
                return NotFound("Hospital profile was not found.");

            return Ok(new HospitalProfileDto
            {
                HospitalId = hospital.HospitalId,
                HospitalCode = hospital.HospitalCode,
                HospitalName = hospital.HospitalName,
                LicenseNumber = hospital.LicenseNumber,
                RegistrationId = hospital.RegistrationId,
                Location = hospital.Location,
                Phone = hospital.Phone,
                Email = hospital.User.Email ?? string.Empty
            });
        }

        [HttpGet("dashboard")]
        public async Task<ActionResult<HospitalDashboardDto>> GetDashboard()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var hospital = await _context.Hospitals.AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return Forbid();

            // A patient is counted only after a medical record documents care from a doctor linked to this hospital.
            var visits = _context.MedicalRecords.AsNoTracking()
                .Include(record => record.Patient)
                .Where(record => record.Doctor.HospitalId == hospital.HospitalId);

            return Ok(new HospitalDashboardDto
            {
                TotalDoctors = await _context.Doctors.CountAsync(doctor => doctor.HospitalId == hospital.HospitalId),
                TotalPatients = await visits.Select(record => record.PatientId).Distinct().CountAsync(),
                PatientVisits = await visits.CountAsync(),
                RecentVisits = await visits.OrderByDescending(record => record.CreatedAt).Take(5)
                    .Select(record => new DashboardMedicalRecordDto
                    {
                        MedicalRecordId = record.MedicalRecordId,
                        PatientName = record.Patient.FullName,
                        Diagnosis = record.Diagnosis,
                        CreatedAt = record.CreatedAt
                    }).ToListAsync()
            });
        }

        [HttpPut("profile")]
        public async Task<ActionResult<HospitalProfileDto>> UpdateProfile(UpdateHospitalProfileDto request)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            if (string.IsNullOrWhiteSpace(request.HospitalName)) return BadRequest("Hospital name is required.");
            if (string.IsNullOrWhiteSpace(request.Location)) return BadRequest("Location is required.");
            if (string.IsNullOrWhiteSpace(request.Phone)) return BadRequest("Phone number is required.");
            if (string.IsNullOrWhiteSpace(request.Email)) return BadRequest("Email is required.");

            var hospital = await _context.Hospitals
                .Include(item => item.User)
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return NotFound("Hospital profile was not found.");

            hospital.HospitalName = request.HospitalName.Trim();
            hospital.Location = request.Location.Trim();
            hospital.Phone = request.Phone.Trim();
            hospital.User.Email = request.Email.Trim();
            await _context.SaveChangesAsync();

            return Ok(new HospitalProfileDto
            {
                HospitalId = hospital.HospitalId,
                HospitalCode = hospital.HospitalCode,
                HospitalName = hospital.HospitalName,
                LicenseNumber = hospital.LicenseNumber,
                RegistrationId = hospital.RegistrationId,
                Location = hospital.Location,
                Phone = hospital.Phone,
                Email = hospital.User.Email ?? string.Empty
            });
        }

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out userId
            );
        }
    }
}
