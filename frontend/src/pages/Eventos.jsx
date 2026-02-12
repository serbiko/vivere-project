import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Calendar, 
  Hammer, 
  Truck, 
  Trash2, 
  PartyPopper,
  AlertCircle,
  Loader,
  RefreshCw,
  MapPin,
  User,
  MessageSquare,
  Package,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle,
  Building2
} from 'lucide-react';
import { eventosAPI } from '../services/api';

export default function Eventos() {
  const [eventos, setEventos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [eventoParaDeletar, setEventoParaDeletar] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filtroStatus, setFiltroStatus] = useState('todos');

  useEffect(() => {
    carregarEventos();
  }, []);

  const carregarEventos = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await eventosAPI.getAll();
      setEventos(data);
    } catch (err) {
      setError('Erro ao carregar eventos');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatarData = (dataString) => {
    if (!dataString) return '-';
    try {
      return format(parseISO(dataString), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
      return '-';
    }
  };

  const formatarDataCurta = (dataString) => {
    if (!dataString) return '-';
    try {
      return format(parseISO(dataString), "dd MMM", { locale: ptBR });
    } catch {
      return '-';
    }
  };

  const getStatusEvento = (evento) => {
    const agora = new Date();
    const dataEvento = evento.data_evento ? parseISO(evento.data_evento) : null;
    const dataInicioMontagem = evento.data_inicio_montagem ? parseISO(evento.data_inicio_montagem) : null;
    const dataDesmontagem = evento.data_desmontagem ? parseISO(evento.data_desmontagem) : null;

    if (!dataEvento) return { label: 'Sem data', class: 'status-aguardando' };
    
    if (dataInicioMontagem && agora < dataInicioMontagem) {
      return { label: 'Aguardando', class: 'status-aguardando' };
    } else if (dataInicioMontagem && agora >= dataInicioMontagem && agora < dataEvento) {
      return { label: 'Em Montagem', class: 'status-montagem' };
    } else if (agora >= dataEvento && (!dataDesmontagem || agora < dataDesmontagem)) {
      return { label: 'Em Andamento', class: 'status-andamento' };
    } else if (dataDesmontagem && agora >= dataDesmontagem) {
      return { label: 'Finalizado', class: 'status-finalizado' };
    }
    
    return { label: 'Aguardando', class: 'status-aguardando' };
  };

  const confirmarDelecao = (evento) => {
    setEventoParaDeletar(evento);
    setShowDeleteModal(true);
  };

  const deletarEvento = async () => {
    if (!eventoParaDeletar) return;
    setIsDeleting(true);
    try {
      await eventosAPI.delete(eventoParaDeletar.id);
      setEventos(eventos.filter(e => e.id !== eventoParaDeletar.id));
      setShowDeleteModal(false);
      setEventoParaDeletar(null);
    } catch (err) {
      alert(`Erro ao deletar: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleExpanded = (id) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  // Filtrar eventos
  const eventosFiltrados = eventos.filter(ev => {
    if (filtroStatus === 'todos') return true;
    if (filtroStatus === 'viaveis') return ev.status_viabilidade === 'VIAVEL';
    if (filtroStatus === 'inviaveis') return ev.status_viabilidade === 'INVIAVEL';
    return true;
  });

  if (isLoading) {
    return (
      <div className="loading-container">
        <Loader size={48} className="spin" />
        <p>Carregando eventos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <AlertCircle size={48} />
        <p>{error}</p>
        <button className="btn btn-primary" onClick={carregarEventos}>
          <RefreshCw size={18} /> Tentar novamente
        </button>
      </div>
    );
  }

  const eventosInviaveis = eventos.filter(e => e.status_viabilidade === 'INVIAVEL').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-content">
          <div>
            <h1 className="page-title">Ordens de Serviço</h1>
            <p className="page-subtitle">{eventos.length} evento(s) cadastrado(s)</p>
          </div>
          <button className="btn btn-secondary" onClick={carregarEventos}>
            <RefreshCw size={18} /> Atualizar
          </button>
        </div>
      </div>

      {/* Alerta de eventos inviáveis */}
      {eventosInviaveis > 0 && (
        <div className="alerta-global">
          <AlertTriangle size={20} />
          <span><strong>{eventosInviaveis}</strong> evento(s) com materiais insuficientes!</span>
        </div>
      )}

      {/* Filtros */}
      <div className="filtros-bar">
        <button 
          className={`filtro-btn ${filtroStatus === 'todos' ? 'active' : ''}`}
          onClick={() => setFiltroStatus('todos')}
        >
          Todos ({eventos.length})
        </button>
        <button 
          className={`filtro-btn viavel ${filtroStatus === 'viaveis' ? 'active' : ''}`}
          onClick={() => setFiltroStatus('viaveis')}
        >
          <CheckCircle size={16} /> Viáveis
        </button>
        <button 
          className={`filtro-btn inviavel ${filtroStatus === 'inviaveis' ? 'active' : ''}`}
          onClick={() => setFiltroStatus('inviaveis')}
        >
          <AlertTriangle size={16} /> Inviáveis ({eventosInviaveis})
        </button>
      </div>

      {eventosFiltrados.length === 0 ? (
        <div className="empty-page">
          <Calendar size={48} />
          <h2>Nenhum evento encontrado</h2>
          <p>Cadastre uma nova O.S para começar.</p>
        </div>
      ) : (
        <div className="eventos-list">
          {eventosFiltrados.map((evento, index) => {
            const status = getStatusEvento(evento);
            const isExpanded = expandedCard === evento.id;
            const isInviavel = evento.status_viabilidade === 'INVIAVEL';

            return (
              <div 
                key={evento.id} 
                className={`evento-card-full animate-in ${isExpanded ? 'expanded' : ''} ${isInviavel ? 'inviavel' : ''}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Header */}
                <div className="evento-card-header" onClick={() => toggleExpanded(evento.id)}>
                  <div className="evento-card-title">
                    <PartyPopper size={20} />
                    <div>
                      <h3>{evento.nome_evento}</h3>
                      {evento.numero_os && <span className="evento-os-number">{evento.numero_os}</span>}
                    </div>
                  </div>
                  <div className="evento-card-badges">
                    {isInviavel && (
                      <span className="badge-viabilidade inviavel">
                        <AlertTriangle size={14} /> INVIÁVEL
                      </span>
                    )}
                    <span className={`evento-status ${status.class}`}>{status.label}</span>
                    <button className="btn-expand">
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                    <button className="btn-delete" onClick={(e) => { e.stopPropagation(); confirmarDelecao(evento); }}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Resumo */}
                <div className="evento-card-summary">
                  <div className="summary-item">
                    <Calendar size={14} />
                    <span>{formatarData(evento.data_evento)}</span>
                  </div>
                  {evento.local_evento && (
                    <div className="summary-item">
                      <MapPin size={14} />
                      <span>{evento.local_evento}</span>
                    </div>
                  )}
                  {evento.estruturas?.length > 0 && (
                    <div className="summary-item">
                      <Package size={14} />
                      <span>{evento.estruturas.length} estrutura(s)</span>
                    </div>
                  )}
                </div>

                {/* Detalhes Expandidos */}
                {isExpanded && (
                  <div className="evento-card-details">
                    {/* Dados do Evento */}
                    <div className="details-section">
                      <h4><Calendar size={16} /> Dados do Evento</h4>
                      <div className="details-grid">
                        {evento.solicitante && (
                          <div className="detail-item">
                            <span className="detail-label">Solicitante</span>
                            <span className="detail-value">{evento.solicitante}</span>
                          </div>
                        )}
                        {evento.responsavel_evento && (
                          <div className="detail-item">
                            <span className="detail-label">Responsável</span>
                            <span className="detail-value">{evento.responsavel_evento}</span>
                          </div>
                        )}
                        {evento.contato_responsavel && (
                          <div className="detail-item">
                            <span className="detail-label">Contato</span>
                            <span className="detail-value">{evento.contato_responsavel}</span>
                          </div>
                        )}
                        {evento.horario_evento && (
                          <div className="detail-item">
                            <span className="detail-label">Horário</span>
                            <span className="detail-value">{evento.horario_evento}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Montagem/Desmontagem */}
                    <div className="details-section">
                      <h4><Hammer size={16} /> Montagem e Desmontagem</h4>
                      <div className="details-grid">
                        <div className="detail-item">
                          <span className="detail-label">Início Montagem</span>
                          <span className="detail-value">{formatarData(evento.data_inicio_montagem)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Entrega Montagem</span>
                          <span className="detail-value">{formatarData(evento.data_entrega_montagem)}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Desmontagem</span>
                          <span className="detail-value">{formatarData(evento.data_desmontagem)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Estruturas */}
                    {evento.estruturas?.length > 0 && (
                      <div className="details-section">
                        <h4><Package size={16} /> Estruturas</h4>
                        <div className="estruturas-grid">
                          {evento.estruturas.map((est, idx) => (
                            <div key={idx} className="estrutura-badge">
                              <span className="est-tipo">{est.tipoEstrutura?.tipo || est.tipo}</span>
                              <span className="est-tamanho">{est.tipoEstrutura?.tamanho || est.tamanho}</span>
                              {est.quantidade > 1 && <span className="est-qtd">x{est.quantidade}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Materiais Necessários */}
                    {evento.materiais?.length > 0 && (
                      <div className="details-section">
                        <h4><Package size={16} /> Materiais Necessários</h4>
                        <div className="materiais-lista">
                          {evento.materiais.map((mat, idx) => (
                            <div key={idx} className="material-item">
                              <span className="material-nome">{mat.nome}</span>
                              <span className="material-qtd">{mat.quantidade} {mat.unidade}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Responsável Vivere */}
                    {(evento.responsavel_os || evento.contato_os) && (
                      <div className="details-section">
                        <h4><User size={16} /> Responsável Vivere</h4>
                        <div className="details-grid">
                          {evento.responsavel_os && (
                            <div className="detail-item">
                              <span className="detail-label">Responsável</span>
                              <span className="detail-value">{evento.responsavel_os}</span>
                            </div>
                          )}
                          {evento.contato_os && (
                            <div className="detail-item">
                              <span className="detail-label">Contato</span>
                              <span className="detail-value">{evento.contato_os}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Observações */}
                    {evento.observacoes && (
                      <div className="details-section">
                        <h4><MessageSquare size={16} /> Observações</h4>
                        <p className="observacoes-text">{evento.observacoes}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Timeline */}
                <div className="evento-card-footer">
                  <div className="evento-timeline">
                    <div className="timeline-item montagem">
                      <span className="timeline-date">{formatarDataCurta(evento.data_inicio_montagem)}</span>
                      <span className="timeline-dot"></span>
                      <span className="timeline-label">Montagem</span>
                    </div>
                    <div className="timeline-line"></div>
                    <div className="timeline-item evento">
                      <span className="timeline-date">{formatarDataCurta(evento.data_evento)}</span>
                      <span className="timeline-dot"></span>
                      <span className="timeline-label">Evento</span>
                    </div>
                    <div className="timeline-line"></div>
                    <div className="timeline-item desmontagem">
                      <span className="timeline-date">{formatarDataCurta(evento.data_desmontagem)}</span>
                      <span className="timeline-dot"></span>
                      <span className="timeline-label">Desmontagem</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Exclusão */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-icon"><AlertCircle size={48} /></div>
            <h3>Confirmar Exclusão</h3>
            <p>Tem certeza que deseja excluir <strong>"{eventoParaDeletar?.nome_evento}"</strong>?</p>
            <p className="modal-warning">Esta ação não pode ser desfeita.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)} disabled={isDeleting}>
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={deletarEvento} disabled={isDeleting}>
                {isDeleting ? <><Loader size={16} className="spin" /> Excluindo...</> : <><Trash2 size={16} /> Excluir</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
