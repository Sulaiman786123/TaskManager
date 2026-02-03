
using backend.Contracts;
using backend;
using backend.Domain;
using Microsoft.AspNetCore.Mvc.Testing;
using System.Net.Http.Json;
using System.Net.Http;
using Xunit;

public class TasksApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public TasksApiTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }


    private async Task<int> GetCurrentMaxTaskNumberAsync()
    {
        var res = await _client.GetAsync("/api/tasks");
        await EnsureSuccess(res);
        var list = await res.Content.ReadFromJsonAsync<List<TaskResponse>>() ?? new();
        return list.Count == 0 ? 0 : list.Max(t => t.TaskNumber);
    }

    private static async Task EnsureSuccess(HttpResponseMessage res)
    {
        if (!res.IsSuccessStatusCode)
        {
            var body = await res.Content.ReadAsStringAsync();
            throw new HttpRequestException($"{(int)res.StatusCode} {res.ReasonPhrase}\n{body}");
        }
    }


    [Fact]
    public async Task Create_Then_Get_By_Number_Works()
    {
        // Use baseline so we don't depend on an empty DB
        var baseline = await GetCurrentMaxTaskNumberAsync();
        var due = DateTimeOffset.UtcNow.AddHours(1);

        var post1 = await _client.PostAsJsonAsync("/api/tasks",
            new CreateTaskRequest("Test Title", "one", due, null));
        var post2 = await _client.PostAsJsonAsync("/api/tasks",
            new CreateTaskRequest("Test Title", "two", due, null));

        await EnsureSuccess(post1);
        await EnsureSuccess(post2);

        var t1 = await post1.Content.ReadFromJsonAsync<TaskResponse>();
        var t2 = await post2.Content.ReadFromJsonAsync<TaskResponse>();

        Assert.Equal(baseline + 1, t1!.TaskNumber);
        Assert.Equal(baseline + 2, t2!.TaskNumber);

        var getByNum = await _client.GetAsync($"/api/tasks/number/{t1.TaskNumber}");
        await EnsureSuccess(getByNum);
        var retrieved = await getByNum.Content.ReadFromJsonAsync<TaskResponse>();

        Assert.Equal(t1.Id, retrieved!.Id);
        Assert.Equal(t1.Title, retrieved.Title);
        Assert.Equal(t1.TaskNumber, retrieved.TaskNumber);
    }

    [Fact]
    public async Task Get_By_Title_Returns_All_Matching_Tasks()
    {
        var due = DateTimeOffset.UtcNow.AddHours(2);
        var title = "Repeatable Title";

        var p1 = await _client.PostAsJsonAsync("/api/tasks", new CreateTaskRequest(title, null, due, null));
        var t1 = await p1.Content.ReadFromJsonAsync<TaskResponse>();
        await EnsureSuccess(p1);

        var p2 = await _client.PostAsJsonAsync("/api/tasks", new CreateTaskRequest(title, null, due, null));
        var t2 = await p2.Content.ReadFromJsonAsync<TaskResponse>();
        await EnsureSuccess(p2);

        var response = await _client.GetAsync($"/api/tasks/title/{Uri.EscapeDataString(title)}");
        await EnsureSuccess(response);
        var list = await response.Content.ReadFromJsonAsync<List<TaskResponse>>() ?? new();

        Assert.Contains(list, x => x.Id == t1!.Id);
        Assert.Contains(list, x => x.Id == t2!.Id);
    }


    [Fact]
    public async Task Update_Task_Allows_Title_Description_And_Status()
    {
        var due = DateTimeOffset.UtcNow.AddHours(1);

        // Create
        var create = await _client.PostAsJsonAsync("/api/tasks",
            new CreateTaskRequest("Original Title", "Original Desc", due, null));
        await EnsureSuccess(create);

        var created = await create.Content.ReadFromJsonAsync<TaskResponse>();

        // Update

        var patch = await _client.PatchAsJsonAsync($"/api/tasks/{created!.Id}",
            new { Title = "Updated", Description = "Updated Desc", Status = backend.Domain.TaskStatus.Done });
        await EnsureSuccess(patch);


        var updated = await patch.Content.ReadFromJsonAsync<TaskResponse>();

        Assert.Equal("Updated", updated!.Title);
        Assert.Equal("Updated Desc", updated.Description);
        Assert.Equal(backend.Domain.TaskStatus.Done, updated.Status);
    }

    [Fact]
    public async Task Deleted_TaskNumber_Does_Not_Reassign()
    {
        var baseline = await GetCurrentMaxTaskNumberAsync();
        var due = DateTimeOffset.UtcNow.AddHours(3);

        var r1 = await _client.PostAsJsonAsync("/api/tasks", new CreateTaskRequest("A", null, due, null));
        await EnsureSuccess(r1);
        var t1 = await r1.Content.ReadFromJsonAsync<TaskResponse>();

        var r2 = await _client.PostAsJsonAsync("/api/tasks", new CreateTaskRequest("B", null, due, null));
        await EnsureSuccess(r2);
        var t2 = await r2.Content.ReadFromJsonAsync<TaskResponse>();

        Assert.Equal(baseline + 1, t1!.TaskNumber);
        Assert.Equal(baseline + 2, t2!.TaskNumber);

        var del = await _client.DeleteAsync($"/api/tasks/{t1.Id}");
        Assert.True(del.StatusCode == System.Net.HttpStatusCode.NoContent || del.IsSuccessStatusCode);

        var r3 = await _client.PostAsJsonAsync("/api/tasks", new CreateTaskRequest("C", null, due, null));
        await EnsureSuccess(r3);
        var t3 = await r3.Content.ReadFromJsonAsync<TaskResponse>();

        Assert.Equal(baseline + 3, t3!.TaskNumber);
    }
}


