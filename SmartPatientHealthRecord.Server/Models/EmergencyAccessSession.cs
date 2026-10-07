using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class EmergencyAccessSession
    {
        [Key]
        public int Id { get; set; }

        [ForeignKey("Patient")]
        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;

        [Required]
        [MaxLength(128)]
        public string TokenHash { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime ExpiresAt { get; set; }

        public DateTime? RevokedAt { get; set; }

        public bool IsRevoked { get; set; } = false;

        public double? LocationLatitude { get; set; }

        public double? LocationLongitude { get; set; }

        public string? LocationAddress { get; set; }

        public ICollection<EmergencyAccessAudit> AuditLogs { get; set; } = new List<EmergencyAccessAudit>();
    }
}
