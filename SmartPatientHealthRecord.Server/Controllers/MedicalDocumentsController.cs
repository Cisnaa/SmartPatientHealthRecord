using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Models;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MedicalDocumentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public MedicalDocumentsController(
        ApplicationDbContext context,
        IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    // =========================================================
    // GET: api/MedicalDocuments/my
    // Patient gets ONLY their own medical documents
    // =========================================================

    [HttpGet("my")]
    [Authorize(Roles = "Patient")]
    public async Task<ActionResult<IEnumerable<MedicalDocumentDto>>> GetMyDocuments()
    {
        var userIdClaim =
            User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdClaim, out var userId))
        {
            return Unauthorized(
                "Invalid user information.");
        }

        var patient = await _context.Patients
            .FirstOrDefaultAsync(
                p => p.UserId == userId);

        if (patient == null)
        {
            return NotFound(
                "Patient profile not found.");
        }

        var documents = await _context.MedicalDocuments
            .Where(d => d.PatientId == patient.PatientId)
            .OrderByDescending(d => d.UploadedAt)
            .Select(d => new MedicalDocumentDto
            {
                MedicalDocumentId =
                    d.MedicalDocumentId,

                PatientId =
                    d.PatientId,

                UploadedByDoctorId =
                    d.UploadedByDoctorId,

                FileName =
                    d.FileName,

                FileType =
                    d.FileType,

                FilePath =
                    d.FilePath,

                UploadedAt =
                    d.UploadedAt,

                ProcessingStatus =
                    d.ProcessingStatus,

                OCRText =
                    d.OCRText
            })
            .ToListAsync();

        return Ok(documents);
    }

    // =========================================================
    // GET: api/MedicalDocuments/patient/{patientId}
    // Doctor gets documents for a patient
    // =========================================================

    [HttpGet("patient/{patientId:int}")]
    [Authorize(Roles = "Doctor")]
    public async Task<ActionResult<IEnumerable<MedicalDocumentDto>>>
        GetPatientDocuments(int patientId)
    {
        var documents = await _context.MedicalDocuments
            .Where(d => d.PatientId == patientId)
            .OrderByDescending(d => d.UploadedAt)
            .Select(d => new MedicalDocumentDto
            {
                MedicalDocumentId =
                    d.MedicalDocumentId,

                PatientId =
                    d.PatientId,

                UploadedByDoctorId =
                    d.UploadedByDoctorId,

                FileName =
                    d.FileName,

                FileType =
                    d.FileType,

                FilePath =
                    d.FilePath,

                UploadedAt =
                    d.UploadedAt,

                ProcessingStatus =
                    d.ProcessingStatus,

                OCRText =
                    d.OCRText
            })
            .ToListAsync();

        return Ok(documents);
    }

    // =========================================================
    // GET: api/MedicalDocuments/{id}
    // Doctor gets document metadata
    // =========================================================

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Doctor")]
    public async Task<ActionResult<MedicalDocumentDto>>
        GetDocument(int id)
    {
        var document = await _context.MedicalDocuments
            .Where(d =>
                d.MedicalDocumentId == id)
            .Select(d => new MedicalDocumentDto
            {
                MedicalDocumentId =
                    d.MedicalDocumentId,

                PatientId =
                    d.PatientId,

                UploadedByDoctorId =
                    d.UploadedByDoctorId,

                FileName =
                    d.FileName,

                FileType =
                    d.FileType,

                FilePath =
                    d.FilePath,

                UploadedAt =
                    d.UploadedAt,

                ProcessingStatus =
                    d.ProcessingStatus,

                OCRText =
                    d.OCRText
            })
            .FirstOrDefaultAsync();

        if (document == null)
        {
            return NotFound(
                "Medical document not found.");
        }

        return Ok(document);
    }

    // =========================================================
    // GET: api/MedicalDocuments/{id}/file
    //
    // Doctor:
    //   Can view the requested patient's document.
    //
    // Patient:
    //   Can ONLY view their own document.
    // =========================================================

    [HttpGet("{id:int}/file")]
    [Authorize(Roles = "Doctor,Patient")]
    public async Task<IActionResult>
        GetDocumentFile(int id)
    {
        var document =
            await _context.MedicalDocuments
                .FirstOrDefaultAsync(
                    d => d.MedicalDocumentId == id);

        if (document == null)
        {
            return NotFound(
                "Medical document not found.");
        }

        // =====================================================
        // PATIENT OWNERSHIP CHECK
        // =====================================================

        if (User.IsInRole("Patient"))
        {
            var userIdClaim =
                User.FindFirstValue(
                    ClaimTypes.NameIdentifier);

            if (!int.TryParse(
                    userIdClaim,
                    out var userId))
            {
                return Unauthorized(
                    "Invalid user information.");
            }

            var patient =
                await _context.Patients
                    .FirstOrDefaultAsync(
                        p => p.UserId == userId);

            if (patient == null)
            {
                return Unauthorized(
                    "Patient profile not found.");
            }

            // VERY IMPORTANT:
            // Patient can only access their own document.
            if (document.PatientId !=
                patient.PatientId)
            {
                return Forbid();
            }
        }

        // =====================================================
        // VALIDATE FILE PATH
        // =====================================================

        if (string.IsNullOrWhiteSpace(
                document.FilePath))
        {
            return NotFound(
                "Document file path is empty.");
        }

        var contentRoot =
            _environment.ContentRootPath;

        var relativePath =
            document.FilePath
                .Replace(
                    "/",
                    Path.DirectorySeparatorChar
                        .ToString())
                .Replace(
                    "\\",
                    Path.DirectorySeparatorChar
                        .ToString());

        relativePath =
            relativePath.TrimStart(
                Path.DirectorySeparatorChar);

        var fullPath =
            Path.GetFullPath(
                Path.Combine(
                    contentRoot,
                    relativePath));

        var storageRoot =
            Path.GetFullPath(
                Path.Combine(
                    contentRoot,
                    "App_Data",
                    "MedicalDocuments"));

        // =====================================================
        // PREVENT PATH TRAVERSAL
        // =====================================================

        if (!fullPath.StartsWith(
                storageRoot,
                StringComparison
                    .OrdinalIgnoreCase))
        {
            return BadRequest(
                "Invalid document path.");
        }

        // =====================================================
        // CHECK PHYSICAL FILE
        // =====================================================

        if (!System.IO.File.Exists(
                fullPath))
        {
            return NotFound(
                "The document file could not be found on the server.");
        }

        // =====================================================
        // READ FILE
        // =====================================================

        var fileBytes =
            await System.IO.File.ReadAllBytesAsync(
                fullPath);

        var contentType =
            string.IsNullOrWhiteSpace(
                document.FileType)
                ? "application/octet-stream"
                : document.FileType;

        return File(
            fileBytes,
            contentType,
            document.FileName,
            enableRangeProcessing: true);
    }

    // =========================================================
    // POST: api/MedicalDocuments
    // Doctor uploads medical document
    // =========================================================

    [HttpPost]
    [Authorize(Roles = "Doctor")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<ActionResult<MedicalDocumentDto>>
        Upload(
            [FromForm]
            UploadMedicalDocumentDto request)
    {
        if (request.File == null ||
            request.File.Length == 0)
        {
            return BadRequest(
                "Please select a file.");
        }

        if (request.File.Length >
            10 * 1024 * 1024)
        {
            return BadRequest(
                "File size cannot exceed 10 MB.");
        }

        var patientExists =
            await _context.Patients.AnyAsync(
                p => p.PatientId ==
                    request.PatientId);

        if (!patientExists)
        {
            return NotFound(
                "Patient not found.");
        }

        // =====================================================
        // GET LOGGED-IN DOCTOR
        // =====================================================

        var userIdClaim =
            User.FindFirstValue(
                ClaimTypes.NameIdentifier);

        if (!int.TryParse(
                userIdClaim,
                out var userId))
        {
            return Unauthorized(
                "Invalid user information.");
        }

        var doctor =
            await _context.Doctors
                .FirstOrDefaultAsync(
                    d => d.UserId == userId);

        if (doctor == null)
        {
            return Unauthorized(
                "Doctor profile not found.");
        }

        // =====================================================
        // EXTENSION VALIDATION
        // =====================================================

        var extension =
            Path.GetExtension(
                request.File.FileName)
                .ToLowerInvariant();

        var allowedExtensions =
            new[]
            {
                ".pdf",
                ".jpg",
                ".jpeg",
                ".png"
            };

        if (!allowedExtensions.Contains(
                extension))
        {
            return BadRequest(
                "Only PDF, JPG, JPEG and PNG files are allowed.");
        }

        // =====================================================
        // MIME TYPE VALIDATION
        // =====================================================

        var allowedContentTypes =
            new[]
            {
                "application/pdf",
                "image/jpeg",
                "image/png"
            };

        if (!allowedContentTypes.Contains(
                request.File.ContentType
                    .ToLowerInvariant()))
        {
            return BadRequest(
                "Invalid file type.");
        }

        // =====================================================
        // STORAGE FOLDER
        // =====================================================

        var folderPath =
            Path.Combine(
                _environment.ContentRootPath,
                "App_Data",
                "MedicalDocuments",
                $"patient-{request.PatientId}");

        Directory.CreateDirectory(
            folderPath);

        // =====================================================
        // UNIQUE FILE NAME
        // =====================================================

        var storedFileName =
            $"{Guid.NewGuid():N}{extension}";

        var fullFilePath =
            Path.Combine(
                folderPath,
                storedFileName);

        // =====================================================
        // SAVE FILE
        // =====================================================

        await using (
            var stream =
                new FileStream(
                    fullFilePath,
                    FileMode.CreateNew))
        {
            await request.File.CopyToAsync(
                stream);
        }

        // =====================================================
        // RELATIVE PATH
        // =====================================================

        var relativeFilePath =
            Path.Combine(
                "App_Data",
                "MedicalDocuments",
                $"patient-{request.PatientId}",
                storedFileName);

        // =====================================================
        // DATABASE RECORD
        // =====================================================

        var document =
            new MedicalDocument
            {
                PatientId =
                    request.PatientId,

                UploadedByDoctorId =
                    doctor.DoctorId,

                FileName =
                    request.File.FileName,

                FileType =
                    request.File.ContentType,

                FilePath =
                    relativeFilePath,

                UploadedAt =
                    DateTime.UtcNow,

                ProcessingStatus =
                    "Pending",

                OCRText = null
            };

        _context.MedicalDocuments.Add(
            document);

        await _context.SaveChangesAsync();

        // =====================================================
        // RESULT
        // =====================================================

        var result =
            new MedicalDocumentDto
            {
                MedicalDocumentId =
                    document.MedicalDocumentId,

                PatientId =
                    document.PatientId,

                UploadedByDoctorId =
                    document.UploadedByDoctorId,

                FileName =
                    document.FileName,

                FileType =
                    document.FileType,

                FilePath =
                    document.FilePath,

                UploadedAt =
                    document.UploadedAt,

                ProcessingStatus =
                    document.ProcessingStatus,

                OCRText =
                    document.OCRText
            };

        return CreatedAtAction(
            nameof(GetDocument),
            new
            {
                id =
                    document.MedicalDocumentId
            },
            result);
    }
}