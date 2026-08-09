using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Helpers;
using SmartPatientHealthRecord.Server.Models;

namespace SmartPatientHealthRecord.Server.Services
{
    public class AuthService : IAuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly JwtService _jwtService;

        public AuthService(ApplicationDbContext context, JwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        public async Task<bool> Register(RegisterRequest request)
{
    var existingUser = await _context.Users
        .FirstOrDefaultAsync(x => x.Username == request.Username);

    if (existingUser != null)
        return false;

    var user = new User
    {
        Username = request.Username,
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
        Role = request.Role,
        Email = request.Email,
        CreatedAt = DateTime.Now
    };

    _context.Users.Add(user);
    await _context.SaveChangesAsync();

    switch (request.Role.ToLower())
    {
        case "patient":

            _context.Patients.Add(new Patient
            {
                UserId = user.Id,
                FullName = request.FullName,
                AadhaarNumber = request.AadhaarNumber,
                Gender = request.Gender,
                DOB = request.DOB,
                Occupation = request.Occupation,
                BloodGroup = request.BloodGroup,
                Phone = request.Phone,
                Address = request.Address,
                EmergencyContact = request.EmergencyContact
            });

            break;

        case "doctor":

            _context.Doctors.Add(new Doctor
            {
                UserId = user.Id,
                FullName = request.FullName,
                AadhaarNumber = request.AadhaarNumber,
                MedicalRegistrationNumber = request.MedicalRegistrationNumber,
                Specialization = request.Specialization,
                Phone = request.Phone
            });

            break;

        case "hospital":

            _context.Hospitals.Add(new Hospital
            {
                UserId = user.Id,
                HospitalName = request.HospitalName,
                LicenseNumber = request.LicenseNumber,
                RegistrationId = request.RegistrationId,
                Location = request.Location,
                Phone = request.Phone
            });

            break;
    }

    await _context.SaveChangesAsync();

    return true;
}

        public async Task<LoginResponseDto?> Login(LoginDto request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(x => x.Username == request.Username);

            if (user == null)
                return null;

            bool verified = BCrypt.Net.BCrypt.Verify(
                request.Password,
                user.PasswordHash);

            if (!verified)
                return null;

            return new LoginResponseDto
            {
                Token = _jwtService.GenerateToken(user),
                UserId = user.Id,
                Username = user.Username,
                Role = user.Role
            };
        }
    }
}
