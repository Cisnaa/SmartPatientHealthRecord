using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class EmergencyAccessAudit
    {
        [Key]
        public int Id { get; set; }

        [ForeignKey("EmergencyAccessSession")]
        public int EmergencyAccessSessionId { get; set; }
        public EmergencyAccessSession EmergencyAccessSession { get; set; } = null!;

        public int PatientId { get; set; }

        [Required]
        [MaxLength(64)]
        public string EventType { get; set; } = string.Empty; // EmergencyAccessCreated, EmergencyAccessViewed, EmergencyAccessRevoked, EmergencyAccessExpired

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [MaxLength(100)]
        public string? ActorId { get; set; }

        [MaxLength(64)]
        public string? IPAddress { get; set; }

        [MaxLength(256)]
        public string? UserAgent { get; set; }
    }
}
