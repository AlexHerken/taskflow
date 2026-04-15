import React, { useState } from 'react';
import { Pencil, Trash2, MoreVertical, Calendar, Flag } from 'lucide-react';
import TaskTimer from './TaskTimer';
import styles from './TaskCard.module.css';

const STATUS_CONFIG = {
  pending:     { label: 'Pendente',    color: 'info',    next: 'in_progress' },
  in_progress: { label: 'Em andamento', color: 'accent',  next: 'paused' },
  paused:      { label: 'Pausada',     color: 'warning',  next: 'in_progress' },
  completed:   { label: 'Concluída',   color: 'success',  next: null },
};

const PRIORITY_CONFIG = {
  low:    { label: 'Baixa',  color: 'success' },
  medium: { label: 'Média',  color: 'warning' },
  high:   { label: 'Alta',   color: 'danger' },
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange, onTimeUpdate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const statusCfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
  const priorityCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  const handleStatusCycle = () => {
    const statuses = ['pending', 'in_progress', 'paused', 'completed'];
    const curr = statuses.indexOf(task.status);
    const next = statuses[(curr + 1) % statuses.length];
    onStatusChange(task.id, next);
  };

  const dueDate = task.due_date
    ? new Date(task.due_date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
    : null;

  return (
    <div className={`${styles.card} ${styles[`status_${task.status}`]}`}>
      <div className={styles.topRow}>
        <button
          className={`${styles.statusBadge} ${styles[`badge_${statusCfg.color}`]}`}
          onClick={handleStatusCycle}
          title="Clique para mudar status"
        >
          {statusCfg.label}
        </button>

        <div className={styles.actions}>
          <button className={styles.iconBtn} onClick={() => { setMenuOpen(false); onEdit(task); }} title="Editar">
            <Pencil size={14} />
          </button>
          <button className={`${styles.iconBtn} ${styles.danger}`} onClick={() => onDelete(task.id)} title="Excluir">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <h3 className={`${styles.title} ${task.status === 'completed' ? styles.done : ''}`}>
        {task.title}
      </h3>

      {task.description && (
        <p className={styles.description}>{task.description}</p>
      )}

      <div className={styles.footer}>
        <TaskTimer
          taskId={task.id}
          initialTime={task.time_spent || 0}
          status={task.status}
          onTimeUpdate={(t) => onTimeUpdate(task.id, t)}
        />

        <div className={styles.meta}>
          <span className={`${styles.priority} ${styles[`priority_${priorityCfg.color}`]}`}>
            <Flag size={11} />
            {priorityCfg.label}
          </span>
          {dueDate && (
            <span className={styles.due}>
              <Calendar size={11} />
              {dueDate}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
