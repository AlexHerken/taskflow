import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Camera, Save, ArrowLeft, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Use imagens JPEG, PNG ou WebP');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagem muito grande (máx 5MB)');
      return;
    }
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fd = new FormData();
      if (form.name !== user.name) fd.append('name', form.name);
      if (form.email !== user.email) fd.append('email', form.email);
      if (form.newPassword) {
        fd.append('password', form.newPassword);
        fd.append('currentPassword', form.currentPassword);
      }
      if (avatar) fd.append('avatar', avatar);

      if ([...fd.entries()].length === 0) {
        toast('Nenhuma alteração detectada');
        setLoading(false);
        return;
      }

      const { data } = await api.put('/users/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateUser(data.user);
      toast.success('Perfil atualizado com sucesso!');
      setForm(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
      setAvatar(null);
      setPreview(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erro ao atualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  const currentAvatar = preview || (user?.avatar ? `/uploads/${user.avatar}` : null);

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <button className={styles.backBtn} onClick={() => navigate('/')}>
            <ArrowLeft size={16} />
            Voltar
          </button>

          <h1 className={styles.title}>Editar Perfil</h1>

          <form onSubmit={handleSubmit} className={styles.card}>
            {/* Avatar */}
            <div className={styles.avatarSection}>
              <div className={styles.avatarWrap} onClick={() => fileRef.current.click()}>
                {currentAvatar ? (
                  <img src={currentAvatar} alt="Avatar" className={styles.avatarImg} />
                ) : (
                  <div className={styles.avatarFallback}>
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className={styles.avatarOverlay}>
                  <Camera size={20} />
                </div>
              </div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} hidden />
              <div>
                <p className={styles.avatarName}>{user?.name}</p>
                <p className={styles.avatarEmail}>{user?.email}</p>
                <button type="button" className={styles.avatarChangeBtn} onClick={() => fileRef.current.click()}>
                  Trocar foto
                </button>
              </div>
            </div>

            <div className={styles.divider} />

            <div className={styles.fields}>
              <h2 className={styles.sectionTitle}>Informações pessoais</h2>

              <div className={styles.field}>
                <label><User size={14} /> Nome</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div className={styles.field}>
                <label><Mail size={14} /> E-mail</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <h2 className={`${styles.sectionTitle} ${styles.mt}`}>Trocar senha</h2>
              <p className={styles.sectionHint}>Deixe em branco para manter a senha atual</p>

              <div className={styles.field}>
                <label><Lock size={14} /> Senha atual</label>
                <div className={styles.passWrap}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.currentPassword}
                    onChange={e => setForm({ ...form, currentPassword: e.target.value })}
                    placeholder="Sua senha atual"
                  />
                  <button type="button" className={styles.eyeBtn} onClick={() => setShowPass(!showPass)}>
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className={styles.field}>
                <label><Lock size={14} /> Nova senha</label>
                <div className={styles.passWrap}>
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={form.newPassword}
                    onChange={e => setForm({ ...form, newPassword: e.target.value })}
                    placeholder="Mínimo 6 caracteres"
                    minLength={form.newPassword ? 6 : 0}
                  />
                  <button type="button" className={styles.eyeBtn} onClick={() => setShowNewPass(!showNewPass)}>
                    {showNewPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>

            <div className={styles.formFooter}>
              <button type="button" className={styles.cancelBtn} onClick={() => navigate('/')}>Cancelar</button>
              <button type="submit" className={styles.saveBtn} disabled={loading}>
                {loading ? <span className={styles.spinner} /> : <Save size={16} />}
                {loading ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
