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
    }
}
