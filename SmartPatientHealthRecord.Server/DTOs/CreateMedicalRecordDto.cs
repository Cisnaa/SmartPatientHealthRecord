using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.DTOs
{
    public class CreateMedicalRecordDto
    {
        [Range(1, int.MaxValue)]
        public int PatientId { get; set; }

        [Required, StringLength(1000)]
        public string Diagnosis { get; set; } = string.Empty;

        [StringLength(2000)]
        public string Symptoms { get; set; } = string.Empty;

        [StringLength(4000)]
        public string Notes { get; set; } = string.Empty;
    }
}
