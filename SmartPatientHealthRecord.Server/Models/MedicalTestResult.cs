using System.ComponentModel.DataAnnotations;

namespace SmartPatientHealthRecord.Server.Models;

public class MedicalTestResult
{
    [Key]
    public int MedicalTestResultId { get; set; }

    public int MedicalDocumentId { get; set; }

    public MedicalDocument MedicalDocument { get; set; } = null!;

    [Required, StringLength(200)]
    public string TestName { get; set; } = string.Empty;

    [Required, StringLength(100)]
    public string ResultValue { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Unit { get; set; }

    [StringLength(200)]
    public string? ReferenceRange { get; set; }

    [StringLength(30)]
    public string Status { get; set; } = "Unknown";
}