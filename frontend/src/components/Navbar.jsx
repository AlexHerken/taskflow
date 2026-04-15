import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Zap, LayoutDashboard, User, LogOut, ChevronDown, PieChart } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const avatarUrl = user?.avatar
    ? `/uploads/${user.avatar}`
    : null;

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          <Zap size={22} strokeWidth={2.5} />
          <span>TaskFlow</span>
        </Link>

        <nav className={styles.nav}>
          <Link to="/" className={`${styles.navLink} ${location.pathname === '/' ? styles.active : ''}`}>
            <LayoutDashboard size={16} />
            Tarefas
          </Link>
          <Link to="/analytics" className={`${styles.navLink} ${location.pathname === '/analytics' ? styles.active : ''}`}>
            <PieChart size={16} />
            Analytics
          </Link>
        </nav>

        <div className={styles.userMenu}>
          <button className={styles.userBtn} onClick={() => setMenuOpen(!menuOpen)}>
            {avatarUrl ? (
              <img src={avatarUrl} alt={user?.name} className={styles.avatar} />
            ) : (
              <div className={styles.avatarFallback}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <span className={styles.userName}>{user?.name?.split(' ')[0]}</span>
            <ChevronDown size={14} className={menuOpen ? styles.chevronOpen : ''} />
          </button>

          {menuOpen && (
            <div className={styles.dropdown}>
              <div className={styles.dropdownHeader}>
                <p className={styles.dropdownName}>{user?.name}</p>
                <p className={styles.dropdownEmail}>{user?.email}</p>
              </div>
              <Link to="/profile" className={styles.dropdownItem} onClick={() => setMenuOpen(false)}>
                <User size={15} />
                Editar perfil
              </Link>
              <button className={`${styles.dropdownItem} ${styles.danger}`} onClick={handleLogout}>
                <LogOut size={15} />
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
