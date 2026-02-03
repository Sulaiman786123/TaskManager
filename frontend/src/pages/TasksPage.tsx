import { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { deleteTask, getTasks, getErrorMessage } from '../api/client';
import TaskFilters from '../components/TaskFilters';
import type { TaskResponse, TaskStatus } from '../types';

function statusColor(s: TaskStatus): string {
    switch (s) {
        case 'Todo': return '#1e40af';     
        case 'InProgress': return '#a16207';  
        case 'Done': return '#166534';     
    }
}

export default function TasksPage() {
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState<TaskResponse[]>([]);
    const [error, setError] = useState<string | null>(null);

    const [q, setQ] = useState('');
    const [status, setStatus] = useState<TaskStatus | 'All'>('All');


    const navigate = useNavigate();

    async function load() {
        setLoading(true);
        setError(null);
        try {
            const list = await getTasks(status === 'All' ? undefined : status);
            setTasks(list);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { load(); }, [status]);

    const filtered = useMemo(() => {
        const ql = q.trim().toLowerCase();
        if (!ql) return tasks;
        return tasks.filter(t =>
            t.title.toLowerCase().includes(ql) ||
            (t.description ?? '').toLowerCase().includes(ql) ||
            String(t.taskNumber).includes(ql)
        );
    }, [q, tasks]);

    async function handleDelete(id: string) {
        if (!confirm('Delete this task? This cannot be undone.')) return;
        try {
            await deleteTask(id);
            await load();
        } catch (err) {
            alert(getErrorMessage(err));
        }
    }


    return (
        <div style={{ maxWidth: 1000, margin: '32px auto', padding: '0 16px' }}>
            <h1>Task Manager</h1>

            <TaskFilters
                q={q}
                onQChange={setQ}
                status={status}
                onStatusChange={setStatus}
            />

          

            <section>
                <h2 style={{ marginTop: 24 }}>All Tasks</h2>
                {loading && <p>Loading…</p>}
                {error && <p style={{ color: 'crimson' }}>{error}</p>}
                {!loading && filtered.length === 0 && <p>No tasks found.</p>}
                {!loading && filtered.length > 0 && (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: 8 }}>#</th>
                                <th style={{ padding: 8 }}>Title</th>
                                <th style={{ padding: 8 }}>Status</th>
                                <th style={{ padding: 8 }}>Due</th>
                                <th style={{ padding: 8, width: 220 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((t) => (
                                <tr key={t.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: 8 }}>{t.taskNumber}</td>
                                    <td style={{ padding: 8 }}>
                                        <div style={{ fontWeight: 600 }}>{t.title}</div>
                                        {t.description && <div style={{ color: '#6b7280', fontSize: 13, marginTop: 2 }}>{t.description}</div>}
                                    </td>
                                    <td style={{ padding: 8 }}>
                                        <span style={{
                                            background: statusColor(t.status),
                                            color: 'white',
                                            padding: '4px 8px',
                                            borderRadius: 999,
                                            fontSize: 12
                                        }}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: 8 }}>
                                        {format(parseISO(t.dueAt), 'dd MMM yyyy, HH:mm')}
                                    </td>
                                    <td style={{ padding: 8 }}>
                                        <button onClick={() => navigate(`/tasks/${t.id}/edit`)} style={{ marginRight: 8 }}>
                                            Amend
                                        </button>
                                        <button onClick={() => handleDelete(t.id)} style={{ color: '#b91c1c' }}>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
}