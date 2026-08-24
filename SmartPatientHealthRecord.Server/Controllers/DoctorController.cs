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
    [Authorize(Roles = "Doctor")]
    public class DoctorController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public DoctorController(ApplicationDbContext context) => _context = context;

        [HttpGet("profile")]
        public async Task<ActionResult<DoctorProfileDto>> GetProfile()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctor = await _context.Doctors
                .Include(item => item.User)
                .Include(item => item.Hospital)
                .AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (doctor == null) return NotFound("Doctor profile was not found.");

            return Ok(ToProfileDto(doctor));
        }

        [HttpGet("dashboard")]
        public async Task<ActionResult<DoctorDashboardDto>> GetDashboard()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctor = await _context.Doctors.AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (doctor == null) return Forbid();

            var records = _context.MedicalRecords.AsNoTracking()
                .Include(record => record.Patient)
                .Where(record => record.DoctorId == doctor.DoctorId);

            return Ok(new DoctorDashboardDto
            {
                ActivePatients = await records.Select(record => record.PatientId).Distinct().CountAsync(),
                TotalRecords = await records.CountAsync(),
                RecentReports = await records.OrderByDescending(record => record.CreatedAt).Take(5)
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
        public async Task<ActionResult<DoctorProfileDto>> UpdateProfile(
            UpdateDoctorProfileDto request)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            if (string.IsNullOrWhiteSpace(request.FullName))
                return BadRequest("Full name is required.");

            if (string.IsNullOrWhiteSpace(request.Specialization))
                return BadRequest("Specialization is required.");

            if (string.IsNullOrWhiteSpace(request.Phone))
                return BadRequest("Phone number is required.");

            if (string.IsNullOrWhiteSpace(request.Email))
                return BadRequest("Email is required.");

            var doctor = await _context.Doctors
                .Include(d => d.User)
                .Include(d => d.Hospital)
                .FirstOrDefaultAsync(d => d.UserId == userId);

            if (doctor == null)
                return NotFound("Doctor profile was not found.");

            // Editable doctor information
            doctor.FullName = request.FullName.Trim();
            doctor.Specialization = request.Specialization.Trim();
            doctor.Phone = request.Phone.Trim();

            // Email belongs to the User account
            doctor.User.Email = request.Email.Trim();

            await _context.SaveChangesAsync();

            return Ok(ToProfileDto(doctor));
        }

        [HttpGet("patients")]
        public async Task<ActionResult<IEnumerable<DoctorPatientDto>>> SearchPatients([FromQuery] string? query)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();
            if (!await _context.Doctors.AnyAsync(item => item.UserId == userId)) return Forbid();
            if (string.IsNullOrWhiteSpace(query)) return Ok(Array.Empty<DoctorPatientDto>());

            query = query.Trim();
            var patientId = int.TryParse(query, out var parsedId) ? parsedId : (int?)null;
            var patients = await _context.Patients.AsNoTracking()
                .Where(patient => (patientId.HasValue && patient.PatientId == patientId.Value)
                    || patient.FullName.Contains(query)
                    || patient.Phone.Contains(query))
                .OrderBy(patient => patient.FullName)
                .Take(25)
                .Select(patient => ToPatientDto(patient))
                .ToListAsync();
            return Ok(patients);
        }

        [HttpGet("patients/{patientId:int}")]
        public async Task<ActionResult<DoctorPatientDto>> GetPatient(int patientId)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();
            if (!await _context.Doctors.AnyAsync(item => item.UserId == userId)) return Forbid();

            var patient = await _context.Patients.AsNoTracking().FirstOrDefaultAsync(item => item.PatientId == patientId);
            if (patient == null) return NotFound("Patient was not found.");
            return Ok(ToPatientDto(patient));
        }

        private bool TryGetUserId(out int userId) => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
        private static DoctorProfileDto ToProfileDto(Models.Doctor doctor) => new()
        {
            DoctorId = doctor.DoctorId, DoctorCode = doctor.DoctorCode, FullName = doctor.FullName,
            MedicalRegistrationNumber = doctor.MedicalRegistrationNumber,
            Specialization = doctor.Specialization, Phone = doctor.Phone,
            Email = doctor.User.Email, HospitalId = doctor.HospitalId,
            HospitalName = doctor.Hospital?.HospitalName
        };
        private static DoctorPatientDto ToPatientDto(Models.Patient patient) => new()
        {
            PatientId = patient.PatientId, FullName = patient.FullName, Gender = patient.Gender,
            DOB = patient.DOB, BloodGroup = patient.BloodGroup, Phone = patient.Phone
        };
    }
}
