
using System.ComponentModel.DataAnnotations;
using backend.Domain;

namespace backend.Contracts;

public record CreateTaskRequest(
    [Required, MinLength(1), MaxLength(100)] string Title,
    [MaxLength(1000)] string? Description,
    [Required] DateTimeOffset DueAt,
    Domain.TaskStatus? Status
);

public record TaskResponse(
    Guid Id,
    int TaskNumber,
    string Title,
    string? Description,
    Domain.TaskStatus Status,
    DateTimeOffset DueAt,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt
);

public record UpdateTaskRequest(
    string? Title,
    string? Description,
    Domain.TaskStatus? Status
);
