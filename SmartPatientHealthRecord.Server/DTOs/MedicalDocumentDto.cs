namespace SmartPatientHealthRecord.Server.DTOs;

public class MedicalDocumentDto
{
    public int MedicalDocumentId { get; set; }
    public int PatientId { get; set; }
    public int? MedicalRecordId { get; set; }
    public int UploadedByDoctorId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string FileType { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
    public string ProcessingStatus { get; set; } = string.Empty;
    public string? OCRText { get; set; }
}