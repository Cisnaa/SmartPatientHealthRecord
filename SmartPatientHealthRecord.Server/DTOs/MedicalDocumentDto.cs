namespace SmartPatientHealthRecord.Server.DTOs
{
    public class MedicalDocumentDto
    {
        public int MedicalDocumentId { get; init; }
        public int PatientId { get; init; }
        public int UploadedByDoctorId { get; init; }
        public string FileName { get; init; } = string.Empty;
        public string FileType { get; init; } = string.Empty;
        public DateTime UploadedAt { get; init; }
        public string ProcessingStatus { get; init; } = string.Empty;
    }
}
