using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.DTOs
{
    public class UpdatePatientProfileDto
    {
        [Required, StringLength(150)]
        public string FullName { get; set; } = string.Empty;

        [Required, StringLength(30)]
        public string Gender { get; set; } = string.Empty;

        public DateTime DOB { get; set; }

        [StringLength(10)]
        public string BloodGroup { get; set; } = string.Empty;

        [Required, Phone, StringLength(20)]
        public string Phone { get; set; } = string.Empty;

        [Required, EmailAddress, StringLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required, StringLength(500)]
        public string Address { get; set; } = string.Empty;

        [Required, Phone, StringLength(20)]
        public string EmergencyContact { get; set; } = string.Empty;
    }
}
