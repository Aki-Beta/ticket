// js/modules/dashboard.js

const DashboardModule = {
  async render(container) {
    const user = Session.getUser();
    const role = Session.getRole();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Resumen del sistema</p>
        </div>
        <button class="btn btn-primary" onclick="Router.navigate('tickets/new')">
          + Nuevo Ticket
        </button>
      </div>
      <div class="stats-grid" id="stats-grid">
        <div class="stat-card"><div class="spinner"></div></div>
      </div>
      <div id="recent-tickets"></div>
    `;

    try {
      let tickets = [];
      if (role.name === 'admin') {
        tickets = await DataAPI.getTickets();
      } else if (role.name === 'tecnico') {
        tickets = await DataAPI.getTicketsByTecnico(user.id);
      } else {
        tickets = await DataAPI.getTicketsByUser(user.id);
      }

      this._renderStats(tickets, role.name);
      this._renderRecent(tickets);
    } catch (err) {
      document.getElementById('stats-grid').innerHTML = `
        <div class="alert alert-error" style="grid-column:1/-1">
          Error al cargar datos. Verifica que json-server esté activo en puerto 3002.
        </div>
      `;
    }
  },

  _renderStats(tickets, role) {
    const total = tickets.length;
    const pendientes = tickets.filter(t => t.estado === 'pendiente' || !t.estado).length;
    const en_proceso = tickets.filter(t => t.estado === 'en_proceso').length;
    const solucionados = tickets.filter(t => t.estado === 'solucionado').length;

    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card">
        <div class="stat-value" style="color:var(--accent)">${total}</div>
        <div class="stat-label">Total Tickets</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--text3)">${pendientes}</div>
        <div class="stat-label">Pendientes</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--warning)">${en_proceso}</div>
        <div class="stat-label">En Proceso</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--success)">${solucionados}</div>
        <div class="stat-label">Solucionados</div>
      </div>
    `;
  },

  _renderRecent(tickets) {
    const recent = [...tickets]
      .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion))
      .slice(0, 5);

    const container = document.getElementById('recent-tickets');
    if (!recent.length) {
      container.innerHTML = `
        <div class="table-wrapper">
          <div class="empty-state">
            <div class="empty-icon">📋</div>
            <div class="empty-text">No hay tickets aún. ¡Crea el primero!</div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <h2 style="font-size:1rem;font-weight:700;margin-bottom:1rem;color:var(--text2)">Tickets Recientes</h2>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Técnico</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            ${recent.map(t => `
              <tr style="cursor:pointer" onclick="Router.navigate('tickets')">
                <td><code style="color:var(--accent);font-size:.8rem">#${t.id}</code></td>
                <td style="color:var(--text);font-weight:500">${t.nombre}</td>
                <td>${tipoLabel(t.tipo)}</td>
                <td>${statusBadge(t.estado || 'pendiente')}</td>
                <td>${t.tecnicoAsignadoNombre || '<span style="color:var(--text3)">Sin asignar</span>'}</td>
                <td>${formatDate(t.fechaCreacion)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
};
