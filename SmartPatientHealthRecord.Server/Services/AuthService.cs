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

        public async Task<RegisterResponseDto?> Register(RegisterRequest request)
{
    var role = request.Role.Trim().ToLowerInvariant();
    if (role is not ("patient" or "doctor" or "hospital"))
        return null;

    var existingUser = await _context.Users
        .FirstOrDefaultAsync(x => x.Username == request.Username);

    if (existingUser != null)
        return null;

    Hospital? linkedHospital = null;

if (role == "patient")
{
    if (string.IsNullOrWhiteSpace(request.AadhaarNumber) ||
        !System.Text.RegularExpressions.Regex.IsMatch(request.AadhaarNumber.Trim(), @"^\d{12}$"))
    {
        throw new ArgumentException(
            "Aadhaar Number must be exactly 12 digits.",
            nameof(request.AadhaarNumber));
    }
}

if (role == "doctor")
{
    if (string.IsNullOrWhiteSpace(request.HospitalCode))
    {
        throw new ArgumentException(
            "Hospital Code is required for doctor registration.",
            nameof(request.HospitalCode));
    }

    var hospitalCode = request.HospitalCode.Trim();

    linkedHospital = await _context.Hospitals
        .FirstOrDefaultAsync(
            hospital => hospital.HospitalCode == hospitalCode);

    if (linkedHospital == null)
    {
        throw new ArgumentException(
            "The supplied Hospital Code was not found.",
            nameof(request.HospitalCode));
    }
}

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

    string displayId;

    switch (role)
    {
        case "patient":

            _context.Patients.Add(new Patient
            {
                UserId = user.Id,
                FullName = request.FullName,
                AadhaarNumber = request.AadhaarNumber!.Trim(),
                Gender = request.Gender,
                DOB = request.DOB,
                Occupation = request.Occupation,
                BloodGroup = request.BloodGroup,
                Phone = request.Phone,
                Address = request.Address,
                EmergencyContact = request.EmergencyContact
            });
            await _context.SaveChangesAsync();
            var patient = await _context.Patients.SingleAsync(item => item.UserId == user.Id);
            patient.PatientCode = $"PT-{patient.PatientId:D5}";
            displayId = patient.PatientCode;

            break;

        case "doctor":

            _context.Doctors.Add(new Doctor
            {
                UserId = user.Id,
                FullName = request.FullName,
                MedicalRegistrationNumber = request.MedicalRegistrationNumber,
                Specialization = request.Specialization,
                Phone = request.Phone,
                HospitalId = linkedHospital?.HospitalId
            });
            await _context.SaveChangesAsync();
            var doctor = await _context.Doctors.SingleAsync(item => item.UserId == user.Id);
            doctor.DoctorCode = $"DR-{doctor.DoctorId:D5}";
            displayId = doctor.DoctorCode;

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
            await _context.SaveChangesAsync();
            var hospital = await _context.Hospitals.SingleAsync(item => item.UserId == user.Id);
            hospital.HospitalCode = $"HOS-{hospital.HospitalId:D5}";
            displayId = hospital.HospitalCode;

            break;
        default:
            return null;
    }

    await _context.SaveChangesAsync();

    return new RegisterResponseDto
    {
        Success = true,
        Message = "Registration successful",
        Role = request.Role,
        DisplayId = displayId
    };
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
