using PDFtoImage;
using Tesseract;

namespace SmartPatientHealthRecord.Server.Services;

public class OcrService
{
    private readonly IWebHostEnvironment _environment;

    public OcrService(
        IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    // =========================================================
    // MAIN OCR METHOD
    // Supports JPG, JPEG, PNG and PDF
    // =========================================================

    public string ExtractText(string filePath)
    {
        if (!File.Exists(filePath))
        {
            throw new FileNotFoundException(
                "The medical document file was not found.",
                filePath);
        }

        var extension =
            Path.GetExtension(filePath)
                .ToLowerInvariant();

        return extension switch
        {
            ".jpg" or ".jpeg" or ".png" =>
                ExtractTextFromImage(filePath),

            ".pdf" =>
                ExtractTextFromPdf(filePath),

            _ =>
                throw new NotSupportedException(
                    "OCR supports JPG, JPEG, PNG and PDF files.")
        };
    }

    // =========================================================
    // IMAGE OCR
    // =========================================================

    private string ExtractTextFromImage(
        string filePath)
    {
        var tessdataPath =
            Path.Combine(
                _environment.ContentRootPath,
                "tessdata");

        if (!Directory.Exists(tessdataPath))
        {
            throw new DirectoryNotFoundException(
                "Tesseract tessdata folder was not found.");
        }

        using var engine =
            new TesseractEngine(
                tessdataPath,
                "eng",
                EngineMode.Default);

        using var image =
            Pix.LoadFromFile(filePath);

        using var page =
            engine.Process(image);

        return page.GetText();
    }

    // =========================================================
    // PDF OCR
    // =========================================================

    private string ExtractTextFromPdf(
        string filePath)
    {
        var tessdataPath =
            Path.Combine(
                _environment.ContentRootPath,
                "tessdata");

        if (!Directory.Exists(tessdataPath))
        {
            throw new DirectoryNotFoundException(
                "Tesseract tessdata folder was not found.");
        }

        using var engine =
            new TesseractEngine(
                tessdataPath,
                "eng",
                EngineMode.Default);

        var allText =
            new List<string>();

        using var pdfStream =
            File.OpenRead(filePath);

        var pageCount =
            Conversion.GetPageCount(
                pdfStream);

        for (
            int pageIndex = 0;
            pageIndex < pageCount;
            pageIndex++)
        {
            var tempPngPath =
                Path.Combine(
                    Path.GetTempPath(),
                    $"medical-ocr-{Guid.NewGuid():N}.png");

            try
            {
                // Render the PDF page as PNG.
                using var pageStream =
                    File.OpenRead(filePath);

                Conversion.SavePng(
                    tempPngPath,
                    pageStream,
                    pageIndex);

                // Run Tesseract on the rendered PNG.
                using var image =
                    Pix.LoadFromFile(
                        tempPngPath);

                using var page =
                    engine.Process(image);

                var pageText =
                    page.GetText();

                if (!string.IsNullOrWhiteSpace(
                        pageText))
                {
                    allText.Add(
                        pageText.Trim());
                }
            }
            finally
            {
                // Delete temporary rendered image.
                if (File.Exists(tempPngPath))
                {
                    File.Delete(tempPngPath);
                }
            }
        }

        return string.Join(
            Environment.NewLine +
            Environment.NewLine,
            allText);
    }
}