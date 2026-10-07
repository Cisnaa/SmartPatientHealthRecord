namespace SmartPatientHealthRecord.Server.DTOs
{
    public class MedicalRecordDto
    {
        public int MedicalRecordId { get; init; }
        public int PatientId { get; init; }
        public int DoctorId { get; init; }
        public string DoctorName { get; init; } = string.Empty;
        public string Diagnosis { get; init; } = string.Empty;
        public string Symptoms { get; init; } = string.Empty;
        public string Notes { get; init; } = string.Empty;
        public DateTime CreatedAt { get; init; }

        public List<MedicalRecordDocumentDto> Documents { get; init; } = new();
    }

    public class MedicalRecordDocumentDto
    {
        public int MedicalDocumentId { get; init; }
        public int? MedicalRecordId { get; init; }
        public string FileName { get; init; } = string.Empty;
        public string FileType { get; init; } = string.Empty;
        public string ProcessingStatus { get; init; } = string.Empty;
        public DateTime UploadedAt { get; init; }
        public List<MedicalTestResultDto> TestResults { get; init; } = new();
    }
}
