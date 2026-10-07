namespace SmartPatientHealthRecord.Server.DTOs
{
    public class RegisterRequest
    {
        // Common
        public string Role { get; set; } = "";
        public string Username { get; set; } = "";
        public string Password { get; set; } = "";
        public string Email { get; set; } = "";

        // Patient
        public string FullName { get; set; } = "";
        public string? AadhaarNumber { get; set; }
        public string Gender { get; set; } = "";
        public DateTime DOB { get; set; }
        public string Occupation { get; set; } = "";
        public string BloodGroup { get; set; } = "";
        public string Phone { get; set; } = "";
        public string Address { get; set; } = "";
        public string EmergencyContact { get; set; } = "";

        // Doctor
        public string MedicalRegistrationNumber { get; set; } = "";
        public string Specialization { get; set; } = "";
        public string HospitalCode { get; set; } = "";

        // Hospital
        public string HospitalName { get; set; } = "";
        public string LicenseNumber { get; set; } = "";
        public string RegistrationId { get; set; } = "";
        public string Location { get; set; } = "";
    }
}
