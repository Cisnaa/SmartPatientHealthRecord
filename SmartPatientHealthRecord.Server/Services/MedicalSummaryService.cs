using SmartPatientHealthRecord.Server.Models;

namespace SmartPatientHealthRecord.Server.Services;

public class MedicalSummaryService
{
    public string GenerateSummary(
        List<MedicalTestResult> results)
    {
        if (results.Count == 0)
        {
            return
                "No structured medical test results are available " +
                "for this document.";
        }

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

        var abnormal =
            results
                .Where(r =>
                    r.Status.Equals(
                        "High",
                        StringComparison.OrdinalIgnoreCase)
                    ||
                    r.Status.Equals(
                        "Low",
                        StringComparison.OrdinalIgnoreCase))
                .ToList();

        var summary =
            new System.Text.StringBuilder();

        summary.Append(
            $"The report contains {results.Count} " +
            "structured medical test results. ");

        if (normal == results.Count)
        {
            summary.Append(
                "All extracted results are within the " +
                "reference ranges provided in the report.");
        }
        else
        {
            summary.Append(
                $"{normal} result(s) are within the " +
                "provided reference ranges");

            if (high > 0)
            {
                summary.Append(
                    $", {high} result(s) are above " +
                    "the provided reference ranges");
            }

            if (low > 0)
            {
                summary.Append(
                    $", and {low} result(s) are below " +
                    "the provided reference ranges");
            }

            summary.Append(".");
        }

        if (unknown > 0)
        {
            summary.Append(
                $" {unknown} result(s) could not be " +
                "classified against a numeric reference range.");
        }

        if (abnormal.Count > 0)
        {
            summary.Append(
                " Results outside the provided reference " +
                "ranges include: ");

            for (int i = 0; i < abnormal.Count; i++)
            {
                var result = abnormal[i];

                summary.Append(
                    $"{result.TestName}: " +
                    $"{result.ResultValue}");

                if (!string.IsNullOrWhiteSpace(
                    result.Unit))
                {
                    summary.Append(
                        $" {result.Unit}");
                }

                summary.Append(
                    $" ({result.Status})");

                if (!string.IsNullOrWhiteSpace(
                    result.ReferenceRange))
                {
                    summary.Append(
                        $", reference range: " +
                        $"{result.ReferenceRange}");
                }

                if (i < abnormal.Count - 1)
                {
                    summary.Append("; ");
                }
            }

            summary.Append(".");
        }

        summary.Append(
            " This summary is generated from the " +
            "information extracted from the uploaded " +
            "document and is not a medical diagnosis. " +
            "Please discuss abnormal or concerning results " +
            "with a qualified healthcare professional.");

        return summary.ToString();
    }
}