using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class Doctor
    {
        [Key]
        public int DoctorId { get; set; }

        [Required]
        public string DoctorCode { get; set; } = string.Empty;

        [ForeignKey("User")]
        public int UserId { get; set; }

        public User User { get; set; } = null!;

        [Required]
        public string FullName { get; set; } = string.Empty;

        public string MedicalRegistrationNumber { get; set; } = string.Empty;

        public string? AadhaarNumber { get; set; }

        public string Specialization { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public int? HospitalId { get; set; }

        public Hospital? Hospital { get; set; }

        public ICollection<MedicalRecord> MedicalRecords { get; set; } = new List<MedicalRecord>();

        public ICollection<MedicalDocument> UploadedMedicalDocuments { get; set; } = new List<MedicalDocument>();
    }
}
