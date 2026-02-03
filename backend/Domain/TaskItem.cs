namespace backend.Domain;

public enum TaskStatus { Todo, InProgress, Done }

public class TaskItem
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public int TaskNumber { get; set; }
    public string Title { get; set; } = default!;
    public string? Description { get; set; }
    public TaskStatus Status { get; set; } = TaskStatus.Todo;
    public DateTimeOffset DueAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;

}
