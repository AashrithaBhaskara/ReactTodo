import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays, Check, CheckCheck, ChevronDown, CircleHelp, Clock3,
  LayoutGrid, ListTodo, Plus, Search, Sparkles, Sun, Trash2, X,
} from 'lucide-react';

const seedTasks = [
  { id: '1', title: 'Review the Q3 product roadmap', category: 'Work', priority: 'High', due: 'Today', completed: false },
  { id: '2', title: 'Book a table for Friday dinner', category: 'Personal', priority: 'Medium', due: 'Today', completed: false },
  { id: '3', title: 'Send the updated proposal to Maya', category: 'Work', priority: 'High', due: 'Today', completed: false },
  { id: '4', title: 'Pick up groceries on the way home', category: 'Errands', priority: 'Low', due: 'Today', completed: false },
  { id: '5', title: 'Water the plants', category: 'Personal', priority: 'Low', due: 'Today', completed: true },
];

const readTasks = () => {
  try {
    const saved = localStorage.getItem('daymark-tasks');
    return saved ? JSON.parse(saved) : seedTasks;
  } catch {
    return seedTasks;
  }
};

const filters = [
  { key: 'all', label: 'All tasks', icon: LayoutGrid },
  { key: 'Today', label: 'Today', icon: Sun },
  { key: 'Upcoming', label: 'Upcoming', icon: CalendarDays },
  { key: 'completed', label: 'Completed', icon: CheckCheck },
];

function Sidebar({ active, setActive, tasks, open, setOpen }) {
  const todayCount = tasks.filter((task) => task.due === 'Today' && !task.completed).length;
  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><Check size={17} strokeWidth={3} /></span><span>daymark<span className="brand-period">.</span></span></div>
      <p className="side-label">WORKSPACE</p>
      <nav className="nav-list" aria-label="Task filters">
        {filters.map(({ key, label, icon: Icon }) => {
          const count = key === 'Today' ? todayCount : key === 'completed' ? tasks.filter((t) => t.completed).length : null;
          return (
            <button key={key} className={`nav-item ${active === key ? 'nav-active' : ''}`} onClick={() => { setActive(key); setOpen(false); }}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{count ? <span className="nav-count">{count}</span> : null}
            </button>
          );
        })}
      </nav>
      <div className="side-divider" />
      <div className="list-heading"><p className="side-label">MY LISTS</p><button aria-label="Add list" className="icon-button tiny"><Plus size={15} /></button></div>
      <div className="list-item"><span className="list-dot dot-purple" />Personal</div>
      <div className="list-item"><span className="list-dot dot-orange" />Work</div>
      <div className="list-item"><span className="list-dot dot-blue" />Errands</div>
      <div className="sidebar-bottom">
        <div className="tip-card"><div className="tip-icon"><Sparkles size={15} /></div><strong>A little reminder</strong><p>Progress is progress, no matter how small.</p></div>
        <button className="profile-button"><span className="avatar">A</span><span className="profile-copy"><strong>Alex Morgan</strong><small>Free plan</small></span><ChevronDown size={15} className="profile-chevron" /></button>
      </div>
    </aside>
  );
}

function TaskRow({ task, onToggle, onDelete }) {
  const categoryClass = `category-${task.category.toLowerCase()}`;
  return (
    <article className={`task-row ${task.completed ? 'task-complete' : ''}`}>
      <button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => onToggle(task.id)} aria-label={task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`}>
        {task.completed && <Check size={13} strokeWidth={3} />}
      </button>
      <div className="task-main"><span className="task-title">{task.title}</span><div className="task-meta"><span className={`category-tag ${categoryClass}`}><span className="tag-dot" />{task.category}</span><span className="priority"><span className={`priority-dot priority-${task.priority.toLowerCase()}`} />{task.priority}</span></div></div>
      <div className="task-right"><span className="due-date"><Clock3 size={13} />{task.due}</span><button className="delete-task" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task.id)}><Trash2 size={15} /></button></div>
    </article>
  );
}

function TaskComposer({ onAdd }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Personal');
  const [priority, setPriority] = useState('Medium');
  const [expanded, setExpanded] = useState(false);

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd({ id: crypto.randomUUID(), title: title.trim(), category, priority, due: 'Today', completed: false });
    setTitle(''); setExpanded(false); setCategory('Personal'); setPriority('Medium');
  }

  return (
    <form className={`composer ${expanded ? 'composer-expanded' : ''}`} onSubmit={submit}>
      <Plus size={18} className="composer-plus" />
      <input aria-label="New task" value={title} onChange={(event) => setTitle(event.target.value)} onFocus={() => setExpanded(true)} placeholder="Add a task, press enter..." />
      {expanded && <div className="composer-options"><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Task list"><option>Personal</option><option>Work</option><option>Errands</option></select><select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Priority"><option>Low</option><option>Medium</option><option>High</option></select><button className="add-button" type="submit">Add task <span>↵</span></button><button type="button" className="icon-button" aria-label="Close" onClick={() => setExpanded(false)}><X size={16} /></button></div>}
    </form>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [active, setActive] = useState('Today');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { localStorage.setItem('daymark-tasks', JSON.stringify(tasks)); }, [tasks]);
  const today = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const filtered = useMemo(() => tasks.filter((task) => {
    if (active === 'completed' && !task.completed) return false;
    if (active !== 'all' && active !== 'completed' && task.due !== active) return false;
    return task.title.toLowerCase().includes(query.toLowerCase());
  }), [tasks, active, query]);
  const openTasks = filtered.filter((task) => !task.completed);
  const completedTasks = filtered.filter((task) => task.completed);
  const remaining = tasks.filter((task) => task.due === 'Today' && !task.completed).length;
  const heading = active === 'all' ? 'All tasks' : active === 'completed' ? 'Completed' : active;

  function addTask(task) { setTasks((current) => [task, ...current]); }
  function toggleTask(id) { setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task)); }
  function deleteTask(id) { setTasks((current) => current.filter((task) => task.id !== id)); }

  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} tasks={tasks} open={menuOpen} setOpen={setMenuOpen} />
      {menuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMenuOpen(true)}><ListTodo size={19} /></button><div className="breadcrumbs">My workspace <span>/</span> <strong>{heading}</strong></div><div className="topbar-actions"><button className="help-button"><CircleHelp size={16} /><span>Help & feedback</span></button><span className="topbar-divider" /><span className="avatar small-avatar">A</span></div></header>
        <div className="content-wrap">
          <section className="page-heading"><div><div className="date-line"><CalendarDays size={14} />{today}</div><h1>{heading}<span className="heading-spark">✳</span></h1><p className="subtitle">A clear mind starts with a clear plan.</p></div><div className="heading-actions"><label className="search-box"><Search size={16} /><input aria-label="Search tasks" placeholder="Search tasks..." value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>⌘ K</kbd></label><button className="view-button" aria-label="List view"><ListTodo size={17} /></button></div></section>
          <section className="focus-card"><div className="focus-icon"><Sun size={19} /></div><div className="focus-copy"><span className="eyebrow">YOUR DAILY FOCUS</span><strong>{remaining > 0 ? `You have ${remaining} ${remaining === 1 ? 'thing' : 'things'} left on your list.` : 'You’ve cleared your list. Nice work.'}</strong><span>Small steps add up. Keep your momentum going.</span></div><div className="focus-progress"><div className="progress-ring"><svg viewBox="0 0 48 48"><circle className="progress-track" cx="24" cy="24" r="19" /><circle className="progress-value" cx="24" cy="24" r="19" style={{ strokeDashoffset: 119 - 119 * (tasks.filter((t) => t.completed).length / Math.max(tasks.length, 1)) }} /></svg><span>{Math.round(tasks.filter((t) => t.completed).length / Math.max(tasks.length, 1) * 100)}%</span></div></div></section>
          <section className="task-section"><div className="section-head"><div><h2>Today <span className="task-count">{tasks.filter((t) => t.due === 'Today').length}</span></h2><p>Here’s what you’ve got on your plate.</p></div><button className="sort-button">Sort by <strong>My order</strong><ChevronDown size={14} /></button></div>
            <TaskComposer onAdd={addTask} />
            {openTasks.length > 0 ? <div className="task-list">{openTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />)}</div> : <div className="empty-state"><span className="empty-icon"><Sparkles size={20} /></span><strong>Nothing on your list</strong><p>Enjoy the breathing room, or add a task above.</p></div>}
            {completedTasks.length > 0 && <div className="completed-group"><div className="completed-heading"><CheckCheck size={15} /><span>Completed</span><span className="completed-count">{completedTasks.length}</span></div><div className="task-list">{completedTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />)}</div></div>}
          </section>
          <footer className="page-footer"><span><span className="footer-dot" />All changes saved</span><span>Made for a more mindful day <span className="footer-sun">✳</span></span></footer>
        </div>
      </main>
    </div>
  );
}

