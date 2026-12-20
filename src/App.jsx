import { useEffect, useState } from 'react';
import { createTask, getTasks, login, register } from './lib/api.js';

function AuthForm({ onLoggedIn }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      if (mode === 'register') {
        await register(username, password);
        setInfo('Registrasi berhasil, silakan login');
        setMode('login');
        return;
      }
      const { accessToken } = await login(username, password);
      onLoggedIn(accessToken);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
      <label>
        Username
        <input value={username} onChange={(e) => setUsername(e.target.value)} />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && <p className="error">{error}</p>}
      {info && <p className="info">{info}</p>}
      <button type="submit">{mode === 'login' ? 'Masuk' : 'Daftar'}</button>
      <button
        type="button"
        className="link"
        onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
      >
        {mode === 'login' ? 'Belum punya akun? Register' : 'Sudah punya akun? Login'}
      </button>
    </form>
  );
}

function TaskForm({ token, onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const body = { title, priority };
      if (description.trim()) {
        body.description = description;
      }
      const task = await createTask(token, body);
      onCreated(task);
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Tambah Task</h2>
      <label>
        Judul
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Deskripsi
        <textarea
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <label>
        Prioritas
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <button type="submit">Simpan</button>
    </form>
  );
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!token) {
      setTasks([]);
      return;
    }
    getTasks(token)
      .then(setTasks)
      .catch(() => handleLogout());
  }, [token]);

  function handleLoggedIn(newToken) {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
  }

  if (!token) {
    return (
      <main>
        <h1>Task Manager</h1>
        <AuthForm onLoggedIn={handleLoggedIn} />
      </main>
    );
  }

  return (
    <main>
      <header>
        <h1>Task Manager</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>
      <TaskForm token={token} onCreated={(t) => setTasks([...tasks, t])} />
      <section className="card">
        <h2>Daftar Task</h2>
        {tasks.length === 0 && <p>Belum ada task.</p>}
        <ul>
          {tasks.map((t) => (
            <li key={t.id}>
              <strong>{t.title}</strong>
              <span className={`badge ${t.priority}`}>{t.priority}</span>
              {t.description && <p>{t.description}</p>}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
