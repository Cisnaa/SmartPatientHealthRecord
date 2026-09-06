using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.DTOs;

public class UploadMedicalDocumentDto
{
    [Required]
    public int PatientId { get; set; }

    public int? MedicalRecordId { get; set; }

    [Required]
    public IFormFile File { get; set; } = null!;
}