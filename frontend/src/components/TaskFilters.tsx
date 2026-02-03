import { useNavigate } from "react-router-dom";
import type { TaskStatus } from "../types";

type Props = {
    q: string;
    onQChange: (v: string) => void;
    status: TaskStatus | "All";
    onStatusChange: (s: TaskStatus | "All") => void;
};

export default function TaskFilters({
    q,
    onQChange,
    status,
    onStatusChange,
}: Props) {
    const navigate = useNavigate();

    return (
        <div className="filter-bar" style={{ alignItems: "flex-end" }}>

            <div>
                <label htmlFor="search">Search</label>
                <input
                    id="search"
                    placeholder="Title, description, or task number…"
                    value={q}
                    onChange={(e) => onQChange(e.target.value)}
                />
            </div>

            <div>
                <label htmlFor="status">Status</label>
                <select
                    id="status"
                    value={status}
                    onChange={(e) =>
                        onStatusChange(e.target.value as TaskStatus | "All")
                    }
                >
                    <option value="All">All</option>
                    <option value="Todo">Todo</option>
                    <option value="InProgress">InProgress</option>
                    <option value="Done">Done</option>
                </select>
            </div>

            {/* New Create button inline with filters */}

            <div style={{ alignSelf: "flex-end" }}>
                <button className="btn-primary" onClick={() => navigate("/tasks/create")}>
                    + Create
                </button>
            </div>


        </div>
    );
}
