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
            var result = await _authService.Register(request);

            if (!result)
                return BadRequest("Username already exists");

            return Ok("Registration Successful");
        }

        // =========================
        // LOGIN
        // =========================

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto request)
        {
            var token = await _authService.Login(request);

            if (token == null)
                return Unauthorized("Invalid Username or Password");

            return Ok(new
            {
                token
            });
        }
    }
}