// Serviço de API para comunicação com o backend

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

async function fetchAPI(endpoint, options = {}) {
  const url = `${API_URL}/api${endpoint}`;

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Erro na requisição: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// ==================== EVENTOS ====================

export const eventosAPI = {
  getAll: () => fetchAPI('/eventos'),
  
  getById: (id) => fetchAPI(`/eventos/${id}`),
  
  getEventosHoje: () => fetchAPI('/eventos/hoje'),
  
  getEventosPorMes: (ano, mes) => fetchAPI(`/eventos/mes?ano=${ano}&mes=${mes}`),

  create: (data) => {
    const payload = {
      nome_evento: data.nome_evento,
      data_evento: data.data_evento ? new Date(data.data_evento).toISOString() : null,
    };

    // Campos opcionais
    if (data.numero_os) payload.numero_os = data.numero_os;
    if (data.fornecedor) payload.fornecedor = data.fornecedor;
    if (data.data_os) payload.data_os = new Date(data.data_os).toISOString();
    if (data.solicitante) payload.solicitante = data.solicitante;
    if (data.responsavel_evento) payload.responsavel_evento = data.responsavel_evento;
    if (data.local_evento) payload.local_evento = data.local_evento;
    if (data.contato_responsavel) payload.contato_responsavel = data.contato_responsavel;
    if (data.horario_evento) payload.horario_evento = data.horario_evento;
    if (data.data_inicio_montagem) payload.data_inicio_montagem = new Date(data.data_inicio_montagem).toISOString();
    if (data.data_entrega_montagem) payload.data_entrega_montagem = new Date(data.data_entrega_montagem).toISOString();
    if (data.data_desmontagem) payload.data_desmontagem = new Date(data.data_desmontagem).toISOString();
    if (data.responsavel_os) payload.responsavel_os = data.responsavel_os;
    if (data.contato_os) payload.contato_os = data.contato_os;
    if (data.observacoes) payload.observacoes = data.observacoes;
    if (data.estruturas && data.estruturas.length > 0) {
      payload.estruturas = data.estruturas;
    }

    return fetchAPI('/eventos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update: (id, data) => {
    const payload = {};
    
    if (data.numero_os !== undefined) payload.numero_os = data.numero_os;
    if (data.fornecedor !== undefined) payload.fornecedor = data.fornecedor;
    if (data.data_os) payload.data_os = new Date(data.data_os).toISOString();
    if (data.nome_evento !== undefined) payload.nome_evento = data.nome_evento;
    if (data.solicitante !== undefined) payload.solicitante = data.solicitante;
    if (data.data_evento) payload.data_evento = new Date(data.data_evento).toISOString();
    if (data.responsavel_evento !== undefined) payload.responsavel_evento = data.responsavel_evento;
    if (data.local_evento !== undefined) payload.local_evento = data.local_evento;
    if (data.contato_responsavel !== undefined) payload.contato_responsavel = data.contato_responsavel;
    if (data.horario_evento !== undefined) payload.horario_evento = data.horario_evento;
    if (data.data_inicio_montagem) payload.data_inicio_montagem = new Date(data.data_inicio_montagem).toISOString();
    if (data.data_entrega_montagem) payload.data_entrega_montagem = new Date(data.data_entrega_montagem).toISOString();
    if (data.data_desmontagem) payload.data_desmontagem = new Date(data.data_desmontagem).toISOString();
    if (data.responsavel_os !== undefined) payload.responsavel_os = data.responsavel_os;
    if (data.contato_os !== undefined) payload.contato_os = data.contato_os;
    if (data.observacoes !== undefined) payload.observacoes = data.observacoes;
    if (data.estruturas !== undefined) payload.estruturas = data.estruturas;

    return fetchAPI(`/eventos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  delete: (id) => fetchAPI(`/eventos/${id}`, { method: 'DELETE' }),

  verificarViabilidade: (data) => fetchAPI('/eventos/verificar-viabilidade', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// ==================== MATERIAIS ====================

export const materiaisAPI = {
  getAll: () => fetchAPI('/materiais'),
  
  getEstoque: () => fetchAPI('/materiais/estoque'),
  
  getTiposEstrutura: () => fetchAPI('/materiais/tipos-estrutura'),
  
  getById: (id) => fetchAPI(`/materiais/${id}`),

  create: (data) => fetchAPI('/materiais', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  update: (id, data) => fetchAPI(`/materiais/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  }),

  ajustarEstoque: (id, quantidade) => fetchAPI(`/materiais/${id}/ajustar`, {
    method: 'PATCH',
    body: JSON.stringify({ quantidade }),
  }),

  delete: (id) => fetchAPI(`/materiais/${id}`, { method: 'DELETE' }),
};

export default { eventosAPI, materiaisAPI };
