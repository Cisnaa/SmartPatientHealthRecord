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
                TotalDoctors = await _context.Doctors
        .CountAsync(doctor => doctor.HospitalId == hospital.HospitalId),

    TotalPatients = await visits
        .Select(record => record.PatientId)
        .Distinct()
        .CountAsync(),

    PatientVisits = await visits.CountAsync(),

    TotalMedicalRecords = await visits.CountAsync(),

    RecentVisits = await visits
        .OrderByDescending(record => record.CreatedAt)
        .Take(5)
        .Select(record => new DashboardMedicalRecordDto
        {
            MedicalRecordId = record.MedicalRecordId,
            PatientName = record.Patient.FullName,
            Diagnosis = record.Diagnosis,
            CreatedAt = record.CreatedAt
        })
        .ToListAsync()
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

        [HttpGet("doctors")]
        public async Task<ActionResult<IEnumerable<HospitalDoctorDto>>> GetDoctors([FromQuery] string? query)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();
            var hospital = await _context.Hospitals.AsNoTracking().FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return Forbid();

            IQueryable<Models.Doctor> doctors = _context.Doctors.AsNoTracking().Include(doctor => doctor.User)
                .Where(doctor => doctor.HospitalId == hospital.HospitalId);
            if (!string.IsNullOrWhiteSpace(query))
            {
                var term = query.Trim();
                doctors = doctors.Where(doctor => doctor.FullName.Contains(term)
                    || doctor.DoctorCode.Contains(term)
                    || doctor.Specialization.Contains(term));
            }

            return Ok(await doctors.OrderBy(doctor => doctor.FullName).Select(doctor => new HospitalDoctorDto
            {
                DoctorCode = doctor.DoctorCode,
                FullName = doctor.FullName,
                MedicalRegistrationNumber = doctor.MedicalRegistrationNumber,
                Specialization = doctor.Specialization,
                Phone = doctor.Phone,
                Email = doctor.User.Email
            }).ToListAsync());
        }

        [HttpGet("doctors/{doctorCode}")]
        public async Task<ActionResult<HospitalDoctorDto>> GetDoctorDetails(string doctorCode)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();
            var hospital = await _context.Hospitals.AsNoTracking().FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return Forbid();

            // Doctor ownership is enforced in the same query: a doctor can only be returned
            // when it belongs to the authenticated hospital, never by DoctorCode alone.
            var doctor = await _context.Doctors.AsNoTracking().Include(item => item.User)
                .FirstOrDefaultAsync(item => item.DoctorCode == doctorCode && item.HospitalId == hospital.HospitalId);

            if (doctor == null)
                return NotFound("Doctor was not found for this hospital.");

            return Ok(new HospitalDoctorDto
            {
                DoctorCode = doctor.DoctorCode,
                FullName = doctor.FullName,
                MedicalRegistrationNumber = doctor.MedicalRegistrationNumber,
                Specialization = doctor.Specialization,
                Phone = doctor.Phone,
                Email = doctor.User.Email
            });
        }

        [HttpGet("patients")]
        public async Task<ActionResult<IEnumerable<HospitalPatientDto>>> GetPatients([FromQuery] string? query)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();
            var hospital = await _context.Hospitals.AsNoTracking().FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return Forbid();

            var patients = _context.MedicalRecords.AsNoTracking()
                .Where(record => record.Doctor.HospitalId == hospital.HospitalId)
                .Select(record => record.Patient)
                .Distinct();
            if (!string.IsNullOrWhiteSpace(query))
            {
                var term = query.Trim();
                patients = patients.Where(patient => patient.FullName.Contains(term) || patient.PatientCode.Contains(term));
            }

            return Ok(await patients.OrderBy(patient => patient.FullName).Select(patient => new HospitalPatientDto
            {
                PatientCode = patient.PatientCode,
                FullName = patient.FullName,
                Gender = patient.Gender,
                DOB = patient.DOB,
                BloodGroup = patient.BloodGroup,
                Phone = patient.Phone
            }).ToListAsync());
        }
        [HttpGet("patients/{patientCode}")]
public async Task<ActionResult<HospitalPatientDetailsDto>> GetPatientDetails(
    string patientCode)
{
    if (!TryGetUserId(out var userId))
        return Unauthorized();

    var hospital = await _context.Hospitals
        .AsNoTracking()
        .FirstOrDefaultAsync(item => item.UserId == userId);

    if (hospital == null)
        return Forbid();

    var patient = await _context.Patients
        .AsNoTracking()
        .Include(p => p.MedicalRecords)
            .ThenInclude(record => record.Doctor)
        .FirstOrDefaultAsync(p =>
            p.PatientCode == patientCode &&
            p.MedicalRecords.Any(record =>
                record.Doctor.HospitalId == hospital.HospitalId));

    if (patient == null)
        return NotFound("Patient was not found for this hospital.");

    var records = patient.MedicalRecords
        .Where(record => record.Doctor.HospitalId == hospital.HospitalId)
        .OrderByDescending(record => record.CreatedAt)
        .Select(record => new HospitalPatientMedicalRecordDto
        {
            MedicalRecordId = record.MedicalRecordId,
            DoctorName = record.Doctor.FullName,
            DoctorCode = record.Doctor.DoctorCode,
            Diagnosis = record.Diagnosis,
            Symptoms = record.Symptoms,
            Notes = record.Notes,
            CreatedAt = record.CreatedAt
        })
        .ToList();

    return Ok(new HospitalPatientDetailsDto
    {
        PatientCode = patient.PatientCode,
        FullName = patient.FullName,
        Gender = patient.Gender,
        DOB = patient.DOB,
        Occupation = patient.Occupation,
        BloodGroup = patient.BloodGroup,
        Phone = patient.Phone,
        Address = patient.Address,
        EmergencyContact = patient.EmergencyContact,
        MedicalRecords = records
    });
}

        [HttpGet("medical-records")]
        public async Task<ActionResult<IEnumerable<HospitalMedicalRecordDto>>> GetMedicalRecords([FromQuery] string? query)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();
            var hospital = await _context.Hospitals.AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return Forbid();

            IQueryable<Models.MedicalRecord> records = _context.MedicalRecords.AsNoTracking()
                .Include(record => record.Patient)
                .Include(record => record.Doctor)
                .Where(record => record.Doctor.HospitalId == hospital.HospitalId);

            if (!string.IsNullOrWhiteSpace(query))
            {
                var term = query.Trim();
                records = records.Where(record => record.Patient.FullName.Contains(term)
                    || record.Patient.PatientCode.Contains(term)
                    || record.Doctor.FullName.Contains(term)
                    || record.Doctor.DoctorCode.Contains(term)
                    || record.Diagnosis.Contains(term));
            }

            return Ok(await records.OrderByDescending(record => record.CreatedAt)
                .Select(record => new HospitalMedicalRecordDto
                {
                    MedicalRecordId = record.MedicalRecordId,
                    PatientName = record.Patient.FullName,
                    PatientCode = record.Patient.PatientCode,
                    DoctorName = record.Doctor.FullName,
                    DoctorCode = record.Doctor.DoctorCode,
                    Diagnosis = record.Diagnosis,
                    Symptoms = record.Symptoms,
                    Notes = record.Notes,
                    CreatedAt = record.CreatedAt
                }).ToListAsync());
        }

        [HttpGet("medical-records/{id:int}")]
        public async Task<ActionResult<HospitalMedicalRecordDto>> GetMedicalRecordDetails(int id)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var hospital = await _context.Hospitals.AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (hospital == null) return Forbid();

            // The hospital condition is part of the record lookup so an ID from a
            // different hospital is never returned.
            var record = await _context.MedicalRecords.AsNoTracking()
                .Where(item => item.MedicalRecordId == id
                    && item.Doctor.HospitalId == hospital.HospitalId)
                .Select(item => new HospitalMedicalRecordDto
                {
                    MedicalRecordId = item.MedicalRecordId,
                    PatientName = item.Patient.FullName,
                    PatientCode = item.Patient.PatientCode,
                    DoctorName = item.Doctor.FullName,
                    DoctorCode = item.Doctor.DoctorCode,
                    Diagnosis = item.Diagnosis,
                    Symptoms = item.Symptoms,
                    Notes = item.Notes,
                    CreatedAt = item.CreatedAt
                })
                .FirstOrDefaultAsync();

            if (record == null)
                return NotFound("Medical record was not found for this hospital.");

            return Ok(record);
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
