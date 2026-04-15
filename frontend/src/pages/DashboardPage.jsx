import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, Search, Filter, ListTodo, CheckCircle2, PauseCircle, Clock3, RefreshCw } from 'lucide-react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import styles from './DashboardPage.module.css';

const FILTERS = [
  { key: '',            label: 'Todas',        icon: ListTodo },
  { key: 'pending',     label: 'Pendentes',    icon: Clock3 },
  { key: 'in_progress', label: 'Em andamento', icon: RefreshCw },
  { key: 'paused',      label: 'Pausadas',     icon: PauseCircle },
  { key: 'completed',   label: 'Concluídas',   icon: CheckCircle2 },
];

export default function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchTasks = useCallback(async () => {
    try {
      const params = {};
      if (filter) params.status = filter;
      if (search) params.search = search;
      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks);
    } catch {
      toast.error('Erro ao carregar tarefas');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(fetchTasks, 300);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleSave = async (formData) => {
    try {
      if (editTask) {
        const { data } = await api.put(`/tasks/${editTask.id}`, formData);
        setTasks(prev => prev.map(t => t.id === editTask.id ? data.task : t));
        toast.success('Tarefa atualizada!');
      } else {
        const { data } = await api.post('/tasks', formData);
        setTasks(prev => [data.task, ...prev]);
        toast.success('Tarefa criada!');
      }
      setEditTask(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao salvar tarefa');
      throw err;
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      toast.success('Tarefa excluída');
      setDeleteConfirm(null);
    } catch {
      toast.error('Erro ao excluir tarefa');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.put(`/tasks/${id}`, { status });
      setTasks(prev => prev.map(t => t.id === id ? data.task : t));
    } catch {
      toast.error('Erro ao atualizar status');
    }
  };

  const handleTimeUpdate = (id, time) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, time_spent: time } : t));
  };

  const counts = {
    '': tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    paused: tasks.filter(t => t.status === 'paused').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.container}>

          {/* Header */}
          <div className={styles.pageHeader}>
            <div>
              <h1 className={styles.pageTitle}>Minhas Tarefas</h1>
              <p className={styles.pageSubtitle}>{tasks.length} tarefa{tasks.length !== 1 ? 's' : ''} encontrada{tasks.length !== 1 ? 's' : ''}</p>
            </div>
            <button className={styles.addBtn} onClick={() => { setEditTask(null); setModalOpen(true); }}>
              <Plus size={18} />
              Nova tarefa
            </button>
          </div>

          {/* Controls */}
          <div className={styles.controls}>
            <div className={styles.searchWrap}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Buscar tarefas..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <div className={styles.filters}>
              {FILTERS.map(f => {
                const Icon = f.icon;
                return (
                  <button
                    key={f.key}
                    className={`${styles.filterBtn} ${filter === f.key ? styles.filterActive : ''}`}
                    onClick={() => setFilter(f.key)}
                  >
                    <Icon size={14} />
                    {f.label}
                    <span className={styles.filterCount}>{counts[f.key] ?? 0}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Task list */}
          {loading ? (
            <div className={styles.loading}>
              <div className={styles.loadingSpinner} />
              <span>Carregando tarefas...</span>
            </div>
          ) : tasks.length === 0 ? (
            <div className={styles.empty}>
              <ListTodo size={48} color="var(--text-muted)" />
              <p>Nenhuma tarefa encontrada</p>
              <span>
                {search || filter
                  ? 'Tente mudar os filtros'
                  : 'Clique em "Nova tarefa" para começar'}
              </span>
            </div>
          ) : (
            <div className={styles.grid}>
              {tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={(id) => setDeleteConfirm(id)}
                  onStatusChange={handleStatusChange}
                  onTimeUpdate={handleTimeUpdate}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal criar/editar */}
      {modalOpen && (
        <TaskModal
          task={editTask}
          onClose={() => { setModalOpen(false); setEditTask(null); }}
          onSave={handleSave}
        />
      )}

      {/* Confirm delete */}
      {deleteConfirm && (
        <div className={styles.confirmOverlay} onClick={() => setDeleteConfirm(null)}>
          <div className={styles.confirmModal} onClick={e => e.stopPropagation()}>
            <h3>Excluir tarefa?</h3>
            <p>Esta ação não pode ser desfeita.</p>
            <div className={styles.confirmBtns}>
              <button onClick={() => setDeleteConfirm(null)}>Cancelar</button>
              <button className={styles.deleteBtn} onClick={() => handleDelete(deleteConfirm)}>
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
