using SmartPatientHealthRecord.Server.DTOs;

namespace SmartPatientHealthRecord.Server.Services
{
    public interface IAuthService
    {
        Task<bool> Register(RegisterRequest request);

        Task<LoginResponseDto?> Login(LoginDto request);
    }
}
