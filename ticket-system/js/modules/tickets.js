// js/modules/tickets.js

const TicketsModule = {
  _tickets: [],
  _tecnicos: [],

  async render(container) {
    const user = Session.getUser();
    const role = Session.getRole();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Tickets</h1>
          <p class="page-subtitle">Gestión de incidencias y requerimientos</p>
        </div>
        <button class="btn btn-primary" onclick="Router.navigate('tickets/new')">+ Nuevo Ticket</button>
      </div>

      <div class="table-wrapper">
        <div class="table-toolbar">
          <input type="text" class="search-input" id="ticket-search" placeholder="Buscar tickets..." oninput="TicketsModule._filter(this.value)">
          <select class="form-control" id="filter-estado" style="width:auto;min-width:140px" onchange="TicketsModule._filterByStatus(this.value)">
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En Proceso</option>
            <option value="asignado">Asignado</option>
            <option value="solucionado">Solucionado</option>
            <option value="cerrado">Cerrado</option>
          </select>
        </div>
        <div id="tickets-table-body">
          <div style="padding:2rem;text-align:center"><span class="spinner"></span></div>
        </div>
      </div>
    `;

    await this._loadAndRender();
  },

  async _loadAndRender() {
    const user = Session.getUser();
    const role = Session.getRole();

    try {
      this._tecnicos = await DataAPI.getTecnicos();

      if (role.name === 'admin') {
        this._tickets = await DataAPI.getTickets();
      } else if (role.name === 'tecnico') {
        this._tickets = await DataAPI.getTicketsByTecnico(user.id);
      } else {
        this._tickets = await DataAPI.getTicketsByUser(user.id);
      }

      this._renderTable(this._tickets);
    } catch (err) {
      document.getElementById('tickets-table-body').innerHTML = `
        <div class="alert alert-error" style="margin:1rem">Error al cargar tickets.</div>
      `;
    }
  },

  _renderTable(tickets) {
    const role = Session.getRole();
    const tbody = document.getElementById('tickets-table-body');

    if (!tickets.length) {
      tbody.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🎫</div>
          <div class="empty-text">No hay tickets que mostrar.</div>
        </div>
      `;
      return;
    }

    tbody.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th>Cliente</th>
            <th>Técnico</th>
            <th>Fecha</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${tickets.map(t => this._ticketRow(t, role)).join('')}
        </tbody>
      </table>
    `;
  },

  _ticketRow(t, role) {
    const canEdit = this._canEdit(t, role);
    const canDelete = role.name === 'admin';

    return `
      <tr>
        <td><code style="color:var(--accent);font-size:.8rem">#${t.id}</code></td>
        <td style="color:var(--text);font-weight:500;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.nombre}</td>
        <td>${tipoLabel(t.tipo)}</td>
        <td>${statusBadge(t.estado || 'pendiente')}</td>
        <td>${t.clienteNombre || '—'}</td>
        <td>${t.tecnicoAsignadoNombre || '<span style="color:var(--text3)">Sin asignar</span>'}</td>
        <td style="white-space:nowrap">${formatDate(t.fechaCreacion)}</td>
        <td>
          <div class="actions-cell">
            ${canEdit ? `<button class="btn btn-secondary btn-sm" onclick="TicketsModule.openEditModal(${t.id})">✏️ Editar</button>` : ''}
            ${canDelete ? `<button class="btn btn-danger btn-sm" onclick="TicketsModule.deleteTicket(${t.id})">🗑️</button>` : ''}
            ${!canEdit && !canDelete ? '<span style="color:var(--text3);font-size:.8rem">Solo lectura</span>' : ''}
          </div>
        </td>
      </tr>
    `;
  },

  _canEdit(ticket, role) {
    const user = Session.getUser();
    if (role.name === 'admin') return true;
    if (role.name === 'tecnico') return ticket.clienteId === user.id || ticket.tecnicoAsignadoId === user.id;
    if (role.name === 'cliente') {
      // Cliente can only edit if no tecnico assigned AND status != cerrado
      return !ticket.tecnicoAsignadoId && ticket.estado !== 'cerrado';
    }
    return false;
  },

  _filter(query) {
    const q = query.toLowerCase();
    const filtered = this._tickets.filter(t =>
      t.nombre.toLowerCase().includes(q) ||
      t.descripcion?.toLowerCase().includes(q) ||
      t.clienteNombre?.toLowerCase().includes(q) ||
      t.tecnicoAsignadoNombre?.toLowerCase().includes(q)
    );
    this._renderTable(filtered);
  },

  _filterByStatus(status) {
    const filtered = status ? this._tickets.filter(t => (t.estado || 'pendiente') === status) : this._tickets;
    this._renderTable(filtered);
  },

  // ─── CREATE / EDIT FORM ──────────────────────────────────────────────────

  async renderForm(container, params = {}) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Nuevo Ticket</h1>
          <p class="page-subtitle">Registrar incidencia o requerimiento</p>
        </div>
        <button class="btn btn-secondary" onclick="Router.navigate('tickets')">← Volver</button>
      </div>
      <div style="max-width:600px">
        <div style="background:var(--bg2);border:1px solid var(--border);border-radius:12px;padding:1.5rem">
          <div id="form-alert"></div>
          ${await this._buildFormHTML(null)}
          <div style="display:flex;gap:8px;margin-top:1.5rem">
            <button class="btn btn-primary" id="btn-save-ticket" onclick="TicketsModule.saveNew()">Guardar Ticket</button>
            <button class="btn btn-secondary" onclick="Router.navigate('tickets')">Cancelar</button>
          </div>
        </div>
      </div>
    `;
  },

  async _buildFormHTML(ticket) {
    const role = Session.getRole();
    const user = Session.getUser();

    let tecnicosOptions = '';
    if (role.name === 'admin') {
      try {
        const tecnicos = await DataAPI.getTecnicos();
        tecnicosOptions = tecnicos.map(t =>
          `<option value="${t.id}" data-nombre="${t.nombre}" ${ticket?.tecnicoAsignadoId == t.id ? 'selected' : ''}>${t.nombre}</option>`
        ).join('');
      } catch {}
    }

    const estadoOptions = ['en_proceso', 'asignado', 'solucionado', 'cerrado'].map(s =>
      `<option value="${s}" ${ticket?.estado === s ? 'selected' : ''}>${statusLabel(s)}</option>`
    ).join('');

    const showTecnico = role.name === 'admin';
    const showEstado = role.name === 'admin' || role.name === 'tecnico';
    const estadoDisabled = role.name === 'admin' && ticket && !ticket.tecnicoAsignadoId ? 'disabled' : '';

    return `
      <div class="form-group">
        <label class="form-label">Nombre del Ticket *</label>
        <input type="text" id="t-nombre" class="form-control" placeholder="Describe brevemente el problema" value="${ticket?.nombre || ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Tipo de Caso *</label>
        <select id="t-tipo" class="form-control">
          <option value="">Selecciona un tipo</option>
          <option value="incidente" ${ticket?.tipo === 'incidente' ? 'selected' : ''}>Incidente</option>
          <option value="requerimiento" ${ticket?.tipo === 'requerimiento' ? 'selected' : ''}>Requerimiento</option>
          <option value="soporte" ${ticket?.tipo === 'soporte' ? 'selected' : ''}>Soporte</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Descripción *</label>
        <textarea id="t-descripcion" class="form-control" placeholder="Detalla el problema o requerimiento...">${ticket?.descripcion || ''}</textarea>
      </div>
      ${showTecnico ? `
        <div class="form-group">
          <label class="form-label">Técnico Asignado</label>
          <select id="t-tecnico" class="form-control" onchange="TicketsModule._onTecnicoChange()">
            <option value="">Sin asignar</option>
            ${tecnicosOptions}
          </select>
        </div>
      ` : ''}
      ${showEstado ? `
        <div class="form-group">
          <label class="form-label">Estado ${estadoDisabled ? '<span style="color:var(--text3);font-weight:400">(requiere técnico)</span>' : ''}</label>
          <select id="t-estado" class="form-control" ${estadoDisabled}>
            <option value="pendiente" ${!ticket?.estado || ticket?.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
            ${estadoOptions}
          </select>
        </div>
      ` : ''}
    `;
  },

  _onTecnicoChange() {
    const estadoEl = document.getElementById('t-estado');
    const tecnicoEl = document.getElementById('t-tecnico');
    if (!estadoEl || !tecnicoEl) return;
    const hasTecnico = tecnicoEl.value !== '';
    estadoEl.disabled = !hasTecnico;
    if (!hasTecnico) estadoEl.value = 'pendiente';
  },

  async saveNew() {
    const user = Session.getUser();
    const role = Session.getRole();
    const alertEl = document.getElementById('form-alert');
    const btn = document.getElementById('btn-save-ticket');

    const nombre = document.getElementById('t-nombre')?.value.trim();
    const tipo = document.getElementById('t-tipo')?.value;
    const descripcion = document.getElementById('t-descripcion')?.value.trim();

    if (!nombre || !tipo || !descripcion) {
      alertEl.innerHTML = `<div class="alert alert-error">Completa los campos obligatorios.</div>`;
      return;
    }

    let data = {
      nombre, tipo, descripcion,
      clienteId: user.id,
      clienteNombre: user.name,
      estado: 'pendiente'
    };

    // Assign tecnico based on role
    if (role.name === 'tecnico') {
      data.tecnicoAsignadoId = user.id;
      data.tecnicoAsignadoNombre = user.name;
      const estadoEl = document.getElementById('t-estado');
      if (estadoEl) data.estado = estadoEl.value || 'en_proceso';
    } else if (role.name === 'admin') {
      const tecnicoEl = document.getElementById('t-tecnico');
      const estadoEl = document.getElementById('t-estado');
      if (tecnicoEl && tecnicoEl.value) {
        const selected = tecnicoEl.options[tecnicoEl.selectedIndex];
        data.tecnicoAsignadoId = parseInt(tecnicoEl.value);
        data.tecnicoAsignadoNombre = selected.dataset.nombre;
        data.estado = estadoEl?.value || 'asignado';
      }
    }

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Guardando...`;

    try {
      await DataAPI.createTicket(data);
      showToast('Ticket creado exitosamente ✓');
      Router.navigate('tickets');
    } catch (err) {
      alertEl.innerHTML = `<div class="alert alert-error">Error al crear el ticket.</div>`;
      btn.disabled = false;
      btn.textContent = 'Guardar Ticket';
    }
  },

  // ─── EDIT MODAL ──────────────────────────────────────────────────────────

  async openEditModal(id) {
    const ticket = await DataAPI.getTicketById(id);
    const role = Session.getRole();

    // Refresh tecnicos
    this._tecnicos = await DataAPI.getTecnicos();

    const formHTML = await this._buildFormHTML(ticket);

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'edit-modal';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <span class="modal-title">Editar Ticket #${ticket.id}</span>
          <button class="modal-close" onclick="document.getElementById('edit-modal').remove()">✕</button>
        </div>
        <div class="modal-body">
          <div id="edit-alert"></div>
          ${formHTML}
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="document.getElementById('edit-modal').remove()">Cancelar</button>
          <button class="btn btn-primary" id="btn-update-ticket" onclick="TicketsModule.saveEdit(${ticket.id})">
            Guardar Cambios
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  },

  async saveEdit(id) {
    const role = Session.getRole();
    const alertEl = document.getElementById('edit-alert');
    const btn = document.getElementById('btn-update-ticket');

    const nombre = document.getElementById('t-nombre')?.value.trim();
    const tipo = document.getElementById('t-tipo')?.value;
    const descripcion = document.getElementById('t-descripcion')?.value.trim();

    if (!nombre || !tipo || !descripcion) {
      alertEl.innerHTML = `<div class="alert alert-error">Completa los campos obligatorios.</div>`;
      return;
    }

    let data = { nombre, tipo, descripcion };

    if (role.name === 'admin') {
      const tecnicoEl = document.getElementById('t-tecnico');
      const estadoEl = document.getElementById('t-estado');
      if (tecnicoEl) {
        if (tecnicoEl.value) {
          const selected = tecnicoEl.options[tecnicoEl.selectedIndex];
          data.tecnicoAsignadoId = parseInt(tecnicoEl.value);
          data.tecnicoAsignadoNombre = selected.dataset.nombre;
        } else {
          data.tecnicoAsignadoId = null;
          data.tecnicoAsignadoNombre = null;
        }
      }
      if (estadoEl && !estadoEl.disabled) data.estado = estadoEl.value;
    } else if (role.name === 'tecnico') {
      const estadoEl = document.getElementById('t-estado');
      if (estadoEl) data.estado = estadoEl.value;
    }

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Guardando...`;

    try {
      await DataAPI.updateTicket(id, data);
      document.getElementById('edit-modal')?.remove();
      showToast('Ticket actualizado ✓');
      await this._loadAndRender();
    } catch (err) {
      alertEl.innerHTML = `<div class="alert alert-error">Error al actualizar.</div>`;
      btn.disabled = false;
      btn.textContent = 'Guardar Cambios';
    }
  },

  // ─── DELETE ──────────────────────────────────────────────────────────────

  deleteTicket(id) {
    confirm(`¿Eliminar el ticket #${id}? Esta acción no se puede deshacer.`, async () => {
      try {
        await DataAPI.deleteTicket(id);
        showToast('Ticket eliminado');
        await this._loadAndRender();
      } catch {
        showToast('Error al eliminar', 'error');
      }
    });
  }
};
