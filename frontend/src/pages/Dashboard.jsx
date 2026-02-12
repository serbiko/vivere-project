import React, { useState, useEffect } from 'react';
import { 
  format, 
  isToday, 
  parseISO, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Hammer, 
  PartyPopper, 
  Truck, 
  Calendar,
  Clock,
  Inbox,
  ChevronLeft,
  ChevronRight,
  Loader,
  AlertCircle,
  MapPin,
  AlertTriangle,
  Package
} from 'lucide-react';
import { eventosAPI } from '../services/api';

export default function Dashboard() {
  const [eventos, setEventos] = useState([]);
  const [eventosDoDia, setEventosDoDia] = useState({ montagem: [], evento: [], desmontagem: [] });
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    carregarDados();
  }, [currentMonth]);

  const carregarDados = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const todosEventos = await eventosAPI.getAll();
      setEventos(todosEventos);

      // Filtrar eventos do dia
      const montagens = todosEventos.filter(ev => {
        if (ev.data_inicio_montagem && isToday(parseISO(ev.data_inicio_montagem))) return true;
        if (ev.data_entrega_montagem && isToday(parseISO(ev.data_entrega_montagem))) return true;
        return false;
      });

      const eventosHoje = todosEventos.filter(ev => 
        ev.data_evento && isToday(parseISO(ev.data_evento))
      );

      const desmontagens = todosEventos.filter(ev => 
        ev.data_desmontagem && isToday(parseISO(ev.data_desmontagem))
      );

      setEventosDoDia({ montagem: montagens, evento: eventosHoje, desmontagem: desmontagens });
    } catch (err) {
      setError('Erro ao carregar eventos');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const diaTemEvento = (day) => {
    return eventos.some(ev => {
      if (ev.data_evento && isSameDay(day, parseISO(ev.data_evento))) return true;
      if (ev.data_inicio_montagem && isSameDay(day, parseISO(ev.data_inicio_montagem))) return true;
      if (ev.data_desmontagem && isSameDay(day, parseISO(ev.data_desmontagem))) return true;
      return false;
    });
  };

  const formatarHora = (dataString) => {
    if (!dataString) return '--:--';
    try {
      return format(parseISO(dataString), "HH:mm", { locale: ptBR });
    } catch { return '--:--'; }
  };

  const dataHoje = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR });
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const renderCalendarHeader = () => (
    <div className="calendar-header">
      <button className="calendar-nav-btn" onClick={prevMonth}><ChevronLeft size={20} /></button>
      <h3 className="calendar-month">{format(currentMonth, "MMMM yyyy", { locale: ptBR })}</h3>
      <button className="calendar-nav-btn" onClick={nextMonth}><ChevronRight size={20} /></button>
    </div>
  );

  const renderDaysOfWeek = () => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return (
      <div className="calendar-days-header">
        {days.map(day => <div key={day} className="calendar-day-name">{day}</div>)}
      </div>
    );
  };

  const renderCalendarCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isCurrentDay = isToday(day);
        const hasEvent = diaTemEvento(day);

        days.push(
          <div key={day.toString()} className={`calendar-cell ${!isCurrentMonth ? 'disabled' : ''} ${isCurrentDay ? 'today' : ''}`}>
            <span className="calendar-day-number">{format(day, 'd')}</span>
            {hasEvent && isCurrentMonth && <span className="event-dot"></span>}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="calendar-row" key={day.toString()}>{days}</div>);
      days = [];
    }

    return <div className="calendar-body">{rows}</div>;
  };

  // Contagem de eventos inviáveis
  const eventosInviaveis = eventos.filter(e => e.status_viabilidade === 'INVIAVEL').length;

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
        <button className="btn btn-primary" onClick={carregarDados}>Tentar novamente</button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Visão geral dos eventos</p>
      </div>

      <div className="today-badge" style={{ marginBottom: '24px' }}>
        <Calendar size={16} />
        {dataHoje.charAt(0).toUpperCase() + dataHoje.slice(1)}
      </div>

      {/* Alerta de eventos inviáveis */}
      {eventosInviaveis > 0 && (
        <div className="alerta-global" style={{ marginBottom: '24px' }}>
          <AlertTriangle size={20} />
          <span><strong>{eventosInviaveis}</strong> evento(s) com materiais insuficientes!</span>
        </div>
      )}

      {/* Cards de estatísticas */}
      <div className="dashboard-grid">
        <div className="stat-card montagem animate-in delay-1">
          <div className="stat-icon"><Hammer size={24} /></div>
          <div className="stat-label">Montagens Hoje</div>
          <div className="stat-value">{eventosDoDia.montagem.length}</div>
        </div>
        <div className="stat-card evento animate-in delay-2">
          <div className="stat-icon"><PartyPopper size={24} /></div>
          <div className="stat-label">Eventos Hoje</div>
          <div className="stat-value">{eventosDoDia.evento.length}</div>
        </div>
        <div className="stat-card desmontagem animate-in delay-3">
          <div className="stat-icon"><Truck size={24} /></div>
          <div className="stat-label">Desmontagens Hoje</div>
          <div className="stat-value">{eventosDoDia.desmontagem.length}</div>
        </div>
        <div className="stat-card total animate-in delay-4">
          <div className="stat-icon"><Package size={24} /></div>
          <div className="stat-label">Total de O.S</div>
          <div className="stat-value">{eventos.length}</div>
        </div>
      </div>

      {/* Layout principal */}
      <div className="dashboard-main-grid">
        {/* Calendário */}
        <div className="calendar-container animate-in delay-1">
          <div className="calendar-card">
            {renderCalendarHeader()}
            {renderDaysOfWeek()}
            {renderCalendarCells()}
          </div>
        </div>

        {/* Colunas de eventos do dia */}
        <div className="eventos-do-dia-container">
          {/* Montagens */}
          <div className="evento-column-mini animate-in delay-1">
            <div className="column-header-mini montagem"><Hammer size={16} /> Montagens</div>
            <div className="column-content-mini">
              {eventosDoDia.montagem.length > 0 ? (
                eventosDoDia.montagem.map(ev => (
                  <div key={ev.id} className={`evento-card-mini ${ev.status_viabilidade === 'INVIAVEL' ? 'inviavel' : ''}`}>
                    <div className="evento-nome-mini">{ev.nome_evento}</div>
                    {ev.local_evento && <div className="evento-local-mini"><MapPin size={12} /> {ev.local_evento}</div>}
                    <div className="evento-data-mini"><Clock size={12} /> {formatarHora(ev.data_inicio_montagem)}</div>
                    {ev.estruturas?.length > 0 && (
                      <div className="evento-estruturas-mini">
                        {ev.estruturas.map((e, i) => (
                          <span key={i} className="mini-badge">{e.tipoEstrutura?.tipo} {e.tipoEstrutura?.tamanho}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="empty-state-mini"><Inbox size={20} /><span>Nenhuma</span></div>
              )}
            </div>
          </div>

          {/* Eventos */}
          <div className="evento-column-mini animate-in delay-2">
            <div className="column-header-mini evento"><PartyPopper size={16} /> Eventos</div>
            <div className="column-content-mini">
              {eventosDoDia.evento.length > 0 ? (
                eventosDoDia.evento.map(ev => (
                  <div key={ev.id} className={`evento-card-mini ${ev.status_viabilidade === 'INVIAVEL' ? 'inviavel' : ''}`}>
                    <div className="evento-nome-mini">{ev.nome_evento}</div>
                    {ev.local_evento && <div className="evento-local-mini"><MapPin size={12} /> {ev.local_evento}</div>}
                    <div className="evento-data-mini"><Clock size={12} /> {ev.horario_evento || formatarHora(ev.data_evento)}</div>
                  </div>
                ))
              ) : (
                <div className="empty-state-mini"><Inbox size={20} /><span>Nenhum</span></div>
              )}
            </div>
          </div>

          {/* Desmontagens */}
          <div className="evento-column-mini animate-in delay-3">
            <div className="column-header-mini desmontagem"><Truck size={16} /> Desmontagens</div>
            <div className="column-content-mini">
              {eventosDoDia.desmontagem.length > 0 ? (
                eventosDoDia.desmontagem.map(ev => (
                  <div key={ev.id} className={`evento-card-mini ${ev.status_viabilidade === 'INVIAVEL' ? 'inviavel' : ''}`}>
                    <div className="evento-nome-mini">{ev.nome_evento}</div>
                    {ev.local_evento && <div className="evento-local-mini"><MapPin size={12} /> {ev.local_evento}</div>}
                    <div className="evento-data-mini"><Clock size={12} /> {formatarHora(ev.data_desmontagem)}</div>
                  </div>
                ))
              ) : (
                <div className="empty-state-mini"><Inbox size={20} /><span>Nenhuma</span></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
