namespace SmartPatientHealthRecord.Server.DTOs
{
    public class HospitalProfileDto
    {
        public int HospitalId { get; set; }

        public string HospitalCode { get; set; } = string.Empty;

        public string HospitalName { get; set; } = string.Empty;

        public string LicenseNumber { get; set; } = string.Empty;

        public string RegistrationId { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;
    }
}