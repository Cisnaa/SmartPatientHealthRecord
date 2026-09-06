using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartPatientHealthRecord.Server.Migrations
{
    /// <inheritdoc />
    public partial class LinkMedicalDocumentToMedicalRecord : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MedicalRecordId",
                table: "MedicalDocuments",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MedicalDocuments_MedicalRecordId",
                table: "MedicalDocuments",
                column: "MedicalRecordId");

            migrationBuilder.AddForeignKey(
                name: "FK_MedicalDocuments_MedicalRecords_MedicalRecordId",
                table: "MedicalDocuments",
                column: "MedicalRecordId",
                principalTable: "MedicalRecords",
                principalColumn: "MedicalRecordId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_MedicalDocuments_MedicalRecords_MedicalRecordId",
                table: "MedicalDocuments");

            migrationBuilder.DropIndex(
                name: "IX_MedicalDocuments_MedicalRecordId",
                table: "MedicalDocuments");

            migrationBuilder.DropColumn(
                name: "MedicalRecordId",
                table: "MedicalDocuments");
        }
    }
}
