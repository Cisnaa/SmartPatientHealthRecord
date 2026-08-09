namespace SmartPatientHealthRecord.Server.DTOs
{
    public class PatientProfileDto
    {
        public int PatientId { get; init; }
        public string PatientCode { get; init; } = string.Empty;
        public string FullName { get; init; } = string.Empty;
        public string Gender { get; init; } = string.Empty;
        public DateTime DOB { get; init; }
        public string BloodGroup { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
        public string Address { get; init; } = string.Empty;
        public string EmergencyContact { get; init; } = string.Empty;
        public string? Email { get; init; }
    }
}
