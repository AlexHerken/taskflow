import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarRange,
  Filter,
  RotateCcw,
  ListChecks,
  CheckCircle2,
  Clock3,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';
import Navbar from '../components/Navbar';
import styles from './TaskStatusDashboardPage.module.css';

const STATUS_OPTIONS = [
  { key: 'all', label: 'Todos os status' },
  { key: 'pending', label: 'Pendente' },
  { key: 'in_progress', label: 'Em andamento' },
  { key: 'paused', label: 'Pausada' },
  { key: 'completed', label: 'Concluida' },
];

const STATUS_META = {
  pending: { label: 'Pendente', color: '#38bdf8' },
  in_progress: { label: 'Em andamento', color: '#6c63ff' },
  paused: { label: 'Pausada', color: '#ffb800' },
  completed: { label: 'Concluida', color: '#00d4aa' },
};

function toDateInputValue(date) {
  return format(date, 'yyyy-MM-dd');
}

function normalizeDateStart(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function normalizeDateEnd(value) {
  const date = new Date(`${value}T23:59:59`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getTaskDate(task) {
  return task.created_at || task.createdAt || null;
}

export default function TaskStatusDashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState(toDateInputValue(new Date(new Date().setDate(new Date().getDate() - 30))));
  const [endDate, setEndDate] = useState(toDateInputValue(new Date()));

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const params = { limit: 500 };
        if (statusFilter !== 'all') params.status = statusFilter;

        const { data } = await api.get('/tasks', { params });
        setTasks(data.tasks || []);
      } catch {
        toast.error('Nao foi possivel carregar os dados do dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [statusFilter]);

  const filteredTasks = useMemo(() => {
    const from = startDate ? normalizeDateStart(startDate) : null;
    const to = endDate ? normalizeDateEnd(endDate) : null;

    if (from && to && from > to) return [];

    return tasks.filter((task) => {
      const rawDate = getTaskDate(task);
      if (!rawDate) return false;

      const taskDate = new Date(rawDate);
      if (Number.isNaN(taskDate.getTime())) return false;
      if (from && taskDate < from) return false;
      if (to && taskDate > to) return false;
      return true;
    });
  }, [tasks, startDate, endDate]);

  const pieData = useMemo(() => {
    return Object.keys(STATUS_META).map((statusKey) => {
      const value = filteredTasks.filter((task) => task.status === statusKey).length;
      return {
        status: statusKey,
        name: STATUS_META[statusKey].label,
        value,
      };
    });
  }, [filteredTasks]);

  const timelineData = useMemo(() => {
    const grouped = {};

    filteredTasks.forEach((task) => {
      const rawDate = getTaskDate(task);
      if (!rawDate) return;

      const parsed = new Date(rawDate);
      if (Number.isNaN(parsed.getTime())) return;

      const key = format(parsed, 'yyyy-MM-dd');

      if (!grouped[key]) {
        grouped[key] = {
          date: key,
          pending: 0,
          in_progress: 0,
          paused: 0,
          completed: 0,
        };
      }

      if (grouped[key][task.status] !== undefined) {
        grouped[key][task.status] += 1;
      }
    });

    return Object.values(grouped)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item) => ({
        ...item,
        shortDate: format(parseISO(item.date), 'dd/MM'),
      }));
  }, [filteredTasks]);

  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((task) => task.status === 'completed').length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const invalidDateRange = startDate && endDate && normalizeDateStart(startDate) > normalizeDateEnd(endDate);

  return (
    <div className={styles.page}>
      <Navbar />

      <main className={styles.main}>
        <div className={styles.container}>
          <header className={styles.header}>
            <div>
              <h1 className={styles.title}>Dashboard de Status</h1>
              <p className={styles.subtitle}>Analise a distribuicao e evolucao das tarefas por periodo e status.</p>
            </div>
            <div className={styles.headerIcon}>
              <BarChart3 size={22} />
            </div>
          </header>

          <section className={styles.filtersSection}>
            <div className={styles.filterBlock}>
              <label htmlFor="statusFilter">
                <Filter size={14} />
                Status
              </label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.key} value={option.key}>{option.label}</option>
                ))}
              </select>
            </div>

            <div className={styles.filterBlock}>
              <label htmlFor="startDate">
                <CalendarRange size={14} />
                Data inicial
              </label>
              <input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>

            <div className={styles.filterBlock}>
              <label htmlFor="endDate">
                <CalendarRange size={14} />
                Data final
              </label>
              <input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>

            <button
              className={styles.resetBtn}
              onClick={() => {
                setStatusFilter('all');
                setStartDate(toDateInputValue(new Date(new Date().setDate(new Date().getDate() - 30))));
                setEndDate(toDateInputValue(new Date()));
              }}
            >
              <RotateCcw size={14} />
              Limpar filtros
            </button>
          </section>

          {invalidDateRange && (
            <p className={styles.errorText}>A data inicial deve ser menor ou igual a data final.</p>
          )}

          <section className={styles.kpiGrid}>
            <article className={styles.kpiCard}>
              <p className={styles.kpiLabel}>Total no periodo</p>
              <strong className={styles.kpiValue}>{totalTasks}</strong>
              <span className={styles.kpiHint}><ListChecks size={14} /> tarefas filtradas</span>
            </article>

            <article className={styles.kpiCard}>
              <p className={styles.kpiLabel}>Taxa de conclusao</p>
              <strong className={styles.kpiValue}>{completionRate}%</strong>
              <span className={styles.kpiHint}><CheckCircle2 size={14} /> tarefas concluidas</span>
            </article>

            <article className={styles.kpiCard}>
              <p className={styles.kpiLabel}>Em aberto</p>
              <strong className={styles.kpiValue}>{totalTasks - completedTasks}</strong>
              <span className={styles.kpiHint}><Clock3 size={14} /> pendentes de conclusao</span>
            </article>
          </section>

          <section className={styles.chartsGrid}>
            <article className={styles.chartCard}>
              <h2>Status das tarefas</h2>
              <div className={styles.chartWrap}>
                {loading ? (
                  <p className={styles.emptyText}>Carregando dados...</p>
                ) : totalTasks === 0 ? (
                  <p className={styles.emptyText}>Nenhuma tarefa no filtro selecionado.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={72}
                        outerRadius={108}
                        paddingAngle={2}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.status} fill={STATUS_META[entry.status].color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [`${value} tarefa(s)`, 'Quantidade']}
                        contentStyle={{
                          background: '#1a1a2e',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: 10,
                          color: '#f0f0ff',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>

            <article className={styles.chartCard}>
              <h2>Evolucao diaria por status</h2>
              <div className={styles.chartWrap}>
                {loading ? (
                  <p className={styles.emptyText}>Carregando dados...</p>
                ) : timelineData.length === 0 ? (
                  <p className={styles.emptyText}>Sem dados de datas para montar o historico.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={timelineData}>
                      <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                      <XAxis dataKey="shortDate" stroke="#9090b0" />
                      <YAxis allowDecimals={false} stroke="#9090b0" />
                      <Tooltip
                        contentStyle={{
                          background: '#1a1a2e',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: 10,
                          color: '#f0f0ff',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="pending" name="Pendente" stackId="status" fill={STATUS_META.pending.color} />
                      <Bar dataKey="in_progress" name="Em andamento" stackId="status" fill={STATUS_META.in_progress.color} />
                      <Bar dataKey="paused" name="Pausada" stackId="status" fill={STATUS_META.paused.color} />
                      <Bar dataKey="completed" name="Concluida" stackId="status" fill={STATUS_META.completed.color} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  );
}
