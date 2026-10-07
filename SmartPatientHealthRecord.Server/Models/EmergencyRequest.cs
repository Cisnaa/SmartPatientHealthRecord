using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class EmergencyRequest
    {
        [Key]
        public int Id { get; set; }

        public int PatientId { get; set; }

        [ForeignKey("PatientId")]
        public Patient Patient { get; set; } = null!;

        // Snapshot of approved emergency profile fields at time of request
        [Required]
        public string PatientNameSnapshot { get; set; } = string.Empty;

        [Required]
        public string PatientCodeSnapshot { get; set; } = string.Empty;

        public string? BloodGroupSnapshot { get; set; }

        public string? EmergencyContactNameSnapshot { get; set; }

        public string? EmergencyContactPhoneSnapshot { get; set; }

        public string? EmergencyInformationSnapshot { get; set; }

        // Location data
        public double? Latitude { get; set; }

        public double? Longitude { get; set; }

        public DateTime? LocationCapturedAt { get; set; }

        public string? LocationAddress { get; set; }

        // Timestamps & Status
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Status values: Pending, Received, DispatcherViewed, AmbulanceDispatched, Completed, Cancelled
        [Required]
        public string Status { get; set; } = "Received";

        public DateTime? PhoneCallInitiatedAt { get; set; }

        public DateTime? DispatcherViewedAt { get; set; }

        public string? DispatcherViewedBy { get; set; }

        public DateTime? DispatchedAt { get; set; }

        public string? DispatchedBy { get; set; }

        public string? AmbulanceNotes { get; set; }

        public DateTime? CompletedAt { get; set; }

        public string? CompletedBy { get; set; }

        // Navigation properties
        public ICollection<EmergencyDispatchAudit> AuditLogs { get; set; } = new List<EmergencyDispatchAudit>();
    }
}
