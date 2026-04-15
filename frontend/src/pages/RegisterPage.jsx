import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { UserPlus, Mail, Lock, User, Zap } from 'lucide-react';
import styles from './Auth.module.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalizedName = form.name.trim();
    const normalizedEmail = form.email.trim().toLowerCase();
    if (!normalizedName || normalizedName.length < 2) {
      toast.error('Nome deve ter entre 2 e 100 caracteres');
      return;
    }
    if (!normalizedEmail) {
      toast.error('Informe um e-mail válido');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Senha deve ter pelo menos 6 caracteres');
      return;
    }
    setLoading(true);
    try {
      await register(normalizedName, normalizedEmail, form.password);
      toast.success('Conta criada! Bem-vindo ao TaskFlow!');
      navigate('/');
    } catch (err) {
      const validationError = err.response?.data?.errors?.[0]?.msg;
      toast.error(validationError || err.response?.data?.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.glow} />
      <div className={styles.card}>
        <div className={styles.logo}>
          <Zap size={28} color="var(--accent)" strokeWidth={2.5} />
          <span>TaskFlow</span>
        </div>
        <h1 className={styles.title}>Criar conta</h1>
        <p className={styles.subtitle}>Comece a organizar suas tarefas</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Nome</label>
            <div className={styles.inputWrap}>
              <User size={16} className={styles.inputIcon} />
              <input
                type="text"
                placeholder="Seu nome completo"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
                autoFocus
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>E-mail</label>
            <div className={styles.inputWrap}>
              <Mail size={16} className={styles.inputIcon} />
              <input
                type="email"
                placeholder="voce@email.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Senha</label>
            <div className={styles.inputWrap}>
              <Lock size={16} className={styles.inputIcon} />
              <input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button className={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? <span className={styles.spinner} /> : <UserPlus size={18} />}
            {loading ? 'Criando...' : 'Criar conta'}
          </button>
        </form>

        <p className={styles.footer}>
          Já tem conta?{' '}
          <Link to="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
