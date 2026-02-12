import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CalendarPlus, 
  Calendar, 
  Package,
  Menu,
  X,
  LogOut,
  User
} from 'lucide-react';

// Importar páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Cadastro from './pages/Cadastro';
import Eventos from './pages/Eventos';
import Estoque from './pages/Estoque';

// Importar logo
import logo from './assets/logo.png';

// Importar CSS do login
import './styles/login.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'cadastro', label: 'Nova O.S', icon: CalendarPlus },
    { id: 'eventos', label: 'Eventos', icon: Calendar },
    { id: 'estoque', label: 'Estoque', icon: Package },
  ];

  const handleLogin = (userData) => {
    setUsuario(userData);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setUsuario(null);
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'cadastro':
        return <Cadastro />;
      case 'eventos':
        return <Eventos />;
      case 'estoque':
        return <Estoque />;
      default:
        return <Dashboard />;
    }
  };

  const handleNavClick = (pageId) => {
    setCurrentPage(pageId);
    setSidebarOpen(false);
  };

  // Se não estiver logado, mostra a tela de login
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <img src={logo} alt="Vivere Entretenimentos" className="sidebar-logo" />
          <button 
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User info e logout */}
        <div className="sidebar-user">
          <div className="user-info">
            <div className="user-avatar">
              <User size={20} />
            </div>
            <span className="user-name">{usuario?.usuario || 'Usuário'}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Sair">
            <LogOut size={18} />
          </button>
        </div>

        <div className="sidebar-footer">
          <p>© 2025 Vivere Entretenimentos</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Mobile Header */}
        <header className="mobile-header">
          <button 
            className="menu-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <img src={logo} alt="Vivere" className="mobile-logo" />
          <button className="mobile-logout" onClick={handleLogout}>
            <LogOut size={20} />
          </button>
        </header>

        {/* Page Content */}
        <div className="page-content">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;
