using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Username { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = string.Empty;

        public string? Email { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // Navigation Properties
        public Patient? Patient { get; set; }

        public Doctor? Doctor { get; set; }

        public Hospital? Hospital { get; set; }

        public HospitalStaff? HospitalStaff { get; set; }
    }
}