using Microsoft.AspNetCore.Mvc;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Services;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // =========================
        // REGISTER
        // =========================

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            try
            {
                var result = await _authService.Register(request);

                if (result == null)
                    return BadRequest("Username already exists or role is invalid");

                return Ok(result);
            }
            catch (ArgumentException exception) when (exception.ParamName == nameof(RegisterRequest.HospitalCode) ||
                                                      exception.ParamName == nameof(RegisterRequest.AadhaarNumber))
            {
                return BadRequest(exception.Message);
            }
        }

        // =========================
        // LOGIN
        // =========================

        [HttpPost("login")]
public async Task<IActionResult> Login(LoginDto request)
{
    var result = await _authService.Login(request);

    if (result == null)
        return Unauthorized("Invalid Username or Password");

    return Ok(result);
}
    }
}
