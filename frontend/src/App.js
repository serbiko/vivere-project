import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Importando os componentes
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Cadastro from './pages/Cadastro';
import Eventos from './pages/Eventos';
import Estoque from './pages/Estoque';

function App() {
  return (
    <div className="app-container">
      {/* Menu Lateral Fixo */}
      <Sidebar />

      {/* Área Principal de Conteúdo */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/eventos" element={<Eventos />} />
          <Route path="/estoque" element={<Estoque />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;