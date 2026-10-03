using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.DTOs
{
    public class AppointmentDto
    {
        public int AppointmentId { get; set; }
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public string PatientCode { get; set; } = string.Empty;
        public string? PatientPhone { get; set; }
        public string? PatientGender { get; set; }
        public int DoctorId { get; set; }
        public string DoctorName { get; set; } = string.Empty;
        public string DoctorSpecialization { get; set; } = string.Empty;
        public string DoctorCode { get; set; } = string.Empty;
        public string? HospitalName { get; set; }
        public DateTime AppointmentDate { get; set; }
        public string AppointmentTime { get; set; } = string.Empty;
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int? MedicalRecordId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class CreateAppointmentDto
    {
        [Required]
        public int DoctorId { get; set; }

        [Required]
        public DateTime AppointmentDate { get; set; }

        [Required]
        [StringLength(50)]
        public string AppointmentTime { get; set; } = string.Empty;

        [Required]
        [StringLength(1000)]
        public string Reason { get; set; } = string.Empty;
    }

    public class UpdateAppointmentStatusDto
    {
        [Required]
        [StringLength(50)]
        public string Status { get; set; } = string.Empty; // "Confirmed", "Rejected", "Cancelled", "Completed"
    }

    public class CompleteAppointmentWithConsultationDto
    {
        [Required]
        [StringLength(1000)]
        public string Diagnosis { get; set; } = string.Empty;

        [StringLength(2000)]
        public string Symptoms { get; set; } = string.Empty;

        [StringLength(4000)]
        public string Notes { get; set; } = string.Empty;
    }

    public class AvailableDoctorDto
    {
        public int DoctorId { get; set; }
        public string DoctorCode { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Specialization { get; set; } = string.Empty;
        public string? HospitalName { get; set; }
        public string? Phone { get; set; }
    }
}
