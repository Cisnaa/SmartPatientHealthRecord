namespace SmartPatientHealthRecord.Server.DTOs
{
    public class DoctorProfileDto
    {
        public int DoctorId { get; init; }
        public string DoctorCode { get; init; } = string.Empty;
        public string FullName { get; init; } = string.Empty;
        public string MedicalRegistrationNumber { get; init; } = string.Empty;
        public string Specialization { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
        public string? Email { get; init; }
        public int? HospitalId { get; init; }
        public string? HospitalName { get; init; }
        public string? HospitalCode { get; init; }
    }
}
