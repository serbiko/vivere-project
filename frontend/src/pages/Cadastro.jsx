import React, { useState, useEffect } from 'react';
import { 
  Save, 
  CheckCircle, 
  AlertCircle, 
  Loader,
  FileText,
  Calendar,
  User,
  Hammer,
  Truck,
  MessageSquare,
  Plus,
  X,
  AlertTriangle,
  Package
} from 'lucide-react';
import { eventosAPI, materiaisAPI } from '../services/api';

export default function Cadastro() {
  const [isLoading, setIsLoading] = useState(false);
  const [tiposEstrutura, setTiposEstrutura] = useState([]);
  const [estruturasAdicionadas, setEstruturasAdicionadas] = useState([]);
  const [estruturaSelecionada, setEstruturaSelecionada] = useState({ tipo: '', tamanho: '' });
  const [quantidadeEstrutura, setQuantidadeEstrutura] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [toastType, setToastType] = useState('success');
  const [toastMessage, setToastMessage] = useState('');
  const [viabilidade, setViabilidade] = useState(null);
  const [verificandoViabilidade, setVerificandoViabilidade] = useState(false);
  
  const [formData, setFormData] = useState({
    numero_os: '',
    fornecedor: '',
    data_os: '',
    nome_evento: '',
    solicitante: '',
    data_evento: '',
    responsavel_evento: '',
    local_evento: '',
    contato_responsavel: '',
    horario_evento: '',
    data_inicio_montagem: '',
    data_entrega_montagem: '',
    data_desmontagem: '',
    responsavel_os: '',
    contato_os: '',
    observacoes: ''
  });

  useEffect(() => {
    carregarTiposEstrutura();
  }, []);

  // Verificar viabilidade quando estruturas ou datas mudarem
  useEffect(() => {
    if (estruturasAdicionadas.length > 0 && formData.data_evento) {
      verificarViabilidadeEvento();
    } else {
      setViabilidade(null);
    }
  }, [estruturasAdicionadas, formData.data_evento, formData.data_inicio_montagem, formData.data_desmontagem]);

  const carregarTiposEstrutura = async () => {
    try {
      const tipos = await materiaisAPI.getTiposEstrutura();
      setTiposEstrutura(tipos);
    } catch (error) {
      console.error('Erro ao carregar tipos de estrutura:', error);
    }
  };

  const verificarViabilidadeEvento = async () => {
    if (estruturasAdicionadas.length === 0) return;
    
    setVerificandoViabilidade(true);
    try {
      const resultado = await eventosAPI.verificarViabilidade({
        ...formData,
        estruturas: estruturasAdicionadas.map(e => ({
          tipoEstruturaId: e.id,
          quantidade: e.quantidade
        }))
      });
      setViabilidade(resultado);
    } catch (error) {
      console.error('Erro ao verificar viabilidade:', error);
    } finally {
      setVerificandoViabilidade(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const getTiposUnicos = () => {
    const tipos = [...new Set(tiposEstrutura.map(t => t.tipo))];
    return tipos;
  };

  const getTamanhosDisponiveis = () => {
    if (!estruturaSelecionada.tipo) return [];
    return tiposEstrutura
      .filter(t => t.tipo === estruturaSelecionada.tipo)
      .map(t => t.tamanho);
  };

  const adicionarEstrutura = () => {
    if (!estruturaSelecionada.tipo || !estruturaSelecionada.tamanho) return;

    const tipoEstrutura = tiposEstrutura.find(
      t => t.tipo === estruturaSelecionada.tipo && t.tamanho === estruturaSelecionada.tamanho
    );

    if (!tipoEstrutura) return;

    // Verificar se já existe
    const existente = estruturasAdicionadas.find(e => e.id === tipoEstrutura.id);
    if (existente) {
      setEstruturasAdicionadas(prev => 
        prev.map(e => e.id === tipoEstrutura.id 
          ? { ...e, quantidade: e.quantidade + quantidadeEstrutura }
          : e
        )
      );
    } else {
      setEstruturasAdicionadas(prev => [...prev, {
        id: tipoEstrutura.id,
        tipo: tipoEstrutura.tipo,
        tamanho: tipoEstrutura.tamanho,
        descricao: tipoEstrutura.descricao,
        quantidade: quantidadeEstrutura,
        composicoes: tipoEstrutura.composicoes
      }]);
    }

    // Resetar seleção
    setEstruturaSelecionada({ tipo: '', tamanho: '' });
    setQuantidadeEstrutura(1);
  };

  const removerEstrutura = (id) => {
    setEstruturasAdicionadas(prev => prev.filter(e => e.id !== id));
  };

  const showToastMessage = (type, message) => {
    setToastType(type);
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        ...formData,
        estruturas: estruturasAdicionadas.map(e => ({
          tipoEstruturaId: e.id,
          quantidade: e.quantidade
        }))
      };

      await eventosAPI.create(payload);

      if (viabilidade && !viabilidade.viavel) {
        showToastMessage('warning', 'O.S cadastrada, mas há materiais INSUFICIENTES! Verifique o estoque.');
      } else {
        showToastMessage('success', 'Ordem de Serviço cadastrada com sucesso!');
      }

      // Limpar formulário
      setFormData({
        numero_os: '', fornecedor: '', data_os: '', nome_evento: '', solicitante: '',
        data_evento: '', responsavel_evento: '', local_evento: '', contato_responsavel: '',
        horario_evento: '', data_inicio_montagem: '', data_entrega_montagem: '',
        data_desmontagem: '', responsavel_os: '', contato_os: '', observacoes: ''
      });
      setEstruturasAdicionadas([]);
      setViabilidade(null);

    } catch (error) {
      console.error('Erro ao cadastrar:', error);
      showToastMessage('error', `Erro ao cadastrar: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Nova Ordem de Serviço</h1>
        <p className="page-subtitle">Preencha as informações do evento</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* DADOS DA O.S */}
        <div className="card form-section animate-in">
          <div className="form-section-header">
            <FileText size={20} />
            <h2>Dados da O.S</h2>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Nº da O.S</label>
              <input type="text" name="numero_os" className="form-input" placeholder="Ex: OS 001 (VE)"
                value={formData.numero_os} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Data da O.S</label>
              <input type="datetime-local" name="data_os" className="form-input"
                value={formData.data_os} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group full-width">
              <label className="form-label">Fornecedor</label>
              <input type="text" name="fornecedor" className="form-input" placeholder="Nome do fornecedor"
                value={formData.fornecedor} onChange={handleChange} disabled={isLoading} />
            </div>
          </div>
        </div>

        {/* DADOS DO EVENTO */}
        <div className="card form-section animate-in delay-1">
          <div className="form-section-header">
            <Calendar size={20} />
            <h2>Dados do Evento</h2>
          </div>
          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Nome do Evento *</label>
              <input type="text" name="nome_evento" className="form-input" placeholder="Ex: Festa de Aniversário"
                value={formData.nome_evento} onChange={handleChange} required disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Solicitante</label>
              <input type="text" name="solicitante" className="form-input" placeholder="Secretaria ou Prefeitura"
                value={formData.solicitante} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Responsável do Evento</label>
              <input type="text" name="responsavel_evento" className="form-input" placeholder="Nome do responsável"
                value={formData.responsavel_evento} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Contato do Responsável</label>
              <input type="text" name="contato_responsavel" className="form-input" placeholder="(00) 00000-0000"
                value={formData.contato_responsavel} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Data do Evento *</label>
              <input type="datetime-local" name="data_evento" className="form-input"
                value={formData.data_evento} onChange={handleChange} required disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Horário do Evento</label>
              <input type="text" name="horario_evento" className="form-input" placeholder="Ex: 18h às 23h"
                value={formData.horario_evento} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group full-width">
              <label className="form-label">Local do Evento</label>
              <input type="text" name="local_evento" className="form-input" placeholder="Endereço completo"
                value={formData.local_evento} onChange={handleChange} disabled={isLoading} />
            </div>
          </div>
        </div>

        {/* MONTAGEM E DESMONTAGEM */}
        <div className="card form-section animate-in delay-2">
          <div className="form-section-header">
            <Hammer size={20} />
            <h2>Montagem e Desmontagem</h2>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Início Montagem</label>
              <input type="datetime-local" name="data_inicio_montagem" className="form-input"
                value={formData.data_inicio_montagem} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Entrega Montagem</label>
              <input type="datetime-local" name="data_entrega_montagem" className="form-input"
                value={formData.data_entrega_montagem} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Desmontagem</label>
              <input type="datetime-local" name="data_desmontagem" className="form-input"
                value={formData.data_desmontagem} onChange={handleChange} disabled={isLoading} />
            </div>
          </div>
        </div>

        {/* RESPONSÁVEL VIVERE */}
        <div className="card form-section animate-in delay-3">
          <div className="form-section-header">
            <User size={20} />
            <h2>Responsável Vivere</h2>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Responsável pela O.S</label>
              <input type="text" name="responsavel_os" className="form-input" placeholder="Nome do responsável"
                value={formData.responsavel_os} onChange={handleChange} disabled={isLoading} />
            </div>
            <div className="form-group">
              <label className="form-label">Contato</label>
              <input type="text" name="contato_os" className="form-input" placeholder="(00) 00000-0000"
                value={formData.contato_os} onChange={handleChange} disabled={isLoading} />
            </div>
          </div>
        </div>

        {/* ESTRUTURAS */}
        <div className="card form-section animate-in delay-4">
          <div className="form-section-header">
            <Package size={20} />
            <h2>Estruturas (Palcos e Tendas)</h2>
          </div>

          {/* Seleção de estrutura */}
          <div className="estrutura-selector">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-input" value={estruturaSelecionada.tipo}
                  onChange={(e) => setEstruturaSelecionada({ tipo: e.target.value, tamanho: '' })}>
                  <option value="">Selecione...</option>
                  {getTiposUnicos().map(tipo => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tamanho</label>
                <select className="form-input" value={estruturaSelecionada.tamanho}
                  onChange={(e) => setEstruturaSelecionada(prev => ({ ...prev, tamanho: e.target.value }))}
                  disabled={!estruturaSelecionada.tipo}>
                  <option value="">Selecione...</option>
                  {getTamanhosDisponiveis().map(tam => (
                    <option key={tam} value={tam}>{tam}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantidade</label>
                <input type="number" className="form-input" min="1" value={quantidadeEstrutura}
                  onChange={(e) => setQuantidadeEstrutura(parseInt(e.target.value) || 1)} />
              </div>
              <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="button" className="btn btn-primary" onClick={adicionarEstrutura}
                  disabled={!estruturaSelecionada.tipo || !estruturaSelecionada.tamanho}>
                  <Plus size={18} /> Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* Lista de estruturas adicionadas */}
          {estruturasAdicionadas.length > 0 && (
            <div className="estruturas-lista">
              <h4>Estruturas do Evento:</h4>
              {estruturasAdicionadas.map(est => (
                <div key={est.id} className="estrutura-item">
                  <div className="estrutura-info">
                    <span className="estrutura-tipo">{est.tipo}</span>
                    <span className="estrutura-tamanho">{est.tamanho}</span>
                    <span className="estrutura-qtd">x{est.quantidade}</span>
                  </div>
                  <button type="button" className="btn-remove" onClick={() => removerEstrutura(est.id)}>
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Alerta de viabilidade */}
          {viabilidade && !viabilidade.viavel && (
            <div className="viabilidade-alerta">
              <div className="alerta-header">
                <AlertTriangle size={20} />
                <strong>ATENÇÃO: Materiais Insuficientes!</strong>
              </div>
              <p>Este evento não poderá ser realizado com o estoque atual. Materiais faltando:</p>
              <ul>
                {viabilidade.indisponibilidades.map((item, idx) => (
                  <li key={idx}>
                    <strong>{item.material}</strong>: precisa de {item.necessario}, disponível {item.disponivel} 
                    <span className="faltando">(faltam {item.faltando})</span>
                  </li>
                ))}
              </ul>
              <p className="alerta-obs">O evento será cadastrado como <strong>INVIÁVEL</strong> e mudará para viável quando o estoque for atualizado.</p>
            </div>
          )}

          {viabilidade && viabilidade.viavel && estruturasAdicionadas.length > 0 && (
            <div className="viabilidade-ok">
              <CheckCircle size={18} />
              <span>Todos os materiais disponíveis para este evento!</span>
            </div>
          )}

          {verificandoViabilidade && (
            <div className="verificando-viabilidade">
              <Loader size={16} className="spin" />
              <span>Verificando disponibilidade...</span>
            </div>
          )}
        </div>

        {/* OBSERVAÇÕES */}
        <div className="card form-section animate-in delay-5">
          <div className="form-section-header">
            <MessageSquare size={20} />
            <h2>Observações</h2>
          </div>
          <div className="form-group">
            <textarea name="observacoes" className="form-input form-textarea" rows={4}
              placeholder="Observações gerais sobre o evento..."
              value={formData.observacoes} onChange={handleChange} disabled={isLoading} />
          </div>
        </div>

        {/* BOTÃO SALVAR */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-large" disabled={isLoading}>
            {isLoading ? (
              <><Loader size={20} className="spin" /> Salvando...</>
            ) : (
              <><Save size={20} /> Salvar Ordem de Serviço</>
            )}
          </button>
        </div>
      </form>

      {/* Toast */}
      {showToast && (
        <div className="toast-container">
          <div className={`toast ${toastType}`}>
            {toastType === 'success' && <CheckCircle size={20} />}
            {toastType === 'error' && <AlertCircle size={20} />}
            {toastType === 'warning' && <AlertTriangle size={20} />}
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
