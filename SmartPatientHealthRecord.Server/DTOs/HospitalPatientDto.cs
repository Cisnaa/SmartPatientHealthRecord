namespace SmartPatientHealthRecord.Server.DTOs
{
    public class HospitalPatientDto
    {
        public string PatientCode { get; init; } = string.Empty;
        public string FullName { get; init; } = string.Empty;
        public string Gender { get; init; } = string.Empty;
        public DateTime DOB { get; init; }
        public string BloodGroup { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
    }
}
