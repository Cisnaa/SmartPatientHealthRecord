namespace SmartPatientHealthRecord.Server.DTOs
{
    public class RegisterResponseDto
    {
        public bool Success { get; init; }
        public string Message { get; init; } = string.Empty;
        public string Role { get; init; } = string.Empty;
        public string DisplayId { get; init; } = string.Empty;
    }
}
