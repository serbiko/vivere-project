import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FilePlus, Calendar, Package } from 'lucide-react';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">V</div>
          <div className="logo-text">
            <span className="logo-vivere">Vivere</span>
            <span className="logo-entret">Entretenimentos</span>
          </div>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink 
          to="/" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard />
          Dashboard
        </NavLink>
        
        <NavLink 
          to="/cadastro" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <FilePlus />
          Cadastro
        </NavLink>
        
        <NavLink 
          to="/eventos" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Calendar />
          Eventos
        </NavLink>
        
        <NavLink 
          to="/estoque" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Package />
          Estoque
        </NavLink>
      </nav>
    </aside>
  );
}
