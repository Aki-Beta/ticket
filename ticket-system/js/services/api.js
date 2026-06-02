// js/services/api.js
// Base API service using axios

const AUTH_BASE = 'http://localhost:3001';
const DATA_BASE = 'http://localhost:3002';

// ─── AUTH SERVICE ───────────────────────────────────────────────────────────

const AuthAPI = {
  async getUsers() {
    const res = await axios.get(`${AUTH_BASE}/users`);
    return res.data;
  },

  async getUserById(id) {
    const res = await axios.get(`${AUTH_BASE}/users/${id}`);
    return res.data;
  },

  async login(email, password) {
    const res = await axios.get(`${AUTH_BASE}/users?email=${email}&password=${password}`);
    return res.data[0] || null;
  },

  async getRoles() {
    const res = await axios.get(`${AUTH_BASE}/roles`);
    return res.data;
  },

  async getRoleById(id) {
    const res = await axios.get(`${AUTH_BASE}/roles/${id}`);
    return res.data;
  },

  async register(userData) {
    // Check if email already exists
    const existing = await axios.get(`${AUTH_BASE}/users?email=${userData.email}`);
    if (existing.data.length > 0) throw new Error('El correo ya está registrado');

    const res = await axios.post(`${AUTH_BASE}/users`, userData);
    return res.data;
  },

  async updateUser(id, data) {
    const res = await axios.patch(`${AUTH_BASE}/users/${id}`, data);
    return res.data;
  }
};

// ─── DATA SERVICE ────────────────────────────────────────────────────────────

const DataAPI = {
  // TICKETS
  async getTickets() {
    const res = await axios.get(`${DATA_BASE}/tickets`);
    return res.data;
  },

  async getTicketsByUser(userId) {
    const res = await axios.get(`${DATA_BASE}/tickets?clienteId=${userId}`);
    return res.data;
  },

  async getTicketsByTecnico(tecnicoId) {
    const res = await axios.get(`${DATA_BASE}/tickets?tecnicoAsignadoId=${tecnicoId}`);
    return res.data;
  },

  async getTicketById(id) {
    const res = await axios.get(`${DATA_BASE}/tickets/${id}`);
    return res.data;
  },

  async createTicket(data) {
    const res = await axios.post(`${DATA_BASE}/tickets`, {
      ...data,
      fechaCreacion: new Date().toISOString()
    });
    return res.data;
  },

  async updateTicket(id, data) {
    const res = await axios.patch(`${DATA_BASE}/tickets/${id}`, data);
    return res.data;
  },

  async deleteTicket(id) {
    const res = await axios.delete(`${DATA_BASE}/tickets/${id}`);
    return res.data;
  },

  // TECNICOS
  async getTecnicos() {
    const res = await axios.get(`${DATA_BASE}/tecnicos`);
    return res.data;
  },

  async addTecnico(data) {
    const res = await axios.post(`${DATA_BASE}/tecnicos`, data);
    return res.data;
  },

  async removeTecnico(id) {
    const res = await axios.delete(`${DATA_BASE}/tecnicos/${id}`);
    return res.data;
  }
};
