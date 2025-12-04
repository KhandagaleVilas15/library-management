import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome,
  FiBook,
  FiUser,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiBell,
  FiSearch,
  FiFileText,
  FiUsers,
  FiBarChart,
  FiPackage,
  FiDollarSign
} from 'react-icons/fi';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: '/', icon: FiHome, label: 'Dashboard', roles: ['admin', 'librarian', 'member'] },
    { path: '/books', icon: FiBook, label: 'Books', roles: ['admin', 'librarian', 'member', 'guest'] },
    { path: '/my-loans', icon: FiFileText, label: 'My Loans', roles: ['member'] },
    { path: '/my-reservations', icon: FiBook, label: 'Reservations', roles: ['member'] },
    { path: '/fines', icon: FiDollarSign, label: 'Fines', roles: ['member'] },
    { path: '/issue-return', icon: FiPackage, label: 'Issue/Return', roles: ['admin', 'librarian'] },
    { path: '/inventory', icon: FiPackage, label: 'Inventory', roles: ['admin', 'librarian'] },
    { path: '/members', icon: FiUsers, label: 'Members', roles: ['admin', 'librarian'] },
    { path: '/reports', icon: FiBarChart, label: 'Reports', roles: ['admin', 'librarian'] },
    { path: '/settings', icon: FiSettings, label: 'Settings', roles: ['admin', 'librarian', 'member'] },
    { path: '/help', icon: FiSearch, label: 'Help', roles: ['admin', 'librarian', 'member'] }
  ].filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-content">
          <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FiX /> : <FiMenu />}
          </button>
          <Link to="/" className="navbar-brand">
            Library Management
          </Link>
          <div className="navbar-actions">
            <button className="notification-btn" onClick={() => setNotificationsOpen(!notificationsOpen)}>
              <FiBell />
              <span className="badge">3</span>
            </button>
            <div className="user-menu">
              <span className="user-name">{user?.name}</span>
              <div className="user-dropdown">
                <Link to="/my-profile">Profile</Link>
                <button onClick={handleLogout}>Logout</button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="layout-body">
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="main-content">
          {children}
        </main>
      </div>

      {notificationsOpen && (
        <div className="notifications-panel">
          <div className="notifications-header">
            <h3>Notifications</h3>
            <button onClick={() => setNotificationsOpen(false)}>×</button>
          </div>
          <div className="notifications-list">
            <p>No new notifications</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;

