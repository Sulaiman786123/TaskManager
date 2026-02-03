import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTask, updateTask, getErrorMessage } from '../api/client';
import type { TaskResponse, TaskStatus } from '../types';

export default function EditTaskPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState<string>('');
    const [status, setStatus] = useState<TaskStatus>('Todo');

    useEffect(() => {
        if (!id) return;
        (async () => {
            setLoading(true);
            setError(null);
            try {
                const t: TaskResponse = await getTask(id);
                setTitle(t.title);
                setDesc(t.description ?? '');
                setStatus(t.status);
            } catch (err) {
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        if (!id) return;

        setSaving(true);
        try {
            await updateTask(id, {
                title,
                description: desc,
                status,
            });
            navigate('/');
        } catch (err) {
            alert(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    return (

        <div className="container" style={{ maxWidth: 720, margin: '32px auto', padding: '0 16px' }}>
            <section className="card">
            <h2>Amend Task</h2>
            {loading && <p>Loading…</p>}
            {error && <p style={{ color: 'crimson' }}>{error}</p>}
            {!loading && !error && (
                <form onSubmit={handleSave} style={{ display: 'grid', gap: 12 }}>
                    <div>
                        <label>Title</label>
                        <input value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: '100%', padding: 8 }} />
                    </div>

                    <div>
                        <label>Description</label>
                        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} style={{ width: '100%', padding: 8 }} />
                    </div>

                    <div>
                        <label>Status</label>
                        <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} style={{ padding: 8 }}>
                            <option value="Todo">Todo</option>
                            <option value="InProgress">InProgress</option>
                            <option value="Done">Done</option>
                        </select>
                    </div>


                    <div className="button-row">
                        <button className="btn-primary" type="submit" disabled={saving}>
                            {saving ? "Saving…" : "Save Changes"}
                        </button>

                        <button className="btn-secondary" type="button" onClick={() => navigate("/")}>
                            Cancel
                        </button>
                    </div>

                </form>
                )}
            </section>
        </div>
    );
}