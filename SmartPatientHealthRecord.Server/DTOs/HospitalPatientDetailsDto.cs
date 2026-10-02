namespace SmartPatientHealthRecord.Server.DTOs
{
    public class HospitalPatientDetailsDto
    {
        public string PatientCode { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Gender { get; set; } = string.Empty;
        public DateTime DOB { get; set; }
        public string Occupation { get; set; } = string.Empty;
        public string BloodGroup { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string EmergencyContact { get; set; } = string.Empty;

        public List<HospitalPatientMedicalRecordDto> MedicalRecords { get; set; } = new();
    }

    public class HospitalPatientMedicalRecordDto
    {
        public int MedicalRecordId { get; set; }
        public string DoctorName { get; set; } = string.Empty;
        public string DoctorCode { get; set; } = string.Empty;
        public string Diagnosis { get; set; } = string.Empty;
        public string Symptoms { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}