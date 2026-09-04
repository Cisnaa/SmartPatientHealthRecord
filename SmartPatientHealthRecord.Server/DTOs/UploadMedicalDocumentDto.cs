using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace SmartPatientHealthRecord.Server.DTOs
{
    public class UploadMedicalDocumentDto
    {
        [Range(1, int.MaxValue)]
        public int PatientId { get; set; }

        [Required]
        public IFormFile File { get; set; } = null!;
    }
}
