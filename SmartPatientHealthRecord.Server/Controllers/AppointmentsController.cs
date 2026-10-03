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
    public class AppointmentsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly NotificationService _notificationService;

        public AppointmentsController(
            ApplicationDbContext context,
            NotificationService notificationService)
        {
            _context = context;
            _notificationService = notificationService;
        }

        // =========================================================
        // GET: api/Appointments/my (Patient's appointments)
        // =========================================================
        [HttpGet("my")]
        [Authorize(Roles = "Patient")]
        public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetMyPatientAppointments()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var patient = await _context.Patients
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null) return NotFound("Patient profile not found.");

            var appointments = await _context.Appointments
                .Include(a => a.Doctor)
                    .ThenInclude(d => d.Hospital)
                .AsNoTracking()
                .Where(a => a.PatientId == patient.PatientId)
                .OrderByDescending(a => a.AppointmentDate)
                .ThenByDescending(a => a.CreatedAt)
                .Select(a => ToDto(a, patient, a.Doctor))
                .ToListAsync();

            return Ok(appointments);
        }

        // =========================================================
        // GET: api/Appointments/doctor (Doctor's appointments)
        // =========================================================
        [HttpGet("doctor")]
        [Authorize(Roles = "Doctor")]
        public async Task<ActionResult<IEnumerable<AppointmentDto>>> GetMyDoctorAppointments()
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctor = await _context.Doctors
                .Include(d => d.Hospital)
                .AsNoTracking()
                .FirstOrDefaultAsync(d => d.UserId == userId);

            if (doctor == null) return NotFound("Doctor profile not found.");

            var appointments = await _context.Appointments
                .Include(a => a.Patient)
                .AsNoTracking()
                .Where(a => a.DoctorId == doctor.DoctorId)
                .OrderByDescending(a => a.AppointmentDate)
                .ThenByDescending(a => a.CreatedAt)
                .Select(a => ToDto(a, a.Patient, doctor))
                .ToListAsync();

            return Ok(appointments);
        }

        // =========================================================
        // GET: api/Appointments/doctors (List of available doctors)
        // =========================================================
        [HttpGet("doctors")]
        public async Task<ActionResult<IEnumerable<AvailableDoctorDto>>> GetAvailableDoctors()
        {
            var doctors = await _context.Doctors
                .Include(d => d.Hospital)
                .AsNoTracking()
                .OrderBy(d => d.FullName)
                .Select(d => new AvailableDoctorDto
                {
                    DoctorId = d.DoctorId,
                    DoctorCode = d.DoctorCode,
                    FullName = d.FullName,
                    Specialization = d.Specialization,
                    HospitalName = d.Hospital != null ? d.Hospital.HospitalName : null,
                    Phone = d.Phone
                })
                .ToListAsync();

            return Ok(doctors);
        }

        // =========================================================
        // GET: api/Appointments/doctor/{doctorId}/booked-slots
        // =========================================================
        [HttpGet("doctor/{doctorId:int}/booked-slots")]
        public async Task<ActionResult<IEnumerable<string>>> GetDoctorBookedSlots(
            int doctorId,
            [FromQuery] DateTime date)
        {
            var dateOnly = date.Date;

            var bookedTimes = await _context.Appointments
                .AsNoTracking()
                .Where(a => a.DoctorId == doctorId &&
                            a.AppointmentDate.Date == dateOnly &&
                            (a.Status == "Confirmed" || a.Status == "Pending"))
                .Select(a => a.AppointmentTime)
                .ToListAsync();

            return Ok(bookedTimes);
        }

        // =========================================================
        // POST: api/Appointments (Patient requests an appointment)
        // =========================================================
        [HttpPost]
        [Authorize(Roles = "Patient")]
        public async Task<ActionResult<AppointmentDto>> Create(CreateAppointmentDto request)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var patient = await _context.Patients
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (patient == null) return NotFound("Patient profile not found.");

            // 1. Validate date not in the past
            if (request.AppointmentDate.Date < DateTime.UtcNow.Date)
            {
                return BadRequest("Appointment date cannot be in the past.");
            }

            // 2. Validate doctor exists
            var doctor = await _context.Doctors
                .Include(d => d.Hospital)
                .FirstOrDefaultAsync(d => d.DoctorId == request.DoctorId);

            if (doctor == null) return NotFound("Doctor was not found.");

            // 3. Double-booking check: Prevent Confirmed appointments at the exact same slot
            var hasConflict = await _context.Appointments.AnyAsync(a =>
                a.DoctorId == request.DoctorId &&
                a.AppointmentDate.Date == request.AppointmentDate.Date &&
                a.AppointmentTime == request.AppointmentTime.Trim() &&
                a.Status == "Confirmed");

            if (hasConflict)
            {
                return BadRequest("This time slot is no longer available.");
            }

            // 4. Create appointment
            var appointment = new Appointment
            {
                PatientId = patient.PatientId,
                DoctorId = doctor.DoctorId,
                AppointmentDate = request.AppointmentDate.Date,
                AppointmentTime = request.AppointmentTime.Trim(),
                Reason = request.Reason.Trim(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            // 5. Notify Doctor of new appointment request
            await _notificationService.CreateNotificationAsync(
                userId: doctor.UserId,
                title: "New Appointment Request",
                message: $"New appointment request from {patient.FullName} for {appointment.AppointmentDate:dd MMM yyyy} at {appointment.AppointmentTime}.",
                type: "Appointment",
                relatedEntityId: appointment.AppointmentId);

            var dto = ToDto(appointment, patient, doctor);
            return CreatedAtAction(nameof(GetMyPatientAppointments), new { id = appointment.AppointmentId }, dto);
        }

        // =========================================================
        // PUT: api/Appointments/{id}/status (Accept, Reject, Cancel, Complete)
        // =========================================================
        [HttpPut("{id:int}/status")]
        public async Task<ActionResult<AppointmentDto>> UpdateStatus(
            int id,
            UpdateAppointmentStatusDto request)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var appointment = await _context.Appointments
                .Include(a => a.Patient)
                .Include(a => a.Doctor)
                    .ThenInclude(d => d.Hospital)
                .FirstOrDefaultAsync(a => a.AppointmentId == id);

            if (appointment == null) return NotFound("Appointment not found.");

            var isPatient = User.IsInRole("Patient");
            var isDoctor = User.IsInRole("Doctor");

            if (isPatient && appointment.Patient.UserId != userId)
            {
                return Forbid();
            }

            if (isDoctor && appointment.Doctor.UserId != userId)
            {
                return Forbid();
            }

            var newStatus = request.Status.Trim();
            var validStatuses = new[] { "Confirmed", "Rejected", "Cancelled", "Completed" };
            if (!validStatuses.Contains(newStatus))
            {
                return BadRequest("Invalid appointment status.");
            }

            // Patient can only cancel
            if (isPatient && newStatus != "Cancelled")
            {
                return BadRequest("Patients can only cancel their appointments.");
            }

            // If Doctor is confirming, ensure no conflicting confirmed appointment
            if (newStatus == "Confirmed")
            {
                var conflict = await _context.Appointments.AnyAsync(a =>
                    a.AppointmentId != id &&
                    a.DoctorId == appointment.DoctorId &&
                    a.AppointmentDate.Date == appointment.AppointmentDate.Date &&
                    a.AppointmentTime == appointment.AppointmentTime &&
                    a.Status == "Confirmed");

                if (conflict)
                {
                    return BadRequest("This time slot is no longer available.");
                }
            }

            appointment.Status = newStatus;
            appointment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Trigger Notifications based on status transition
            if (newStatus == "Confirmed")
            {
                await _notificationService.CreateNotificationAsync(
                    userId: appointment.Patient.UserId,
                    title: "Appointment Confirmed",
                    message: $"Your appointment with Dr. {appointment.Doctor.FullName} on {appointment.AppointmentDate:dd MMM yyyy} at {appointment.AppointmentTime} has been confirmed.",
                    type: "Appointment",
                    relatedEntityId: appointment.AppointmentId);
            }
            else if (newStatus == "Rejected")
            {
                await _notificationService.CreateNotificationAsync(
                    userId: appointment.Patient.UserId,
                    title: "Appointment Request Declined",
                    message: $"Your appointment request with Dr. {appointment.Doctor.FullName} for {appointment.AppointmentDate:dd MMM yyyy} was not accepted.",
                    type: "Appointment",
                    relatedEntityId: appointment.AppointmentId);
            }
            else if (newStatus == "Cancelled")
            {
                if (isPatient)
                {
                    // Notify Doctor
                    await _notificationService.CreateNotificationAsync(
                        userId: appointment.Doctor.UserId,
                        title: "Appointment Cancelled",
                        message: $"{appointment.Patient.FullName} cancelled the appointment scheduled for {appointment.AppointmentDate:dd MMM yyyy} at {appointment.AppointmentTime}.",
                        type: "Appointment",
                        relatedEntityId: appointment.AppointmentId);
                }
                else
                {
                    // Notify Patient
                    await _notificationService.CreateNotificationAsync(
                        userId: appointment.Patient.UserId,
                        title: "Appointment Cancelled",
                        message: $"Your appointment with Dr. {appointment.Doctor.FullName} scheduled for {appointment.AppointmentDate:dd MMM yyyy} at {appointment.AppointmentTime} has been cancelled.",
                        type: "Appointment",
                        relatedEntityId: appointment.AppointmentId);
                }
            }
            else if (newStatus == "Completed")
            {
                await _notificationService.CreateNotificationAsync(
                    userId: appointment.Patient.UserId,
                    title: "Appointment Completed",
                    message: $"Your appointment with Dr. {appointment.Doctor.FullName} has been marked as completed.",
                    type: "Appointment",
                    relatedEntityId: appointment.AppointmentId);
            }

            return Ok(ToDto(appointment, appointment.Patient, appointment.Doctor));
        }

        // =========================================================
        // POST: api/Appointments/{id}/consultation (Complete & Create Consultation)
        // =========================================================
        [HttpPost("{id:int}/consultation")]
        [Authorize(Roles = "Doctor")]
        public async Task<ActionResult<MedicalRecordDto>> CompleteWithConsultation(
            int id,
            CompleteAppointmentWithConsultationDto request)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var appointment = await _context.Appointments
                .Include(a => a.Patient)
                .Include(a => a.Doctor)
                .FirstOrDefaultAsync(a => a.AppointmentId == id);

            if (appointment == null) return NotFound("Appointment not found.");
            if (appointment.Doctor.UserId != userId) return Forbid();

            // 1. Create the MedicalRecord
            var record = new MedicalRecord
            {
                PatientId = appointment.PatientId,
                DoctorId = appointment.DoctorId,
                Diagnosis = request.Diagnosis.Trim(),
                Symptoms = (request.Symptoms ?? "").Trim(),
                Notes = (request.Notes ?? "").Trim(),
                CreatedAt = DateTime.UtcNow
            };

            _context.MedicalRecords.Add(record);
            await _context.SaveChangesAsync();

            // 2. Link appointment and mark Completed
            appointment.MedicalRecordId = record.MedicalRecordId;
            appointment.Status = "Completed";
            appointment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // 3. Notify Patient of new consultation
            await _notificationService.CreateNotificationAsync(
                userId: appointment.Patient.UserId,
                title: "New Consultation Record",
                message: $"Dr. {appointment.Doctor.FullName} added a new consultation to your medical record.",
                type: "MedicalRecord",
                relatedEntityId: record.MedicalRecordId);

            var recordDto = new MedicalRecordDto
            {
                MedicalRecordId = record.MedicalRecordId,
                PatientId = record.PatientId,
                DoctorId = record.DoctorId,
                DoctorName = appointment.Doctor.FullName,
                Diagnosis = record.Diagnosis,
                Symptoms = record.Symptoms,
                Notes = record.Notes,
                CreatedAt = record.CreatedAt
            };

            return Ok(recordDto);
        }

        private bool TryGetUserId(out int userId) =>
            int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);

        private static AppointmentDto ToDto(Appointment a, Patient p, Doctor d) => new()
        {
            AppointmentId = a.AppointmentId,
            PatientId = a.PatientId,
            PatientName = p.FullName,
            PatientCode = p.PatientCode,
            PatientPhone = p.Phone,
            PatientGender = p.Gender,
            DoctorId = a.DoctorId,
            DoctorName = d.FullName,
            DoctorSpecialization = d.Specialization,
            DoctorCode = d.DoctorCode,
            HospitalName = d.Hospital?.HospitalName,
            AppointmentDate = a.AppointmentDate,
            AppointmentTime = a.AppointmentTime,
            Reason = a.Reason,
            Status = a.Status,
            MedicalRecordId = a.MedicalRecordId,
            CreatedAt = a.CreatedAt,
            UpdatedAt = a.UpdatedAt
        };
    }
}
