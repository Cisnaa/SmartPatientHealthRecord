using System.Globalization;
using System.Text.RegularExpressions;
using SmartPatientHealthRecord.Server.Models;

namespace SmartPatientHealthRecord.Server.Services;

public class MedicalInformationExtractionService
{
    public List<MedicalTestResult> Extract(
        string ocrText,
        int medicalDocumentId)
    {
        var results = new List<MedicalTestResult>();

        if (string.IsNullOrWhiteSpace(ocrText))
        {
            return results;
        }

        var lines = ocrText
            .Split(
                new[] { '\r', '\n' },
                StringSplitOptions.RemoveEmptyEntries)
            .Select(NormalizeLine)
            .Where(line => !string.IsNullOrWhiteSpace(line))
            .ToList();

        for (int i = 0; i < lines.Count; i++)
        {
            var line = NormalizeOcrErrors(lines[i]);

            // -------------------------------------------------
            // Combine a test line with the reference range
            // when the reference range appears on the next line.
            // -------------------------------------------------

            if (i + 1 < lines.Count &&
                LooksLikeTestValueLine(line) &&
                LooksLikeReferenceLine(lines[i + 1]))
            {
                line =
                    $"{line} {NormalizeOcrErrors(lines[i + 1])}";

                i++;
            }

            var result =
                TryExtractResult(
                    line,
                    medicalDocumentId);

            if (result != null)
            {
                results.Add(result);
            }
        }

        return RemoveDuplicates(results);
    }

    // =========================================================
    // NORMALIZE LINE
    // =========================================================

    private static string NormalizeLine(string line)
    {
        if (string.IsNullOrWhiteSpace(line))
        {
            return string.Empty;
        }

        return Regex.Replace(
                line,
                @"\s+",
                " ")
            .Trim();
    }

    // =========================================================
    // NORMALIZE OCR ERRORS
    // =========================================================

    private static string NormalizeOcrErrors(string line)
    {
        line = NormalizeLine(line);

        line = line
            .Replace("–", "-")
            .Replace("—", "-")
            .Replace("−", "-");

        // OCR often reads "fl" as "f1".
        line = Regex.Replace(
            line,
            @"\bf1\b",
            "fl",
            RegexOptions.IgnoreCase);

        // Remove spaces before percentage sign.
        line = Regex.Replace(
            line,
            @"\s+%",
            "%",
            RegexOptions.IgnoreCase);

        // Normalize common units.
        line = Regex.Replace(
            line,
            @"Cells\s*/\s*cumm",
            "Cells/cumm",
            RegexOptions.IgnoreCase);

        line = Regex.Replace(
            line,
            @"Million\s*/\s*cumm",
            "Million/cumm",
            RegexOptions.IgnoreCase);

        line = Regex.Replace(
            line,
            @"Lakhs\s*/\s*cumm",
            "Lakhs/cumm",
            RegexOptions.IgnoreCase);

        return line.Trim();
    }

    // =========================================================
    // DOES THE LINE CONTAIN A TEST NAME + VALUE?
    // =========================================================

    private static bool LooksLikeTestValueLine(string line)
    {
        return Regex.IsMatch(
            line,
            @"^[A-Za-z][A-Za-z0-9\s\.\-/\(\)]{1,70}\s+\d",
            RegexOptions.IgnoreCase);
    }

    // =========================================================
    // DOES THE LINE LOOK LIKE A REFERENCE RANGE?
    // =========================================================

    private static bool LooksLikeReferenceLine(string line)
    {
        line = NormalizeOcrErrors(line);

        return Regex.IsMatch(
            line,
            @"^(?:" +
                @"Male\s*)?" +
                @"\(?\s*" +
                @"\d[\d,]*(?:\.\d+)?" +
                @"\s*-\s*" +
                @"\d[\d,]*(?:\.\d+)?" +
                @"|" +
                @"^<\s*\d[\d,]*(?:\.\d+)?" +
                @"|" +
                @"^>\s*\d[\d,]*(?:\.\d+)?",
            RegexOptions.IgnoreCase);
    }

    // =========================================================
    // EXTRACT RESULT
    // =========================================================

    private static MedicalTestResult? TryExtractResult(
        string line,
        int medicalDocumentId)
    {
        line = NormalizeOcrErrors(line);

        // -----------------------------------------------------
        // First find:
        //
        // TEST NAME + NUMERIC VALUE
        //
        // Example:
        //
        // Haemoglobin 13.7 gm% 12.0-16.0 gm%
        //
        // T.WBC COUNT 7,300 Cells/cumm 4000-11,000 Cells/cumm
        // -----------------------------------------------------

        var valueMatch = Regex.Match(
            line,
            @"^(?<test>[A-Za-z][A-Za-z0-9\s\.\-/\(\)]{1,70}?)\s+" +
            @"(?<value>\d[\d,]*(?:\.\d+)?)" +
            @"(?<rest>.*)$",
            RegexOptions.IgnoreCase);

        if (!valueMatch.Success)
        {
            return null;
        }

        var testName =
            CleanTestName(
                valueMatch.Groups["test"].Value);

        var resultValue =
            valueMatch.Groups["value"].Value
                .Replace(",", "")
                .Trim();

        var rest =
            valueMatch.Groups["rest"].Value.Trim();

        if (string.IsNullOrWhiteSpace(testName) ||
            string.IsNullOrWhiteSpace(resultValue) ||
            IsDemographicOrNonTest(testName))
        {
            return null;
        }

        // -----------------------------------------------------
        // Find reference range anywhere after the value.
        //
        // Supports:
        //
        // 12.0-16.0 gm%
        // 4000-11,000 Cells/cumm
        // <20 mm/hour
        // Male (40-54) Volume %
        // -----------------------------------------------------

        var referenceMatch = Regex.Match(
            rest,
            @"(?<range>" +
                @"(?:Male\s*)?" +
                @"\(?\s*" +
                @"\d[\d,]*(?:\.\d+)?" +
                @"\s*-\s*" +
                @"\d[\d,]*(?:\.\d+)?" +
                @"(?:\s*[A-Za-z%/]+(?:\s*/\s*[A-Za-z]+)*)?" +
                @"\s*\)?" +
                @"|" +
                @"<\s*" +
                @"\d[\d,]*(?:\.\d+)?" +
                @"(?:\s*[A-Za-z%/]+(?:\s*/\s*[A-Za-z]+)*)?" +
                @"|" +
                @">\s*" +
                @"\d[\d,]*(?:\.\d+)?" +
                @"(?:\s*[A-Za-z%/]+(?:\s*/\s*[A-Za-z]+)*)?" +
            @")",
            RegexOptions.IgnoreCase);

        if (!referenceMatch.Success)
        {
            return null;
        }

        var referenceRange =
            referenceMatch.Groups["range"]
                .Value
                .Trim();

        // -----------------------------------------------------
        // Everything between the value and reference range
        // is considered the unit.
        // -----------------------------------------------------

        var referenceStart =
            referenceMatch.Index;

        var unit =
            rest[..referenceStart]
                .Trim();

        unit = NormalizeUnit(unit);

        // -----------------------------------------------------
        // Determine status.
        // -----------------------------------------------------

        var status =
            DetermineStatus(
                resultValue,
                referenceRange);

        return new MedicalTestResult
        {
            MedicalDocumentId =
                medicalDocumentId,

            TestName =
                testName,

            ResultValue =
                resultValue,

            Unit =
                string.IsNullOrWhiteSpace(unit)
                    ? null
                    : unit,

            ReferenceRange =
                referenceRange,

            Status =
                status
        };
    }

    // =========================================================
    // CLEAN TEST NAME
    // =========================================================

    private static string CleanTestName(
        string testName)
    {
        testName =
            Regex.Replace(
                testName,
                @"\s+",
                " ")
            .Trim();

        testName =
            testName.Trim(
                ' ',
                '.',
                ':',
                '-');

        return testName;
    }

    private static readonly HashSet<string> ExcludedTestKeywords = new(StringComparer.OrdinalIgnoreCase)
    {
        "Date of Birth",
        "DOB",
        "Age",
        "Gender",
        "Sex",
        "Patient Name",
        "Name",
        "Address",
        "Phone",
        "Mobile",
        "Email",
        "Doctor",
        "Physician",
        "Hospital",
        "Clinic",
        "Sample Date",
        "Collection Date",
        "Report Date",
        "Received Date",
        "Reg No",
        "Registration",
        "Bill No",
        "Lab No",
        "UHID",
        "MRN",
        "Barcode",
        "Page"
    };

    private static bool IsDemographicOrNonTest(string testName)
    {
        if (string.IsNullOrWhiteSpace(testName)) return true;
        var trimmed = testName.Trim();
        foreach (var keyword in ExcludedTestKeywords)
        {
            if (trimmed.Equals(keyword, StringComparison.OrdinalIgnoreCase) ||
                trimmed.StartsWith(keyword + " ", StringComparison.OrdinalIgnoreCase) ||
                trimmed.StartsWith(keyword + ":", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }
        return false;
    }

    // =========================================================
    // NORMALIZE UNIT
    // =========================================================

    private static string NormalizeUnit(
        string unit)
    {
        if (string.IsNullOrWhiteSpace(unit))
        {
            return string.Empty;
        }

        unit =
            Regex.Replace(
                unit,
                @"\s+",
                " ")
            .Trim();

        if (unit.Equals(
                "f1",
                StringComparison.OrdinalIgnoreCase))
        {
            return "fl";
        }

        if (unit.Equals(
                "Cells / cumm",
                StringComparison.OrdinalIgnoreCase))
        {
            return "Cells/cumm";
        }

        if (unit.Equals(
                "Million / cumm",
                StringComparison.OrdinalIgnoreCase))
        {
            return "Million/cumm";
        }

        if (unit.Equals(
                "Lakhs / cumm",
                StringComparison.OrdinalIgnoreCase))
        {
            return "Lakhs/cumm";
        }

        return unit;
    }

    // =========================================================
    // DETERMINE STATUS
    // =========================================================

    private static string DetermineStatus(
        string value,
        string referenceRange)
    {
        var numericValue =
            ParseNumber(value);

        if (numericValue == null)
        {
            return "Unknown";
        }

        // -----------------------------------------------------
        // < VALUE
        // -----------------------------------------------------

        var lessThanMatch =
            Regex.Match(
                referenceRange,
                @"<\s*(\d[\d,]*(?:\.\d+)?)");

        if (lessThanMatch.Success)
        {
            var maximum =
                ParseNumber(
                    lessThanMatch.Groups[1].Value);

            if (maximum == null)
            {
                return "Unknown";
            }

            return numericValue < maximum
                ? "Normal"
                : "High";
        }

        // -----------------------------------------------------
        // > VALUE
        // -----------------------------------------------------

        var greaterThanMatch =
            Regex.Match(
                referenceRange,
                @">\s*(\d[\d,]*(?:\.\d+)?)");

        if (greaterThanMatch.Success)
        {
            var minimum =
                ParseNumber(
                    greaterThanMatch.Groups[1].Value);

            if (minimum == null)
            {
                return "Unknown";
            }

            return numericValue > minimum
                ? "Normal"
                : "Low";
        }

        // -----------------------------------------------------
        // NUMERIC RANGE
        // -----------------------------------------------------

        var rangeMatch =
            Regex.Match(
                referenceRange,
                @"(?<min>\d[\d,]*(?:\.\d+)?)\s*-\s*" +
                @"(?<max>\d[\d,]*(?:\.\d+)?)");

        if (!rangeMatch.Success)
        {
            return "Unknown";
        }

        var min =
            ParseNumber(
                rangeMatch.Groups["min"].Value);

        var max =
            ParseNumber(
                rangeMatch.Groups["max"].Value);

        if (min == null || max == null)
        {
            return "Unknown";
        }

        if (numericValue < min)
        {
            return "Low";
        }

        if (numericValue > max)
        {
            return "High";
        }

        return "Normal";
    }

    // =========================================================
    // PARSE NUMBER
    // =========================================================

    private static double? ParseNumber(
        string value)
    {
        var cleaned =
            value.Replace(",", "");

        if (double.TryParse(
                cleaned,
                NumberStyles.Any,
                CultureInfo.InvariantCulture,
                out var number))
        {
            return number;
        }

        return null;
    }

    // =========================================================
    // REMOVE DUPLICATES
    // =========================================================

    private static List<MedicalTestResult> RemoveDuplicates(
        List<MedicalTestResult> results)
    {
        return results
            .GroupBy(
                r => new
                {
                    Name =
                        r.TestName
                            .Trim()
                            .ToLowerInvariant(),

                    Value =
                        r.ResultValue
                })
            .Select(
                group => group.First())
            .ToList();
    }
}