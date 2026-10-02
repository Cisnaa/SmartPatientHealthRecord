namespace SmartPatientHealthRecord.Server.DTOs
{
    public class HospitalDashboardDto
    {
        public int TotalDoctors { get; set; }
        public int TotalPatients { get; set; }
        public int PatientVisits { get; set; }
        public int TotalMedicalRecords { get; set; }

        public List<DashboardMedicalRecordDto> RecentVisits { get; set; } = new();
    }
}