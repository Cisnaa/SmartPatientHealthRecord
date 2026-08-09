namespace SmartPatientHealthRecord.Server.DTOs
{
    public class DoctorPatientDto
    {
        public int PatientId { get; init; }
        public string FullName { get; init; } = string.Empty;
        public string Gender { get; init; } = string.Empty;
        public DateTime DOB { get; init; }
        public string BloodGroup { get; init; } = string.Empty;
        public string Phone { get; init; } = string.Empty;
    }
}
