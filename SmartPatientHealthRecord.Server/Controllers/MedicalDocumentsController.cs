using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.DTOs;
using SmartPatientHealthRecord.Server.Models;
using SmartPatientHealthRecord.Server.Services;
using System.Security.Claims;

namespace SmartPatientHealthRecord.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MedicalDocumentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _environment;
    private readonly OcrService _ocrService;
    private readonly MedicalInformationExtractionService
        _medicalInformationExtractionService;
    private readonly MedicalSummaryService
    _medicalSummaryService;
    private readonly NotificationService
    _notificationService;

    public MedicalDocumentsController(
        ApplicationDbContext context,
        IWebHostEnvironment environment,
        OcrService ocrService,
MedicalInformationExtractionService
    medicalInformationExtractionService,
MedicalSummaryService medicalSummaryService,
NotificationService notificationService)
    {
        _context = context;
        _environment = environment;
        _ocrService = ocrService;
        _medicalInformationExtractionService =
            medicalInformationExtractionService;
        _medicalSummaryService =
        medicalSummaryService;
        _notificationService =
        notificationService;
    }

    // =========================================================
    // GET: api/MedicalDocuments/my
    // Patient gets ONLY their own medical documents
    // =========================================================

    [HttpGet("my")]
    [Authorize(Roles = "Patient")]
    public async Task<ActionResult<IEnumerable<MedicalDocumentDto>>>
        GetMyDocuments()
    {
        var userIdClaim =
            User.FindFirstValue(
                ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdClaim, out var userId))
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
            return NotFound(
                "Patient profile not found.");
        }

        var documents =
            await _context.MedicalDocuments
                .Where(
                    d => d.PatientId ==
                         patient.PatientId)
                .OrderByDescending(
                    d => d.UploadedAt)
                .Select(
                    d => new MedicalDocumentDto
                    {
                        MedicalDocumentId =
                            d.MedicalDocumentId,

                        PatientId =
                            d.PatientId,

                        MedicalRecordId =
                            d.MedicalRecordId,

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
        var documents =
            await _context.MedicalDocuments
                .Where(
                    d => d.PatientId == patientId)
                .OrderByDescending(
                    d => d.UploadedAt)
                .Select(
                    d => new MedicalDocumentDto
                    {
                        MedicalDocumentId =
                            d.MedicalDocumentId,

                        PatientId =
                            d.PatientId,

                        MedicalRecordId =
                            d.MedicalRecordId,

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
        var document =
            await _context.MedicalDocuments
                .Where(
                    d => d.MedicalDocumentId == id)
                .Select(
                    d => new MedicalDocumentDto
                    {
                        MedicalDocumentId =
                            d.MedicalDocumentId,

                        PatientId =
                            d.PatientId,

                        MedicalRecordId =
                            d.MedicalRecordId,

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
// GET: api/MedicalDocuments/{id}/results
// Doctor or Patient gets extracted medical test results
// =========================================================

[HttpGet("{id:int}/results")]
[Authorize(Roles = "Doctor,Patient")]
public async Task<ActionResult<IEnumerable<MedicalTestResultDto>>>
    GetMedicalTestResults(int id)
{
    // =====================================================
    // FIND DOCUMENT
    // =====================================================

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

        // Patient can only see their own results.
        if (document.PatientId != patient.PatientId)
        {
            return Forbid();
        }
    }

    // =====================================================
    // GET EXTRACTED RESULTS
    // =====================================================

    var results =
        await _context.MedicalTestResults
            .Where(
                r =>
                    r.MedicalDocumentId == id)
            .OrderBy(
                r => r.MedicalTestResultId)
            .Select(
                r => new MedicalTestResultDto
                {
                    MedicalTestResultId =
                        r.MedicalTestResultId,

                    MedicalDocumentId =
                        r.MedicalDocumentId,

                    TestName =
                        r.TestName,

                    ResultValue =
                        r.ResultValue,

                    Unit =
                        r.Unit,

                    ReferenceRange =
                        r.ReferenceRange,

                    Status =
                        r.Status
                })
            .ToListAsync();

    return Ok(results);
}

// =========================================================
// GET: api/MedicalDocuments/{id}/summary
// Patient or Doctor gets an intelligent medical summary
// =========================================================

[HttpGet("{id:int}/summary")]
[Authorize(Roles = "Doctor,Patient")]
public async Task<ActionResult<MedicalSummaryDto>>
    GetMedicalSummary(int id)
{
    // =====================================================
    // FIND DOCUMENT
    // =====================================================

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

        if (document.PatientId !=
            patient.PatientId)
        {
            return Forbid();
        }
    }

    // =====================================================
    // GET STRUCTURED RESULTS
    // =====================================================

    var results =
        await _context.MedicalTestResults
            .Where(
                r =>
                    r.MedicalDocumentId == id)
            .OrderBy(
                r => r.MedicalTestResultId)
            .ToListAsync();

    // =====================================================
    // GENERATE SUMMARY
    // =====================================================

    var summary =
        _medicalSummaryService
            .GenerateSummary(results);

    // =====================================================
    // STATISTICS
    // =====================================================

    var normal =
        results.Count(r =>
            r.Status.Equals(
                "Normal",
                StringComparison.OrdinalIgnoreCase));

    var high =
        results.Count(r =>
            r.Status.Equals(
                "High",
                StringComparison.OrdinalIgnoreCase));

    var low =
        results.Count(r =>
            r.Status.Equals(
                "Low",
                StringComparison.OrdinalIgnoreCase));

    var unknown =
        results.Count(r =>
            r.Status.Equals(
                "Unknown",
                StringComparison.OrdinalIgnoreCase));

    var abnormalResults =
        results
            .Where(r =>
                r.Status.Equals(
                    "High",
                    StringComparison.OrdinalIgnoreCase)
                ||
                r.Status.Equals(
                    "Low",
                    StringComparison.OrdinalIgnoreCase))
            .Select(r =>
                $"{r.TestName}: " +
                $"{r.ResultValue} " +
                $"{r.Unit ?? ""}".Trim())
            .ToList();

    // =====================================================
    // RESPONSE
    // =====================================================

    var response =
        new MedicalSummaryDto
        {
            MedicalDocumentId =
                document.MedicalDocumentId,

            Summary =
                summary,

            TotalTests =
                results.Count,

            NormalTests =
                normal,

            HighTests =
                high,

            LowTests =
                low,

            UnknownTests =
                unknown,

            AbnormalResults =
                abnormalResults
        };

    return Ok(response);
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
                StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(
                "Invalid document path.");
        }

        // =====================================================
        // CHECK PHYSICAL FILE
        // =====================================================

        if (!System.IO.File.Exists(fullPath))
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
        // =====================================================
        // FILE VALIDATION
        // =====================================================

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

        // =====================================================
        // CHECK PATIENT
        // =====================================================

        var patientExists =
            await _context.Patients
                .AnyAsync(
                    p => p.PatientId ==
                         request.PatientId);

        if (!patientExists)
        {
            return NotFound(
                "Patient not found.");
        }

        // =====================================================
        // CHECK MEDICAL RECORD
        // =====================================================

        if (request.MedicalRecordId.HasValue)
        {
            var recordExists =
                await _context.MedicalRecords
                    .AnyAsync(
                        r =>
                            r.MedicalRecordId ==
                                request.MedicalRecordId.Value
                            &&
                            r.PatientId ==
                                request.PatientId);

            if (!recordExists)
            {
                return BadRequest(
                    "The medical record does not belong to this patient.");
            }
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

                MedicalRecordId =
                    request.MedicalRecordId,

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

        // Trigger notification for the patient that doctor uploaded a report
        var patientForNotify = await _context.Patients
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.PatientId == request.PatientId);

        if (patientForNotify != null)
        {
            await _notificationService.CreateNotificationAsync(
                userId: patientForNotify.UserId,
                title: "New Medical Report",
                message: $"Dr. {doctor.FullName} uploaded a new medical report.",
                type: "MedicalDocument",
                relatedEntityId: document.MedicalDocumentId);
        }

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

                MedicalRecordId =
                    document.MedicalRecordId,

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

    // =========================================================
    // POST: api/MedicalDocuments/{id}/ocr
    // Doctor runs OCR + Medical Information Extraction
    // =========================================================

    [HttpPost("{id:int}/ocr")]
    [Authorize(Roles = "Doctor")]
    public async Task<ActionResult<MedicalDocumentDto>>
        RunOcr(int id)
    {
        // =====================================================
        // FIND DOCUMENT
        // =====================================================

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
        // VALIDATE FILE PATH
        // =====================================================

        if (string.IsNullOrWhiteSpace(
                document.FilePath))
        {
            return BadRequest(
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
                StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(
                "Invalid document path.");
        }

        // =====================================================
        // CHECK PHYSICAL FILE
        // =====================================================

        if (!System.IO.File.Exists(fullPath))
        {
            return NotFound(
                "The document file could not be found on the server.");
        }

        // =====================================================
        // CHECK FILE TYPE
        // =====================================================

        var extension =
            Path.GetExtension(fullPath)
                .ToLowerInvariant();
var supportedExtensions =
    new[]
    {
        ".jpg",
        ".jpeg",
        ".png",
        ".pdf"
    };

if (!supportedExtensions.Contains(
        extension))
{
    return BadRequest(
        "OCR supports JPG, JPEG, PNG and PDF files.");
}

        try
        {
            // =================================================
            // STEP 1: SET PROCESSING STATUS
            // =================================================

            document.ProcessingStatus =
                "Processing";

            await _context.SaveChangesAsync();

            // =================================================
            // STEP 2: RUN OCR
            // =================================================

            var extractedText =
                _ocrService.ExtractText(
                    fullPath);

            // =================================================
            // STEP 3: SAVE OCR TEXT
            // =================================================

            document.OCRText =
                string.IsNullOrWhiteSpace(
                    extractedText)
                    ? null
                    : extractedText.Trim();

            if (string.IsNullOrWhiteSpace(
                    extractedText))
            {
                document.ProcessingStatus =
                    "Failed";

                await _context.SaveChangesAsync();

                return BadRequest(
                    "OCR completed but no text could be extracted from the document.");
            }

            // =================================================
            // STEP 4: MEDICAL INFORMATION EXTRACTION
            // =================================================

            var extractedResults =
                _medicalInformationExtractionService
                    .Extract(
                        extractedText,
                        document.MedicalDocumentId);

            // =================================================
            // STEP 5: REMOVE OLD EXTRACTION RESULTS
            //
            // This prevents duplicate results if OCR is
            // executed again for the same document.
            // =================================================

            var existingResults =
                await _context.MedicalTestResults
                    .Where(
                        r =>
                            r.MedicalDocumentId ==
                            document.MedicalDocumentId)
                    .ToListAsync();

            if (existingResults.Count > 0)
            {
                _context.MedicalTestResults
                    .RemoveRange(
                        existingResults);
            }

            // =================================================
            // STEP 6: SAVE NEW EXTRACTION RESULTS
            // =================================================

            if (extractedResults.Count > 0)
            {
                _context.MedicalTestResults
                    .AddRange(
                        extractedResults);
            }

            // =================================================
            // STEP 7: MARK COMPLETE
            // =================================================

            document.ProcessingStatus =
                "Completed";

            await _context.SaveChangesAsync();

            // Trigger Notifications for Patient:
            var patientForOcr = await _context.Patients
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.PatientId == document.PatientId);

            if (patientForOcr != null)
            {
                // 1. OCR processing completes
                await _notificationService.CreateNotificationAsync(
                    userId: patientForOcr.UserId,
                    title: "Medical Report Processed",
                    message: "Your medical report has been processed.",
                    type: "MedicalDocument",
                    relatedEntityId: document.MedicalDocumentId);

                // 2. Structured test extraction completes
                if (extractedResults.Count > 0)
                {
                    await _notificationService.CreateNotificationAsync(
                        userId: patientForOcr.UserId,
                        title: "Laboratory Results Available",
                        message: "Your laboratory results are now available.",
                        type: "MedicalDocument",
                        relatedEntityId: document.MedicalDocumentId);

                    // 3. Abnormal results detected (factual count only, NO clinical diagnosis)
                    var abnormalCount = extractedResults.Count(r =>
                        string.Equals(r.Status, "High", StringComparison.OrdinalIgnoreCase) ||
                        string.Equals(r.Status, "Low", StringComparison.OrdinalIgnoreCase));

                    if (abnormalCount > 0)
                    {
                        await _notificationService.CreateNotificationAsync(
                            userId: patientForOcr.UserId,
                            title: "Abnormal Results Detected",
                            message: $"Your recent laboratory report contains {abnormalCount} result{(abnormalCount > 1 ? "s" : "")} outside the provided reference ranges.",
                            type: "MedicalDocument",
                            relatedEntityId: document.MedicalDocumentId);
                    }
                }
            }

            // =================================================
            // STEP 8: RETURN DOCUMENT
            // =================================================

            var result =
                new MedicalDocumentDto
                {
                    MedicalDocumentId =
                        document.MedicalDocumentId,

                    PatientId =
                        document.PatientId,

                    MedicalRecordId =
                        document.MedicalRecordId,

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

            return Ok(result);
        }
        catch (Exception ex)
        {
            // =================================================
            // OCR / EXTRACTION FAILED
            // =================================================

            document.ProcessingStatus =
                "Failed";

            await _context.SaveChangesAsync();

            return StatusCode(
                StatusCodes.Status500InternalServerError,
                new
                {
                    message =
                        "Medical document processing failed.",

                    details =
                        ex.Message
                });
        }
    }
}