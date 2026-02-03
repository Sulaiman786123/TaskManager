export type TaskStatus = 'Todo' | 'InProgress' | 'Done';

export interface TaskResponse {
    id: string;
    taskNumber: number;
    title: string;
    description?: string | null;
    status: TaskStatus;
    dueAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTaskRequest {
    title: string;
    description?: string | null;
    dueAt: string;      
    status?: TaskStatus;
}

export interface UpdateTaskRequest {
    title?: string | null;
    description?: string | null;
    status?: TaskStatus | null;
}