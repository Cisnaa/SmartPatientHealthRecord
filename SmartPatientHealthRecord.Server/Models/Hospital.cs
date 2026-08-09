using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class Hospital
    {
        [Key]
        public int HospitalId { get; set; }

        [Required]
        public string HospitalCode { get; set; } = string.Empty;

        [ForeignKey("User")]
        public int UserId { get; set; }

        public User User { get; set; } = null!;

        [Required]
        public string HospitalName { get; set; } = string.Empty;

        public string LicenseNumber { get; set; } = string.Empty;

        public string RegistrationId { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public ICollection<Doctor>? Doctors { get; set; }

        public ICollection<HospitalStaff>? Staffs { get; set; }
    }
}
