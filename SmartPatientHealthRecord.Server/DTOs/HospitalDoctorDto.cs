namespace SmartPatientHealthRecord.Server.DTOs
{
    public class HospitalDoctorDto
    {
        public string DoctorCode { get; init; } = string.Empty;
        public string FullName { get; init; } = string.Empty;
        public string MedicalRegistrationNumber { get; init; } = string.Empty;
        public string Specialization { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
        public string? Email { get; init; }
    }
}
