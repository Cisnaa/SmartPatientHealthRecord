using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Models;
using SmartPatientHealthRecord.Server.Services;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MedicalRecordsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificationService _notificationService;

        public MedicalRecordsController(
            ApplicationDbContext context,
            NotificationService notificationService)
        {
            _context = context;
            _notificationService = notificationService;
        }

        [HttpGet("my")]
        [Authorize(Roles = "Patient")]
        public async Task<ActionResult<IEnumerable<MedicalRecordDto>>> GetMyRecords()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var patient = await _context.Patients
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient == null) return Unauthorized();

            var records = await _context.MedicalRecords
                .Include(record => record.Doctor)
                .AsNoTracking()
                .Where(record => record.PatientId == patient.PatientId)
                .OrderByDescending(record => record.CreatedAt)
                .ToListAsync();

            var recordIds = records.Select(r => r.MedicalRecordId).ToList();

            var linkedDocs = await _context.MedicalDocuments
                .Include(d => d.MedicalTestResults)
                .AsNoTracking()
                .Where(d => d.PatientId == patient.PatientId && d.MedicalRecordId.HasValue && recordIds.Contains(d.MedicalRecordId.Value))
                .ToListAsync();

            var docsByRecordId = linkedDocs
                .GroupBy(d => d.MedicalRecordId!.Value)
                .ToDictionary(g => g.Key, g => g.ToList());

            var dtos = records.Select(record =>
            {
                var recordDocs = docsByRecordId.TryGetValue(record.MedicalRecordId, out var docs) ? docs : new List<MedicalDocument>();
                return ToDto(record, recordDocs);
            }).ToList();

            return Ok(dtos);
        }

        [HttpGet("patient/{patientId:int}")]
        [Authorize(Roles = "Doctor")]
        public async Task<ActionResult<IEnumerable<MedicalRecordDto>>> GetPatientRecords(int patientId)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctorExists = await _context.Doctors.AnyAsync(doctor => doctor.UserId == userId);
            if (!doctorExists) return Forbid();

            var patientExists = await _context.Patients.AnyAsync(patient => patient.PatientId == patientId);
            if (!patientExists) return NotFound("Patient was not found.");

            var records = await _context.MedicalRecords
                .Include(record => record.Doctor)
                .AsNoTracking()
                .Where(record => record.PatientId == patientId)
                .OrderByDescending(record => record.CreatedAt)
                .ToListAsync();

            var recordIds = records.Select(r => r.MedicalRecordId).ToList();

            var linkedDocs = await _context.MedicalDocuments
                .Include(d => d.MedicalTestResults)
                .AsNoTracking()
                .Where(d => d.PatientId == patientId && d.MedicalRecordId.HasValue && recordIds.Contains(d.MedicalRecordId.Value))
                .ToListAsync();

            var docsByRecordId = linkedDocs
                .GroupBy(d => d.MedicalRecordId!.Value)
                .ToDictionary(g => g.Key, g => g.ToList());

            var dtos = records.Select(record =>
            {
                var recordDocs = docsByRecordId.TryGetValue(record.MedicalRecordId, out var docs) ? docs : new List<MedicalDocument>();
                return ToDto(record, recordDocs);
            }).ToList();

            return Ok(dtos);
        }

        [HttpPost]
        [Authorize(Roles = "Doctor")]
        public async Task<ActionResult<MedicalRecordDto>> Create(CreateMedicalRecordDto request)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctor = await _context.Doctors
                .AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (doctor == null) return Forbid();

            var patient = await _context.Patients.FirstOrDefaultAsync(p => p.PatientId == request.PatientId);
            if (patient == null) return NotFound("Patient was not found.");

            var record = new MedicalRecord
            {
                PatientId = request.PatientId,
                DoctorId = doctor.DoctorId,
                Diagnosis = request.Diagnosis.Trim(),
                Symptoms = request.Symptoms.Trim(),
                Notes = request.Notes.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _context.MedicalRecords.Add(record);
            await _context.SaveChangesAsync();

            // Trigger notification for the patient
            await _notificationService.CreateNotificationAsync(
                userId: patient.UserId,
                title: "New Consultation Record",
                message: $"Dr. {doctor.FullName} added a new consultation to your medical record.",
                type: "MedicalRecord",
                relatedEntityId: record.MedicalRecordId);

            var response = new MedicalRecordDto
            {
                MedicalRecordId = record.MedicalRecordId,
                PatientId = record.PatientId,
                DoctorId = doctor.DoctorId,
                DoctorName = doctor.FullName,
                Diagnosis = record.Diagnosis,
                Symptoms = record.Symptoms,
                Notes = record.Notes,
                CreatedAt = record.CreatedAt
            };

            return CreatedAtAction(nameof(GetPatientRecords), new { patientId = record.PatientId }, response);
        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Doctor")]
        public async Task<IActionResult> Delete(int id)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctor = await _context.Doctors
                .AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (doctor == null) return Forbid();

            var record = await _context.MedicalRecords
                .FirstOrDefaultAsync(item => item.MedicalRecordId == id);
            if (record == null) return NotFound("Medical record was not found.");

            // The data model links medical documents to a record with
            // DeleteBehavior.Restrict. Documents must not be cascaded away,
            // so a record that still has linked documents cannot be removed.
            var hasLinkedDocuments = await _context.MedicalDocuments
                .AnyAsync(document => document.MedicalRecordId == id);
            if (hasLinkedDocuments)
            {
                return Conflict("This medical record has linked medical documents and cannot be deleted.");
            }

            _context.MedicalRecords.Remove(record);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool TryGetUserId(out int userId) => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);

        private static MedicalRecordDto ToDto(MedicalRecord record, List<MedicalDocument>? docs = null) => new()
        {
            MedicalRecordId = record.MedicalRecordId,
            PatientId = record.PatientId,
            DoctorId = record.DoctorId,
            DoctorName = record.Doctor != null ? record.Doctor.FullName : string.Empty,
            Diagnosis = record.Diagnosis,
            Symptoms = record.Symptoms,
            Notes = record.Notes,
            CreatedAt = record.CreatedAt,
            Documents = docs?.Select(d => new MedicalRecordDocumentDto
            {
                MedicalDocumentId = d.MedicalDocumentId,
                MedicalRecordId = d.MedicalRecordId,
                FileName = d.FileName,
                FileType = d.FileType,
                ProcessingStatus = d.ProcessingStatus,
                UploadedAt = d.UploadedAt,
                TestResults = d.MedicalTestResults
                    .Where(t => !t.TestName.Contains("Date of Birth", StringComparison.OrdinalIgnoreCase))
                    .Select(t => new MedicalTestResultDto
                    {
                        MedicalTestResultId = t.MedicalTestResultId,
                        MedicalDocumentId = t.MedicalDocumentId,
                        TestName = t.TestName,
                        ResultValue = t.ResultValue,
                        Unit = t.Unit,
                        ReferenceRange = t.ReferenceRange,
                        Status = t.Status
                    }).ToList()
            }).ToList() ?? new List<MedicalRecordDocumentDto>()
        };
    }
}
