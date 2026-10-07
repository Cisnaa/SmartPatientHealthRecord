namespace SmartPatientHealthRecord.Server.DTOs
{
    public class EmergencyProfileDto
    {
        public string BloodGroup { get; set; } = string.Empty;
        public bool ShareBloodGroup { get; set; }

        public string EmergencyContactName { get; set; } = string.Empty;
        public string EmergencyContactPhone { get; set; } = string.Empty;
        public bool ShareEmergencyContact { get; set; }

        public string EmergencyInformation { get; set; } = string.Empty;
        public bool ShareEmergencyInformation { get; set; }

        public bool IsEnabled { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class UpdateEmergencyProfileDto
    {
        public string? BloodGroup { get; set; }
        public bool ShareBloodGroup { get; set; }

        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public bool ShareEmergencyContact { get; set; }

        public string? EmergencyInformation { get; set; }
        public bool ShareEmergencyInformation { get; set; }

        public bool IsEnabled { get; set; }
    }
}
