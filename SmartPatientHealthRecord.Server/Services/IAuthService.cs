using SmartPatientHealthRecord.Server.DTOs;

namespace SmartPatientHealthRecord.Server.Services
{
    public interface IAuthService
    {
        Task<RegisterResponseDto?> Register(RegisterRequest request);

        Task<LoginResponseDto?> Login(LoginDto request);
    }
}
