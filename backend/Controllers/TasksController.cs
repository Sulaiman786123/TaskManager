
using backend.Contracts;
using backend.Domain;
using backend.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController(AppDbContext db) : ControllerBase
{
    // POST /api/tasks

    [HttpPost]
    public async Task<ActionResult<TaskResponse>> Create(CreateTaskRequest req)

    {
        if (req.DueAt <= DateTimeOffset.UtcNow)
            return BadRequest(new { error = new { code = "VALIDATION_ERROR", message = "DueAt must be in the future" } });

        var nextNumber = await db.Tasks.AnyAsync()
            ? await db.Tasks.MaxAsync(t => t.TaskNumber) + 1
            : 1;

        var entity = new TaskItem
        {
            TaskNumber = nextNumber,
            Title = req.Title,
            Description = req.Description,
            Status = req.Status ?? Domain.TaskStatus.Todo,
            DueAt = req.DueAt
        };

        db.Tasks.Add(entity);
        await db.SaveChangesAsync();

        // Use named route to avoid route resolution errors
        return CreatedAtRoute("GetTaskByNumber", new { number = entity.TaskNumber }, ToResponse(entity));
    }

    // GET /api/tasks/{id}
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TaskResponse>> GetById(Guid id)
    {
        var task = await db.Tasks.FindAsync(id);
        return task is null
            ? NotFound(new { error = new { code = "NOT_FOUND", message = "Task not found" } })
            : Ok(ToResponse(task));
    }

    // GET /api/tasks/number/{number}
    [HttpGet("number/{number:int}", Name = "GetTaskByNumber")]
    public async Task<ActionResult<TaskResponse>> GetByNumber(int number)
    {
        var task = await db.Tasks.AsNoTracking().FirstOrDefaultAsync(t => t.TaskNumber == number);
        return task is null
            ? NotFound(new { error = new { code = "NOT_FOUND", message = "Task not found" } })
            : Ok(ToResponse(task));
    }

    // GET /api/tasks/title/{title}  (titles are non-unique → returns a list)
    [HttpGet("title/{title}")]
    public async Task<ActionResult<IEnumerable<TaskResponse>>> GetByTitle(string title)
    {
        var matches = await db.Tasks
            .AsNoTracking()
            .Where(t => t.Title.ToLower() == title.ToLower())
            .OrderBy(t => t.TaskNumber)
            .ToListAsync();

        return Ok(matches.Select(ToResponse));
    }

    // GET /api/tasks
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskResponse>>> GetAll([FromQuery] Domain.TaskStatus? status)
    {
        var q = db.Tasks.AsNoTracking().AsQueryable();
        if (status.HasValue) q = q.Where(t => t.Status == status.Value);
        var items = await q.OrderBy(t => t.DueAt).ToListAsync();
        return Ok(items.Select(ToResponse));
    }

    // UNIFIED PATCH /api/tasks/{id}
    // Updates any combination of Title, Description, Status; no changes is a no-op
    [HttpPatch("{id:guid}")]
    public async Task<ActionResult<TaskResponse>> Update(Guid id, UpdateTaskRequest req)
    {
        var task = await db.Tasks.FindAsync(id);
        if (task is null)
            return NotFound(new { error = new { code = "NOT_FOUND", message = "Task not found" } });

        bool changed = false;

        if (req.Title is not null) { task.Title = req.Title; changed = true; }
        if (req.Description is not null) { task.Description = req.Description; changed = true; }
        if (req.Status is not null) { task.Status = req.Status.Value; changed = true; }

        if (changed) await db.SaveChangesAsync();

        return Ok(ToResponse(task));
    }

    // DELETE /api/tasks/{id}
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var task = await db.Tasks.FindAsync(id);
        if (task is null) return NoContent();
        db.Tasks.Remove(task);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private static TaskResponse ToResponse(TaskItem t) =>
        new(t.Id, t.TaskNumber, t.Title, t.Description, t.Status, t.DueAt, t.CreatedAt, t.UpdatedAt);
}
