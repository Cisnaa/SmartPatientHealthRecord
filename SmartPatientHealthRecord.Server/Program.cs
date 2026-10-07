using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.Helpers;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Security.Claims;
using SmartPatientHealthRecord.Server.Services;

var builder = WebApplication.CreateBuilder(args);


// =========================================================
// Add controllers and SignalR
// =========================================================

builder.Services.AddControllers();
builder.Services.AddSignalR();

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));


// =========================================================
// Application Services
// =========================================================

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<OcrService>();
builder.Services.AddScoped<MedicalInformationExtractionService>();
builder.Services.AddScoped<MedicalSummaryService>();
builder.Services.AddScoped<NotificationService>();


// =========================================================
// Swagger
// =========================================================

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description =
                "Enter your JWT token."
        });

    options.AddSecurityRequirement(
        document =>
            new OpenApiSecurityRequirement
            {
                [
                    new OpenApiSecuritySchemeReference(
                        "Bearer",
                        document)
                ] = []
            });
});


// =========================================================
// CORS
// =========================================================

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .SetIsOriginAllowed(_ => true)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});


// =========================================================
// JWT Authentication
// =========================================================

builder.Services
    .AddAuthentication(
        JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,

                ValidIssuer =
                    builder.Configuration["Jwt:Issuer"],

                ValidAudience =
                    builder.Configuration["Jwt:Audience"],

                IssuerSigningKey =
                    new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(
                            builder.Configuration["Jwt:Key"]!))
            };


        // =====================================================
        // JWT Debug Logging & SignalR Query Token
        // =====================================================

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs/emergency"))
                {
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            },

            OnAuthenticationFailed = context =>
            {
                Console.WriteLine(
                    "========== JWT AUTH FAILED ==========");

                Console.WriteLine(
                    context.Exception.ToString());

                Console.WriteLine(
                    "=====================================");

                return Task.CompletedTask;
            },

            OnTokenValidated = context =>
            {
                Console.WriteLine(
                    "========== JWT VALIDATED SUCCESSFULLY ==========");

                Console.WriteLine(
                    $"User: {context.Principal?.Identity?.Name}");

                Console.WriteLine(
                    $"Role: {context.Principal?.FindFirst(ClaimTypes.Role)?.Value}");

                Console.WriteLine(
                    $"UserId: {context.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value}");

                Console.WriteLine(
                    "================================================");

                return Task.CompletedTask;
            }
        };
    });


// =========================================================
// Build Application
// =========================================================

var app = builder.Build();

// Ensure pending database migrations are applied and seed demo dispatcher
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<SmartPatientHealthRecord.Server.Data.ApplicationDbContext>();
    dbContext.Database.Migrate();

    if (!dbContext.Users.Any(u => u.Username == "dispatcher108"))
    {
        dbContext.Users.Add(new SmartPatientHealthRecord.Server.Models.User
        {
            Username = "dispatcher108",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Dispatcher@108"),
            Role = "EmergencyDispatcher",
            Email = "dispatcher@mediregister.demo",
            CreatedAt = DateTime.UtcNow
        });
        dbContext.SaveChanges();
    }
}


// =========================================================
// Middleware
// =========================================================

app.UseCors("AllowFrontend");

app.UseDefaultFiles();

app.MapStaticAssets();


// =========================================================
// Swagger
// =========================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}


// =========================================================
// HTTPS
// =========================================================

app.UseHttpsRedirection();


// =========================================================
// Authentication & Authorization
// =========================================================

app.UseAuthentication();

app.UseAuthorization();


// =========================================================
// Controllers & SignalR Hubs
// =========================================================

app.MapHub<SmartPatientHealthRecord.Server.Hubs.EmergencyHub>("/hubs/emergency");
app.MapControllers();


// =========================================================
// React SPA Fallback
// =========================================================

app.MapFallbackToFile("/index.html");


// =========================================================
// Run
// =========================================================

app.Run();