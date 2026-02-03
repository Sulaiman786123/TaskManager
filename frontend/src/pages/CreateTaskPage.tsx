import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTask, getErrorMessage } from "../api/client";
import type { TaskStatus } from "../types";

export default function CreateTaskPage() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<TaskStatus>("Todo");
    const [dueAt, setDueAt] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);

        try {
            const local = new Date(dueAt);
            const iso = new Date(local.getTime() - local.getTimezoneOffset() * 60000).toISOString();

            await createTask({
                title,
                description,
                status,
                dueAt: iso
            });

            navigate("/");
        } catch (err) {
            alert(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="container">
            <section className="card">
                <h2>Create Task</h2>

                <form className="form-grid form-grid-2" onSubmit={handleSubmit}>
                    <div>
                        <label>Title</label>
                        <input value={title} required onChange={(e) => setTitle(e.target.value)} />
                    </div>

                    <div>
                        <label>Status</label>
                        <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                            <option value="Todo">Todo</option>
                            <option value="InProgress">InProgress</option>
                            <option value="Done">Done</option>
                        </select>
                    </div>

                    <div style={{ gridColumn: "1 / span 2" }}>
                        <label>Description</label>
                        <textarea value={description} rows={3} onChange={(e) => setDescription(e.target.value)} />
                    </div>

                    <div>
                        <label>Due Date</label>
                        <input type="datetime-local" value={dueAt} required onChange={(e) => setDueAt(e.target.value)} />
                    </div>

                    <br></br>
                    <div className="button-row">
                        <button className="btn-primary" type="submit" disabled={saving}>
                            {saving ? "Creating..." : "Create Task"}
                        </button>
                        <button className="btn-secondary" type="button" onClick={() => navigate("/")}>
                            Cancel
                        </button>
                    </div>

                </form>
            </section>
        </div>
    );
}
