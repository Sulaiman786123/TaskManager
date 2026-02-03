import { BrowserRouter, Route, Routes } from 'react-router-dom';
import TasksPage from './pages/TasksPage';
import EditTaskPage from './pages/EditTaskPage';
import CreateTaskPage from "./pages/CreateTaskPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<TasksPage />} />
                <Route path="/tasks/create" element={<CreateTaskPage />} />
                <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
            </Routes>
        </BrowserRouter>
    );
}