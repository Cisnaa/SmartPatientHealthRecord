using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class Patient
    {
        [Key]
        public int PatientId { get; set; }

        [Required]
        public string PatientCode { get; set; } = string.Empty;

        [ForeignKey("User")]
        public int UserId { get; set; }

        public User User { get; set; } = null!;

        [Required]
        public string FullName { get; set; } = string.Empty;

        public string? AadhaarNumber { get; set; }

        public string Gender { get; set; } = string.Empty;

        public DateTime DOB { get; set; }

        public string Occupation { get; set; } = string.Empty;

        public string BloodGroup { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public string Address { get; set; } = string.Empty;

        public string EmergencyContact { get; set; } = string.Empty;

        public ICollection<MedicalRecord> MedicalRecords { get; set; } = new List<MedicalRecord>();

        public ICollection<MedicalDocument> MedicalDocuments { get; set; } = new List<MedicalDocument>();

        public EmergencyProfile? EmergencyProfile { get; set; }

        public ICollection<EmergencyAccessSession> EmergencyAccessSessions { get; set; } = new List<EmergencyAccessSession>();

        public ICollection<EmergencyRequest> EmergencyRequests { get; set; } = new List<EmergencyRequest>();
    }
}
