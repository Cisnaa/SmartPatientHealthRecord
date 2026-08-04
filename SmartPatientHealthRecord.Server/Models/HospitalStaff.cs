using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPatientHealthRecord.Server.Models
{
    public class HospitalStaff
    {
        [Key]
        public int StaffId { get; set; }

        [ForeignKey("User")]
        public int UserId { get; set; }

        public User User { get; set; } = null!;

        [ForeignKey("Hospital")]
        public int HospitalId { get; set; }

        public Hospital Hospital { get; set; } = null!;

        public string StaffType { get; set; } = string.Empty;

        public string StaffCode { get; set; } = string.Empty;
    }
}