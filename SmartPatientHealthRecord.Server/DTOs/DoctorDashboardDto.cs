namespace SmartPatientHealthRecord.Server.DTOs
{
    public class DoctorDashboardDto
    {
        public int ActivePatients { get; set; }
        public int TotalRecords { get; set; }
        public List<DashboardMedicalRecordDto> RecentReports { get; set; } = new();
    }

    public class DashboardMedicalRecordDto
    {
        public int MedicalRecordId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public string Diagnosis { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
