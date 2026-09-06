namespace SmartPatientHealthRecord.Server.DTOs;

public class MedicalSummaryDto
{
    public int MedicalDocumentId { get; set; }

    public string Summary { get; set; } = string.Empty;

    public int TotalTests { get; set; }

    public int NormalTests { get; set; }

    public int HighTests { get; set; }

    public int LowTests { get; set; }

    public int UnknownTests { get; set; }

    public List<string> AbnormalResults { get; set; } = [];
}