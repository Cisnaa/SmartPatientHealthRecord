using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Models;

namespace SmartPatientHealthRecord.Server.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Authentication
        public DbSet<User> Users { get; set; }

        // Main Modules
        public DbSet<Patient> Patients { get; set; }

        public DbSet<Doctor> Doctors { get; set; }

        public DbSet<Hospital> Hospitals { get; set; }

        public DbSet<HospitalStaff> HospitalStaffs { get; set; }

        public DbSet<MedicalRecord> MedicalRecords { get; set; }

        public DbSet<MedicalDocument> MedicalDocuments { get; set; }
        public DbSet<MedicalTestResult> MedicalTestResults { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<EmergencyProfile> EmergencyProfiles { get; set; }
        public DbSet<EmergencyAccessSession> EmergencyAccessSessions { get; set; }
        public DbSet<EmergencyAccessAudit> EmergencyAccessAudits { get; set; }
        public DbSet<EmergencyRequest> EmergencyRequests { get; set; }
        public DbSet<EmergencyDispatchAudit> EmergencyDispatchAudits { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    base.OnModelCreating(modelBuilder);
    

    modelBuilder.Entity<User>()
        .HasIndex(u => u.Username)
        .IsUnique();

    // Patient -> User (One to One)
    modelBuilder.Entity<Patient>()
        .HasOne(p => p.User)
        .WithOne(u => u.Patient)
        .HasForeignKey<Patient>(p => p.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    // Doctor -> User (One to One)
    modelBuilder.Entity<Doctor>()
        .HasOne(d => d.User)
        .WithOne(u => u.Doctor)
        .HasForeignKey<Doctor>(d => d.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    // Hospital -> User (One to One)
    modelBuilder.Entity<Hospital>()
        .HasOne(h => h.User)
        .WithOne(u => u.Hospital)
        .HasForeignKey<Hospital>(h => h.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    // Hospital Staff -> User (One to One)
    modelBuilder.Entity<HospitalStaff>()
        .HasOne(s => s.User)
        .WithOne(u => u.HospitalStaff)
        .HasForeignKey<HospitalStaff>(s => s.UserId)
        .OnDelete(DeleteBehavior.Restrict);

    // Doctor -> Hospital (Many Doctors -> One Hospital)
    modelBuilder.Entity<Doctor>()
        .HasOne(d => d.Hospital)
        .WithMany(h => h.Doctors)
        .HasForeignKey(d => d.HospitalId)
        .OnDelete(DeleteBehavior.Restrict);

    // Hospital Staff -> Hospital (Many Staff -> One Hospital)
    modelBuilder.Entity<HospitalStaff>()
        .HasOne(s => s.Hospital)
        .WithMany(h => h.Staffs)
        .HasForeignKey(s => s.HospitalId)
        .OnDelete(DeleteBehavior.Restrict);

    // Medical Record -> Patient (Many Records -> One Patient)
    modelBuilder.Entity<MedicalRecord>()
        .HasOne(record => record.Patient)
        .WithMany(patient => patient.MedicalRecords)
        .HasForeignKey(record => record.PatientId)
        .OnDelete(DeleteBehavior.Restrict);

    // Medical Record -> Doctor (Many Records -> One Doctor)
    modelBuilder.Entity<MedicalRecord>()
        .HasOne(record => record.Doctor)
        .WithMany(doctor => doctor.MedicalRecords)
        .HasForeignKey(record => record.DoctorId)
        .OnDelete(DeleteBehavior.Restrict);

    // Medical Document -> Patient (Many Documents -> One Patient)
    modelBuilder.Entity<MedicalDocument>()
        .HasOne(document => document.Patient)
        .WithMany(patient => patient.MedicalDocuments)
        .HasForeignKey(document => document.PatientId)
        .OnDelete(DeleteBehavior.Restrict);
    // Medical Document -> Medical Record (Many Documents -> One Medical Record)
modelBuilder.Entity<MedicalDocument>()
    .HasOne(document => document.MedicalRecord)
    .WithMany()
    .HasForeignKey(document => document.MedicalRecordId)
    .OnDelete(DeleteBehavior.Restrict);
    modelBuilder.Entity<MedicalTestResult>()
    .ToTable("MedicalTestResult");

modelBuilder.Entity<MedicalTestResult>()
    .HasOne(result => result.MedicalDocument)
    .WithMany(document => document.MedicalTestResults)
    .HasForeignKey(result => result.MedicalDocumentId)
    .OnDelete(DeleteBehavior.Cascade);
    // Medical Document -> Doctor (Many Documents -> One Doctor)
    modelBuilder.Entity<MedicalDocument>()
        .HasOne(document => document.UploadedByDoctor)
        .WithMany(doctor => doctor.UploadedMedicalDocuments)
        .HasForeignKey(document => document.UploadedByDoctorId)
        .OnDelete(DeleteBehavior.Restrict);

    // Notification -> User (Many Notifications -> One User)
    modelBuilder.Entity<Notification>()
        .HasOne(n => n.User)
        .WithMany()
        .HasForeignKey(n => n.UserId)
        .OnDelete(DeleteBehavior.Cascade);

    // Appointment -> Patient (Many Appointments -> One Patient)
    modelBuilder.Entity<Appointment>()
        .HasOne(a => a.Patient)
        .WithMany()
        .HasForeignKey(a => a.PatientId)
        .OnDelete(DeleteBehavior.Restrict);

    // Appointment -> Doctor (Many Appointments -> One Doctor)
    modelBuilder.Entity<Appointment>()
        .HasOne(a => a.Doctor)
        .WithMany()
        .HasForeignKey(a => a.DoctorId)
        .OnDelete(DeleteBehavior.Restrict);

    // Appointment -> MedicalRecord (Optional One-to-One / Many-to-One)
    modelBuilder.Entity<Appointment>()
        .HasOne(a => a.MedicalRecord)
        .WithMany()
        .HasForeignKey(a => a.MedicalRecordId)
        .OnDelete(DeleteBehavior.SetNull);

    // Emergency Profile -> Patient (One-to-One)
    modelBuilder.Entity<EmergencyProfile>()
        .HasOne(ep => ep.Patient)
        .WithOne(p => p.EmergencyProfile)
        .HasForeignKey<EmergencyProfile>(ep => ep.PatientId)
        .OnDelete(DeleteBehavior.Cascade);

    // Emergency Access Session -> Patient (Many-to-One)
    modelBuilder.Entity<EmergencyAccessSession>()
        .HasOne(s => s.Patient)
        .WithMany(p => p.EmergencyAccessSessions)
        .HasForeignKey(s => s.PatientId)
        .OnDelete(DeleteBehavior.Cascade);

    modelBuilder.Entity<EmergencyAccessSession>()
        .HasIndex(s => s.TokenHash);

    // Emergency Access Audit -> Session (Many-to-One)
    modelBuilder.Entity<EmergencyAccessAudit>()
        .HasOne(a => a.EmergencyAccessSession)
        .WithMany(s => s.AuditLogs)
        .HasForeignKey(a => a.EmergencyAccessSessionId)
        .OnDelete(DeleteBehavior.Cascade);

    // Emergency Request -> Patient (Many-to-One)
    modelBuilder.Entity<EmergencyRequest>()
        .HasOne(r => r.Patient)
        .WithMany(p => p.EmergencyRequests)
        .HasForeignKey(r => r.PatientId)
        .OnDelete(DeleteBehavior.Cascade);

    // Emergency Dispatch Audit -> Emergency Request (Many-to-One)
    modelBuilder.Entity<EmergencyDispatchAudit>()
        .HasOne(a => a.EmergencyRequest)
        .WithMany(r => r.AuditLogs)
        .HasForeignKey(a => a.EmergencyRequestId)
        .OnDelete(DeleteBehavior.Cascade);
}
    }
}
