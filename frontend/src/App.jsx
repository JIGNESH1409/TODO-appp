import { useState, useEffect, useCallback } from 'react';
import API from './api/axios';
import Navbar from './components/Navbar';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [authMode, setAuthMode] = useState('login');
  const [authData, setAuthData] = useState({ name: '', email: '', password: '' });
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1 });
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await API.get('/tasks', {
        params: { status: filter, search, page, limit: 5 },
      });
      setTasks(data.tasks);
      setPagination(data.pagination);
    } catch (err) {
      setError('Failed to fetch tasks');
    }
  }, [user, filter, search, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const { data } = await API.post(endpoint, authData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setTasks([]);
  };

  const addTask = async (taskData) => {
    await API.post('/tasks', taskData);
    fetchTasks();
  };

  const updateStatus = async (id, status) => {
    await API.put(`/tasks/${id}`, { status });
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await API.delete(`/tasks/${id}`);
    fetchTasks();
  };

  if (!user) {
    return (
      <div className="container auth-container">
        <Navbar />
        <form className="auth-form" onSubmit={handleAuth}>
          <h2>{authMode === 'login' ? 'Login' : 'Create Account'}</h2>
          {error && <p className="error">{error}</p>}
          {authMode === 'register' && (
            <input
              type="text"
              placeholder="Full Name"
              value={authData.name}
              onChange={(e) => setAuthData({ ...authData, name: e.target.value })}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={authData.email}
            onChange={(e) => setAuthData({ ...authData, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={authData.password}
            onChange={(e) => setAuthData({ ...authData, password: e.target.value })}
            required
          />
          <button type="submit">{authMode === 'login' ? 'Login' : 'Register'}</button>
          <p className="toggle-auth" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
            {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Login'}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="container">
      <Navbar user={user} onLogout={handleLogout} />
      <TaskForm onAdd={addTask} />

      <div className="controls">
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In-Progress">In-Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      <div className="task-list">
        {tasks.map((task) => (
          <TaskItem
            key={task._id}
            task={task}
            onStatusChange={updateStatus}
            onDelete={deleteTask}
          />
        ))}
        {tasks.length === 0 && <p className="empty">No tasks found.</p>}
      </div>

      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
        <span>Page {page} of {pagination.totalPages || 1}</span>
        <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </div>
  );
}
