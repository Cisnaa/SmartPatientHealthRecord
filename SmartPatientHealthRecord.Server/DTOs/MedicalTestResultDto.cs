namespace SmartPatientHealthRecord.Server.DTOs;

public class MedicalTestResultDto
{
    public int MedicalTestResultId { get; set; }

    public int MedicalDocumentId { get; set; }

    public string TestName { get; set; } = string.Empty;

    public string ResultValue { get; set; } = string.Empty;

    public string? Unit { get; set; }

    public string? ReferenceRange { get; set; }

    public string Status { get; set; } = string.Empty;
}