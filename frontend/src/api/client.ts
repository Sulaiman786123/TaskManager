/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import type { CreateTaskRequest, TaskResponse, TaskStatus, UpdateTaskRequest } from '../types';

const baseURL = import.meta.env.VITE_API_BASE || '';

export const http = axios.create({
    baseURL,
    withCredentials: false,
});

export function getErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        const data = err.response?.data as any;
        const msg = data?.error?.message || data?.message || err.message;
        return msg ?? 'Unexpected error';
    }
    return 'Unexpected error';
}


export async function getTasks(status?: TaskStatus): Promise<TaskResponse[]> {
    const res = await http.get<TaskResponse[]>('/api/tasks', { params: { status } });
    return res.data;
}


export async function getTask(id: string): Promise<TaskResponse> {
    const res = await http.get<TaskResponse>(`/api/tasks/${id}`);
    return res.data;
}


export async function createTask(payload: CreateTaskRequest): Promise<TaskResponse> {
    const res = await http.post<TaskResponse>('/api/tasks', payload);
    return res.data;
}

export async function updateTask(id: string, payload: UpdateTaskRequest): Promise<TaskResponse> {
    const res = await http.patch<TaskResponse>(`/api/tasks/${id}`, payload);
    return res.data;
}

export async function deleteTask(id: string): Promise<void> {
    await http.delete(`/api/tasks/${id}`);
}
