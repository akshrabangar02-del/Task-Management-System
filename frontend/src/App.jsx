import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, ClipboardList, Pencil, Plus, Search, Trash2, X } from "lucide-react";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/tasks`;
const emptyForm = { title: "", description: "", status: "Pending" };

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed. Please try again.");
  return data;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  async function loadTasks() {
    try {
      setError("");
      const data = await request(API);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTasks(); }, []);

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesStatus = filter === "All" || task.status === filter;
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  }), [tasks, filter, search]);

  const counts = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === "Pending").length,
    progress: tasks.filter(t => t.status === "In Progress").length,
    done: tasks.filter(t => t.status === "Done").length
  };

  function changeField(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function submitTask(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const url = editingId ? `${API}/${editingId}` : API;
      const method = editingId ? "PUT" : "POST";
      const saved = await request(url, { method, body: JSON.stringify({ ...form, title: form.title.trim() }) });
      if (editingId) setTasks(current => current.map(t => t._id === editingId ? saved : t));
      else setTasks(current => [saved, ...current]);
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(task) {
    setEditingId(task._id);
    setForm({ title: task.title, description: task.description || "", status: task.status });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await request(`${API}/${id}`, { method: "DELETE" });
      setTasks(current => current.filter(t => t._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand"><span className="brand-icon"><ClipboardList size={22} /></span><span>TaskFlow</span></div>
        <span className="top-label">SIMPLE TASK MANAGEMENT</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Get things <span>done.</span></h1>
          <p className="subtitle">Organize your day, keep track of progress, and stay focused.</p>
        </div>
        <div className="hero-mark"><CheckCircle2 size={58} strokeWidth={1.2} /></div>
      </section>

      <section className="stats">
        <Stat label="Total tasks" value={counts.total} />
        <Stat label="Pending" value={counts.pending} />
        <Stat label="In progress" value={counts.progress} />
        <Stat label="Completed" value={counts.done} />
      </section>

      {error && <div className="alert" role="alert">{error}<button onClick={() => setError("")} aria-label="Dismiss"><X size={16}/></button></div>}

      <section className="workspace">
        <div className="form-card">
          <div className="section-heading"><div><p className="eyebrow">{editingId ? "MAKE CHANGES" : "ADD SOMETHING NEW"}</p><h2>{editingId ? "Edit task" : "Create a task"}</h2></div><span className="plus-icon"><Plus size={19}/></span></div>
          <form onSubmit={submitTask}>
            <label htmlFor="title">Task title <b>*</b></label>
            <input id="title" name="title" value={form.title} onChange={changeField} placeholder="e.g. Prepare project report" maxLength="120" required />
            <label htmlFor="description">Description <small>Optional</small></label>
            <textarea id="description" name="description" value={form.description} onChange={changeField} placeholder="Add a few details..." rows="4" />
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={changeField}>
              <option>Pending</option><option>In Progress</option><option>Done</option>
            </select>
            <div className="form-actions">
              <button className="primary-btn" type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add task"}</button>
              {editingId && <button className="secondary-btn" type="button" onClick={resetForm}>Cancel</button>}
            </div>
          </form>
        </div>

        <div className="list-area">
          <div className="list-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Your tasks <span className="count">{tasks.length}</span></h2></div></div>
          <div className="toolbar">
            <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /></div>
            <select aria-label="Filter tasks" value={filter} onChange={e => setFilter(e.target.value)}>
              <option>All</option><option>Pending</option><option>In Progress</option><option>Done</option>
            </select>
          </div>
          {loading ? <div className="empty">Loading tasks...</div> : visibleTasks.length === 0 ? (
            <div className="empty"><Circle size={28}/><strong>{tasks.length ? "No matching tasks" : "No tasks yet"}</strong><span>{tasks.length ? "Try another search or filter." : "Create your first task using the form."}</span></div>
          ) : <div className="task-list">
            {visibleTasks.map(task => <article className="task-card" key={task._id}>
              <div className="task-main"><span className={`status-dot ${task.status.toLowerCase().replace(" ", "-")}`}></span><div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<span className="date">Created {new Date(task.createdAt).toLocaleDateString()}</span></div></div>
              <div className="task-side"><span className={`badge ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span><div className="task-actions"><button onClick={() => startEdit(task)} title="Edit task" aria-label="Edit task"><Pencil size={16}/></button><button className="delete" onClick={() => removeTask(task._id)} title="Delete task" aria-label="Delete task"><Trash2 size={16}/></button></div></div>
            </article>)}
          </div>}
        </div>
      </section>
      <footer>TaskFlow <span>•</span> Built with React, Express & MongoDB</footer>
    </main>
  );
}

function Stat({ label, value }) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong></div>;
}
