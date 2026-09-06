using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.Models
{
    public class MedicalDocument
{
    [Key]
    public int MedicalDocumentId { get; set; }

    public int PatientId { get; set; }
    public Patient Patient { get; set; } = null!;

    public int? MedicalRecordId { get; set; }
    public MedicalRecord? MedicalRecord { get; set; }

    public int UploadedByDoctorId { get; set; }
    public Doctor UploadedByDoctor { get; set; } = null!;

    [Required, StringLength(260)]
    public string FileName { get; set; } = string.Empty;

    [Required, StringLength(100)]
    public string FileType { get; set; } = string.Empty;

    [Required, StringLength(500)]
    public string FilePath { get; set; } = string.Empty;

    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

    [Required, StringLength(50)]
    public string ProcessingStatus { get; set; } = "Pending";

    public string? OCRText { get; set; }

    public ICollection<MedicalTestResult> MedicalTestResults { get; set; }
        = new List<MedicalTestResult>();
}
}