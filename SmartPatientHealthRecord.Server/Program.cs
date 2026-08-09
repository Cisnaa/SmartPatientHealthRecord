using Microsoft.EntityFrameworkCore;
using SmartPatientHealthRecord.Server.Data;
using SmartPatientHealthRecord.Server.Helpers;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Security.Claims;
using SmartPatientHealthRecord.Server.Services;
var builder = WebApplication.CreateBuilder(args);


// Add controllers
builder.Services.AddControllers();
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<JwtService>();


// Add Swagger services
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],

            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    builder.Configuration["Jwt:Key"]!))
        };

        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                Console.WriteLine(
                    "========== JWT AUTH FAILED =========="
                );

                Console.WriteLine(
                    context.Exception.ToString()
                );

                Console.WriteLine(
                    "====================================="
                );

                return Task.CompletedTask;
            },

            OnTokenValidated = context =>
            {
                Console.WriteLine(
                    "========== JWT VALIDATED SUCCESSFULLY =========="
                );

                Console.WriteLine(
                    $"User: {context.Principal?.Identity?.Name}"
                );

                Console.WriteLine(
                    $"Role: {context.Principal?.FindFirst(ClaimTypes.Role)?.Value}"
                );

                Console.WriteLine(
                    $"UserId: {context.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value}"
                );

                Console.WriteLine(
                    "================================================"
                );

                return Task.CompletedTask;
            }
        };
    });

var app = builder.Build();
app.UseCors("AllowFrontend");
app.UseDefaultFiles();
app.MapStaticAssets();

// Enable Swagger only in Development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();