using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartPatientHealthRecord.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddEmergencyDispatchSystem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "EmergencyRequests",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PatientId = table.Column<int>(type: "int", nullable: false),
                    PatientNameSnapshot = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PatientCodeSnapshot = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BloodGroupSnapshot = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EmergencyContactNameSnapshot = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EmergencyContactPhoneSnapshot = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    EmergencyInformationSnapshot = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Latitude = table.Column<double>(type: "float", nullable: true),
                    Longitude = table.Column<double>(type: "float", nullable: true),
                    LocationCapturedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LocationAddress = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PhoneCallInitiatedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DispatcherViewedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DispatcherViewedBy = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DispatchedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    DispatchedBy = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    AmbulanceNotes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CompletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CompletedBy = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmergencyRequests", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EmergencyRequests_Patients_PatientId",
                        column: x => x.PatientId,
                        principalTable: "Patients",
                        principalColumn: "PatientId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "EmergencyDispatchAudits",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmergencyRequestId = table.Column<int>(type: "int", nullable: false),
                    PatientId = table.Column<int>(type: "int", nullable: true),
                    EventType = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ActorId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Details = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IPAddress = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    UserAgent = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmergencyDispatchAudits", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EmergencyDispatchAudits_EmergencyRequests_EmergencyRequestId",
                        column: x => x.EmergencyRequestId,
                        principalTable: "EmergencyRequests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_EmergencyDispatchAudits_EmergencyRequestId",
                table: "EmergencyDispatchAudits",
                column: "EmergencyRequestId");

            migrationBuilder.CreateIndex(
                name: "IX_EmergencyRequests_PatientId",
                table: "EmergencyRequests",
                column: "PatientId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "EmergencyDispatchAudits");

            migrationBuilder.DropTable(
                name: "EmergencyRequests");
        }
    }
}
