namespace SmartPatientHealthRecord.Server.DTOs
{
    public class CreateEmergencyRequestDto
    {
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public string? Address { get; set; }
    }

    public class EmergencyDispatchAuditDto
    {
        public int Id { get; set; }
        public string EventType { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public string? ActorId { get; set; }
        public string? Details { get; set; }
    }

    public class EmergencyRequestDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public string PatientCode { get; set; } = string.Empty;
        public string? BloodGroup { get; set; }
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyInformation { get; set; }

        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
        public DateTime? LocationCapturedAt { get; set; }
        public string? LocationAddress { get; set; }

        public DateTime CreatedAt { get; set; }
        public string Status { get; set; } = string.Empty;

        public DateTime? PhoneCallInitiatedAt { get; set; }
        public DateTime? DispatcherViewedAt { get; set; }
        public string? DispatcherViewedBy { get; set; }

        public DateTime? DispatchedAt { get; set; }
        public string? DispatchedBy { get; set; }
        public string? AmbulanceNotes { get; set; }

        public DateTime? CompletedAt { get; set; }
        public string? CompletedBy { get; set; }

        public List<EmergencyDispatchAuditDto> AuditLogs { get; set; } = new();
    }

    public class DispatchAmbulanceRequestDto
    {
        public string? Notes { get; set; }
    }

    public class CompleteEmergencyRequestDto
    {
        public string? Notes { get; set; }
    }
}
