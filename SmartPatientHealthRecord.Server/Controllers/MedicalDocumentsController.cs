using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Models;

namespace SmartPatientHealthRecord.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Doctor")]
    public class MedicalDocumentsController : ControllerBase
    {
        private const long MaximumFileSize = 10 * 1024 * 1024;
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public MedicalDocumentsController(ApplicationDbContext context, IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        [HttpPost]
        [RequestSizeLimit(MaximumFileSize)]
        public async Task<ActionResult<MedicalDocumentDto>> Upload([FromForm] UploadMedicalDocumentDto request)
        {
            if (!TryGetUserId(out var userId)) return Unauthorized();

            var doctor = await _context.Doctors
                .AsNoTracking()
                .FirstOrDefaultAsync(item => item.UserId == userId);
            if (doctor == null) return Forbid();

            if (request.File is null || request.File.Length == 0)
                return BadRequest("A non-empty document file is required.");

            if (request.File.Length > MaximumFileSize)
                return BadRequest("The document must not exceed 10 MB.");

            if (!await _context.Patients.AnyAsync(item => item.PatientId == request.PatientId))
                return NotFound("Patient was not found.");

            var extension = Path.GetExtension(request.File.FileName).ToLowerInvariant();
            if (!TryGetFileType(extension, out var fileType))
                return BadRequest("Only PDF, JPG, JPEG, and PNG files are allowed.");

            if (!await HasExpectedFileSignature(request.File, extension))
                return BadRequest("The uploaded file content does not match its extension.");

            var originalFileName = Path.GetFileName(request.File.FileName);
            if (string.IsNullOrWhiteSpace(originalFileName) || originalFileName.Length > 260)
                return BadRequest("The file name is invalid or too long.");

            var storedFileName = $"{Guid.NewGuid():N}{extension}";
            var relativeDirectory = Path.Combine("App_Data", "MedicalDocuments", $"patient-{request.PatientId}");
            var relativePath = Path.Combine(relativeDirectory, storedFileName);
            var physicalPath = Path.Combine(_environment.ContentRootPath, relativePath);
            Directory.CreateDirectory(Path.GetDirectoryName(physicalPath)!);

            try
            {
                await using (var stream = new FileStream(physicalPath, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                {
                    await request.File.CopyToAsync(stream);
                }

                var document = new MedicalDocument
                {
                    PatientId = request.PatientId,
                    UploadedByDoctorId = doctor.DoctorId,
                    FileName = originalFileName,
                    FileType = fileType,
                    FilePath = relativePath.Replace(Path.DirectorySeparatorChar, '/'),
                    UploadedAt = DateTime.UtcNow,
                    ProcessingStatus = "Pending"
                };

                _context.MedicalDocuments.Add(document);
                await _context.SaveChangesAsync();

                return Created(string.Empty, ToDto(document));
            }
            catch
            {
                if (System.IO.File.Exists(physicalPath))
                    System.IO.File.Delete(physicalPath);

                throw;
            }
        }

        private bool TryGetUserId(out int userId) => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);

        private static bool TryGetFileType(string extension, out string fileType)
        {
            fileType = extension switch
            {
                ".pdf" => "application/pdf",
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                _ => string.Empty
            };

            return fileType.Length > 0;
        }

        private static async Task<bool> HasExpectedFileSignature(IFormFile file, string extension)
        {
            var header = new byte[8];
            await using var stream = file.OpenReadStream();
            var bytesRead = await stream.ReadAsync(header);

            return extension switch
            {
                ".pdf" => bytesRead >= 5 && header[..5].SequenceEqual("%PDF-"u8),
                ".jpg" or ".jpeg" => bytesRead >= 3 && header[..3].SequenceEqual(new byte[] { 0xFF, 0xD8, 0xFF }),
                ".png" => bytesRead >= 8 && header.SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }),
                _ => false
            };
        }

        private static MedicalDocumentDto ToDto(MedicalDocument document) => new()
        {
            MedicalDocumentId = document.MedicalDocumentId,
            PatientId = document.PatientId,
            UploadedByDoctorId = document.UploadedByDoctorId,
            FileName = document.FileName,
            FileType = document.FileType,
            UploadedAt = document.UploadedAt,
            ProcessingStatus = document.ProcessingStatus
        };
    }
}
