import React, { useState, useEffect, useRef } from 'react';
import { Timer, Pause, Play, RotateCcw } from 'lucide-react';
import api from '../services/api';
import styles from './TaskTimer.module.css';

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${s.toString().padStart(2, '0')}s`;
  return `${s}s`;
}

export default function TaskTimer({ taskId, initialTime = 0, status, onTimeUpdate }) {
  const [elapsed, setElapsed] = useState(initialTime);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const saveRef = useRef(null);

  // Sincroniza quando initialTime muda externamente
  useEffect(() => {
    setElapsed(initialTime);
  }, [initialTime]);

  // Auto-inicia se status for in_progress
  useEffect(() => {
    if (status === 'in_progress') {
      setRunning(true);
    } else {
      setRunning(false);
    }
  }, [status]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  // Salva a cada 15 segundos enquanto rodando
  useEffect(() => {
    if (running) {
      saveRef.current = setInterval(async () => {
        try {
          await api.patch(`/tasks/${taskId}/time`, { timeSpent: elapsed });
          onTimeUpdate?.(elapsed);
        } catch {}
      }, 15000);
    } else {
      clearInterval(saveRef.current);
    }
    return () => clearInterval(saveRef.current);
  }, [running, elapsed, taskId]);

  const handleToggle = async () => {
    const next = !running;
    setRunning(next);
    if (!next) {
      // Salva imediatamente ao pausar
      try {
        await api.patch(`/tasks/${taskId}/time`, { timeSpent: elapsed });
        onTimeUpdate?.(elapsed);
      } catch {}
    }
  };

  const handleReset = async () => {
    setRunning(false);
    setElapsed(0);
    try {
      await api.patch(`/tasks/${taskId}/time`, { timeSpent: 0 });
      onTimeUpdate?.(0);
    } catch {}
  };

  return (
    <div className={`${styles.timer} ${running ? styles.active : ''}`}>
      <Timer size={13} />
      <span className={styles.time}>{formatTime(elapsed)}</span>
      {status !== 'completed' && (
        <>
          <button
            className={styles.btn}
            onClick={handleToggle}
            title={running ? 'Pausar timer' : 'Iniciar timer'}
          >
            {running ? <Pause size={11} /> : <Play size={11} />}
          </button>
          {elapsed > 0 && (
            <button className={`${styles.btn} ${styles.reset}`} onClick={handleReset} title="Zerar timer">
              <RotateCcw size={11} />
            </button>
          )}
        </>
      )}
    </div>
  );
}
