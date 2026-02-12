import React, { useState } from 'react';
import { User, Lock, ArrowRight, Loader } from 'lucide-react';
import VimLogo from '../components/VimLogo';

export default function Login({ onLogin }) {
  const [clicked, setClicked] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  const handleClick = () => {
    if (!clicked) {
      setClicked(true);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErro('');

    if (!usuario.trim() || !senha.trim()) {
      setErro('Preencha todos os campos');
      return;
    }

    setLoading(true);
    
    // Simula verificação (login falso - apenas verifica se campos estão preenchidos)
    setTimeout(() => {
      setLoading(false);
      onLogin({ usuario });
    }, 1500);
  };

  return (
    <div className="login-container" onClick={handleClick}>
      {/* Fundo com partículas */}
      <div className="login-background">
        <div className="particles">
          {[...Array(20)].map((_, i) => (
            <div key={i} className={`particle particle-${i + 1}`} />
          ))}
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className={`login-content ${clicked ? 'expanded' : ''}`}>
        {/* Logo */}
        <div className={`logo-section ${clicked ? 'moved' : ''}`}>
          <VimLogo size={clicked ? 250 : 350} />
          
          {!clicked && (
            <div className="click-hint">
              <span>Clique para entrar</span>
              <ArrowRight size={20} className="hint-arrow" />
            </div>
          )}
        </div>

        {/* Formulário de Login */}
        <div className={`login-form-section ${clicked ? 'visible' : ''}`}>
          <div className="login-form-container">
            <h2>Bem-vindo</h2>
            <p className="login-subtitle">Acesse sua conta para continuar</p>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <User size={20} className="input-icon" />
                <input
                  type="text"
                  placeholder="Usuário"
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="input-group">
                <Lock size={20} className="input-icon" />
                <input
                  type="password"
                  placeholder="Senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  disabled={loading}
                />
              </div>

              {erro && <div className="login-error">{erro}</div>}

              <button type="submit" className="login-button" disabled={loading}>
                {loading ? (
                  <>
                    <Loader size={20} className="spin" />
                    Entrando...
                  </>
                ) : (
                  <>
                    Entrar
                    <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>

            <div className="login-footer">
              <p>Sistema de Gestão Operacional</p>
              <p className="version">Vivere Entretenimentos © 2025</p>
            </div>
          </div>
        </div>
      </div>

      {/* Linha decorativa */}
      <div className={`decorative-line ${clicked ? 'visible' : ''}`} />
    </div>
  );
}
