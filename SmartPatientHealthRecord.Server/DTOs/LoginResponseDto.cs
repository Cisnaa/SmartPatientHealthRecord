namespace SmartPatientHealthRecord.Server.DTOs
{
    public class LoginResponseDto
    {
        public string Token { get; init; } = string.Empty;
        public int UserId { get; init; }
        public string Username { get; init; } = string.Empty;
        public string Role { get; init; } = string.Empty;
    }
}
