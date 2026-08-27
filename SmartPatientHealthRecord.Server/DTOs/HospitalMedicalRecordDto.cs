namespace SmartPatientHealthRecord.Server.DTOs
{
    public class HospitalMedicalRecordDto
    {
        public int MedicalRecordId { get; init; }
        public string PatientName { get; init; } = string.Empty;
        public string PatientCode { get; init; } = string.Empty;
        public string DoctorName { get; init; } = string.Empty;
        public string DoctorCode { get; init; } = string.Empty;
        public string Diagnosis { get; init; } = string.Empty;
        public string Symptoms { get; init; } = string.Empty;
        public string Notes { get; init; } = string.Empty;
        public DateTime CreatedAt { get; init; }
    }
}
