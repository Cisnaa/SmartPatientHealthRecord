namespace SmartPatientHealthRecord.Server.DTOs
{
    public class CreateEmergencyAccessRequestDto
    {
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? Address { get; set; }
    }

    public class CreateEmergencyAccessResponseDto
    {
        public int SessionId { get; set; }
        public string Token { get; set; } = string.Empty;
        public string AccessUrl { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
        public int RemainingSeconds { get; set; }
    }

    public class ActiveEmergencySessionDto
    {
        public bool HasActiveSession { get; set; }
        public int? SessionId { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? ExpiresAt { get; set; }
        public int RemainingSeconds { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? Address { get; set; }
        public List<string> SharedItems { get; set; } = new List<string>();
    }

    public class EmergencyAccessViewDto
    {
        public string PatientName { get; set; } = string.Empty;
        public string PatientCode { get; set; } = string.Empty;
        public string? BloodGroup { get; set; }
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyInformation { get; set; }
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? Address { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime ExpiresAt { get; set; }
        public int RemainingSeconds { get; set; }
        public bool IsActive { get; set; }
    }
}
