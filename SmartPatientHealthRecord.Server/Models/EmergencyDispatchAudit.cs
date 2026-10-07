using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class EmergencyDispatchAudit
    {
        [Key]
        public int Id { get; set; }

        public int EmergencyRequestId { get; set; }

        [ForeignKey("EmergencyRequestId")]
        public EmergencyRequest EmergencyRequest { get; set; } = null!;

        public int? PatientId { get; set; }

        // Event types: EmergencyCreated, LocationCaptured, EmergencySentToControlRoom, DispatcherViewed, AmbulanceDispatchSimulated, EmergencyCompleted, EmergencyCancelled
        [Required]
        public string EventType { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string? ActorId { get; set; }

        public string? Details { get; set; }

        public string? IPAddress { get; set; }

        public string? UserAgent { get; set; }
    }
}
