using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class EmergencyProfile
    {
        [Key]
        public int Id { get; set; }

        [ForeignKey("Patient")]
        public int PatientId { get; set; }
        public Patient Patient { get; set; } = null!;

        public string BloodGroup { get; set; } = string.Empty;
        public bool ShareBloodGroup { get; set; } = false;

        public string EmergencyContactName { get; set; } = string.Empty;
        public string EmergencyContactPhone { get; set; } = string.Empty;
        public bool ShareEmergencyContact { get; set; } = false;

        public string EmergencyInformation { get; set; } = string.Empty;
        public bool ShareEmergencyInformation { get; set; } = false;

        public bool IsEnabled { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
