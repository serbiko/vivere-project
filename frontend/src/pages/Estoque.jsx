import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  Minus, 
  RefreshCw, 
  Loader, 
  AlertCircle,
  Search,
  Edit2,
  Trash2,
  X,
  Save,
  CheckCircle
} from 'lucide-react';
import { materiaisAPI } from '../services/api';

export default function Estoque() {
  const [materiais, setMateriais] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'ajustar'
  const [materialSelecionado, setMaterialSelecionado] = useState(null);
  const [formMaterial, setFormMaterial] = useState({ nome: '', descricao: '', unidade: '', quantidade: 0 });
  const [ajusteQuantidade, setAjusteQuantidade] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState({ show: false, type: '', message: '' });

  useEffect(() => {
    carregarEstoque();
  }, []);

  const carregarEstoque = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await materiaisAPI.getEstoque();
      setMateriais(data);
    } catch (err) {
      setError('Erro ao carregar estoque');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (type, message) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type: '', message: '' }), 3000);
  };

  const abrirModalAdicionar = () => {
    setModalMode('add');
    setFormMaterial({ nome: '', descricao: '', unidade: 'unidade', quantidade: 0 });
    setShowModal(true);
  };

  const abrirModalEditar = (material) => {
    setModalMode('edit');
    setMaterialSelecionado(material);
    setFormMaterial({
      nome: material.nome,
      descricao: material.descricao || '',
      unidade: material.unidade,
      quantidade: material.quantidade
    });
    setShowModal(true);
  };

  const abrirModalAjustar = (material) => {
    setModalMode('ajustar');
    setMaterialSelecionado(material);
    setAjusteQuantidade(0);
    setShowModal(true);
  };

  const fecharModal = () => {
    setShowModal(false);
    setMaterialSelecionado(null);
    setFormMaterial({ nome: '', descricao: '', unidade: '', quantidade: 0 });
    setAjusteQuantidade(0);
  };

  const handleSalvar = async () => {
    setSalvando(true);
    try {
      if (modalMode === 'add') {
        await materiaisAPI.create(formMaterial);
        showToast('success', 'Material adicionado com sucesso!');
      } else if (modalMode === 'edit') {
        await materiaisAPI.update(materialSelecionado.id, formMaterial);
        showToast('success', 'Material atualizado com sucesso!');
      } else if (modalMode === 'ajustar') {
        await materiaisAPI.ajustarEstoque(materialSelecionado.id, ajusteQuantidade);
        showToast('success', `Estoque ajustado: ${ajusteQuantidade > 0 ? '+' : ''}${ajusteQuantidade}`);
      }
      fecharModal();
      carregarEstoque();
    } catch (err) {
      showToast('error', err.message || 'Erro ao salvar');
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este material?')) return;
    
    try {
      await materiaisAPI.delete(id);
      showToast('success', 'Material excluído');
      carregarEstoque();
    } catch (err) {
      showToast('error', err.message || 'Erro ao excluir');
    }
  };

  const materiaisFiltrados = materiais.filter(m => 
    m.nome.toLowerCase().includes(filtro.toLowerCase()) ||
    m.descricao?.toLowerCase().includes(filtro.toLowerCase())
  );

  // Separar por disponibilidade
  const materiaisDisponiveis = materiaisFiltrados.filter(m => m.disponivel_hoje > 0);
  const materiaisEmUso = materiaisFiltrados.filter(m => m.em_uso_hoje > 0);

  if (isLoading) {
    return (
      <div className="loading-container">
        <Loader size={48} className="spin" />
        <p>Carregando estoque...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <AlertCircle size={48} />
        <p>{error}</p>
        <button className="btn btn-primary" onClick={carregarEstoque}>
          <RefreshCw size={18} /> Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-content">
          <div>
            <h1 className="page-title">Estoque de Materiais</h1>
            <p className="page-subtitle">{materiais.length} materiais cadastrados</p>
          </div>
          <div className="page-actions">
            <button className="btn btn-secondary" onClick={carregarEstoque}>
              <RefreshCw size={18} /> Atualizar
            </button>
            <button className="btn btn-primary" onClick={abrirModalAdicionar}>
              <Plus size={18} /> Novo Material
            </button>
          </div>
        </div>
      </div>

      {/* Barra de busca */}
      <div className="search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar material..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
      </div>

      {/* Resumo do estoque */}
      <div className="estoque-resumo">
        <div className="resumo-card disponivel">
          <Package size={24} />
          <div>
            <span className="resumo-valor">{materiaisDisponiveis.length}</span>
            <span className="resumo-label">Itens Disponíveis</span>
          </div>
        </div>
        <div className="resumo-card em-uso">
          <Package size={24} />
          <div>
            <span className="resumo-valor">{materiaisEmUso.length}</span>
            <span className="resumo-label">Em Uso Hoje</span>
          </div>
        </div>
      </div>

      {/* Tabela de materiais */}
      <div className="card">
        <table className="estoque-table">
          <thead>
            <tr>
              <th>Material</th>
              <th>Unidade</th>
              <th>Total</th>
              <th>Em Uso Hoje</th>
              <th>Disponível</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {materiaisFiltrados.map(material => (
              <tr key={material.id} className={material.disponivel_hoje <= 0 ? 'row-alerta' : ''}>
                <td>
                  <div className="material-info">
                    <strong>{material.nome}</strong>
                    {material.descricao && <small>{material.descricao}</small>}
                  </div>
                </td>
                <td>{material.unidade}</td>
                <td><strong>{material.quantidade}</strong></td>
                <td>
                  {material.em_uso_hoje > 0 ? (
                    <span className="badge em-uso">{material.em_uso_hoje}</span>
                  ) : (
                    <span className="badge neutro">0</span>
                  )}
                </td>
                <td>
                  <span className={`badge ${material.disponivel_hoje > 0 ? 'disponivel' : 'indisponivel'}`}>
                    {material.disponivel_hoje}
                  </span>
                </td>
                <td>
                  <div className="acoes-cell">
                    <button className="btn-icon" title="Ajustar estoque" onClick={() => abrirModalAjustar(material)}>
                      <Plus size={16} />
                    </button>
                    <button className="btn-icon" title="Editar" onClick={() => abrirModalEditar(material)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-icon danger" title="Excluir" onClick={() => handleExcluir(material.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {materiaisFiltrados.length === 0 && (
          <div className="empty-table">
            <Package size={48} />
            <p>Nenhum material encontrado</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={fecharModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {modalMode === 'add' && 'Novo Material'}
                {modalMode === 'edit' && 'Editar Material'}
                {modalMode === 'ajustar' && `Ajustar Estoque: ${materialSelecionado?.nome}`}
              </h3>
              <button className="btn-close" onClick={fecharModal}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {(modalMode === 'add' || modalMode === 'edit') && (
                <>
                  <div className="form-group">
                    <label className="form-label">Nome *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formMaterial.nome}
                      onChange={(e) => setFormMaterial(prev => ({ ...prev, nome: e.target.value }))}
                      placeholder="Nome do material"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Descrição</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formMaterial.descricao}
                      onChange={(e) => setFormMaterial(prev => ({ ...prev, descricao: e.target.value }))}
                      placeholder="Descrição opcional"
                    />
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Unidade *</label>
                      <select
                        className="form-input"
                        value={formMaterial.unidade}
                        onChange={(e) => setFormMaterial(prev => ({ ...prev, unidade: e.target.value }))}
                      >
                        <option value="unidade">Unidade</option>
                        <option value="metro">Metro</option>
                        <option value="m²">m²</option>
                        <option value="kg">Kg</option>
                        <option value="litro">Litro</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Quantidade Inicial</label>
                      <input
                        type="number"
                        className="form-input"
                        min="0"
                        value={formMaterial.quantidade}
                        onChange={(e) => setFormMaterial(prev => ({ ...prev, quantidade: parseInt(e.target.value) || 0 }))}
                      />
                    </div>
                  </div>
                </>
              )}

              {modalMode === 'ajustar' && (
                <div className="ajuste-container">
                  <p>Estoque atual: <strong>{materialSelecionado?.quantidade} {materialSelecionado?.unidade}</strong></p>
                  
                  <div className="ajuste-controls">
                    <button
                      className="btn btn-danger"
                      onClick={() => setAjusteQuantidade(prev => prev - 1)}
                    >
                      <Minus size={20} />
                    </button>
                    <input
                      type="number"
                      className="form-input ajuste-input"
                      value={ajusteQuantidade}
                      onChange={(e) => setAjusteQuantidade(parseInt(e.target.value) || 0)}
                    />
                    <button
                      className="btn btn-success"
                      onClick={() => setAjusteQuantidade(prev => prev + 1)}
                    >
                      <Plus size={20} />
                    </button>
                  </div>

                  <p className="ajuste-preview">
                    Novo estoque: <strong>{materialSelecionado?.quantidade + ajusteQuantidade}</strong>
                  </p>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={fecharModal} disabled={salvando}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleSalvar} disabled={salvando}>
                {salvando ? <><Loader size={16} className="spin" /> Salvando...</> : <><Save size={16} /> Salvar</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast.show && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>
            {toast.type === 'success' && <CheckCircle size={20} />}
            {toast.type === 'error' && <AlertCircle size={20} />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
