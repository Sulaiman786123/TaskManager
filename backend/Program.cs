
using backend.Infrastructure;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services
    .AddControllers()
    .AddJsonOptions(o =>
    {
        // Accept/produce enum strings like "Todo", "InProgress", "Done"
        o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        // Optional but helpful:
        o.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });


// EF Core
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlServer(builder.Configuration.GetConnectionString("Default")));

const string CorsPolicy = "SpaDev";
builder.Services.AddCors(opt =>
    opt.AddPolicy(CorsPolicy, p => p
        .WithOrigins("http://localhost:5173")
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors(CorsPolicy);
app.MapControllers();


app.MapGet("/ping", () => Results.Ok(new { ok = true, api = "hmcts-tasks" }));

app.Run();


public partial class Program { }