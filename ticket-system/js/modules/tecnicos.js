// js/modules/tecnicos.js

const TecnicosModule = {
  async render(container) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Técnicos</h1>
          <p class="page-subtitle">Técnicos disponibles para asignación</p>
        </div>
        <button class="btn btn-primary" onclick="TecnicosModule.openAddModal()">+ Agregar Técnico</button>
      </div>
      <div class="table-wrapper" id="tec-table">
        <div style="padding:2rem;text-align:center"><span class="spinner"></span></div>
      </div>
    `;

    await this._load();
  },

  async _load() {
    try {
      const tecnicos = await DataAPI.getTecnicos();
      this._renderTable(tecnicos);
    } catch {
      document.getElementById('tec-table').innerHTML =
        `<div class="alert alert-error" style="margin:1rem">Error al cargar técnicos.</div>`;
    }
  },

  _renderTable(tecnicos) {
    const container = document.getElementById('tec-table');
    if (!tecnicos.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">🔧</div><div class="empty-text">No hay técnicos registrados.</div></div>`;
      return;
    }
    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${tecnicos.map(t => `
            <tr>
              <td><code style="color:var(--accent2);font-size:.8rem">${t.id}</code></td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="user-avatar" style="width:28px;height:28px;font-size:.7rem;background:linear-gradient(135deg,var(--accent2),var(--accent))">${initials(t.nombre)}</div>
                  <span style="color:var(--text);font-weight:500">${t.nombre}</span>
                </div>
              </td>
              <td>${t.email}</td>
              <td>
                <button class="btn btn-danger btn-sm" onclick="TecnicosModule.removeTecnico(${t.id}, '${t.nombre}')">
                  🗑️ Eliminar
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  },

  openAddModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'add-tec-modal';
    overlay.innerHTML = `
      <div class="modal" style="max-width:420px">
        <div class="modal-header">
          <span class="modal-title">Agregar Técnico</span>
          <button class="modal-close" onclick="document.getElementById('add-tec-modal').remove()">✕</button>
        </div>
        <div class="modal-body">
          <p style="color:var(--text2);font-size:.85rem;margin-bottom:1rem">
            El técnico debe existir como usuario con rol "Técnico" en el sistema de autenticación.
          </p>
          <div id="add-tec-alert"></div>
          <div class="form-group">
            <label class="form-label">ID de Usuario (del auth-server)</label>
            <input type="number" id="tec-id" class="form-control" placeholder="Ej: 2">
          </div>
          <div class="form-group">
            <label class="form-label">Nombre</label>
            <input type="text" id="tec-nombre" class="form-control" placeholder="Nombre completo">
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" id="tec-email" class="form-control" placeholder="correo@empresa.com">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="document.getElementById('add-tec-modal').remove()">Cancelar</button>
          <button class="btn btn-primary" id="btn-add-tec" onclick="TecnicosModule.addTecnico()">Agregar</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  },

  async addTecnico() {
    const id = parseInt(document.getElementById('tec-id')?.value);
    const nombre = document.getElementById('tec-nombre')?.value.trim();
    const email = document.getElementById('tec-email')?.value.trim();
    const alertEl = document.getElementById('add-tec-alert');
    const btn = document.getElementById('btn-add-tec');

    if (!id || !nombre || !email) {
      alertEl.innerHTML = `<div class="alert alert-error">Completa todos los campos.</div>`;
      return;
    }

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>`;

    try {
      await DataAPI.addTecnico({ id, nombre, email });
      document.getElementById('add-tec-modal')?.remove();
      showToast('Técnico agregado ✓');
      await this._load();
    } catch {
      alertEl.innerHTML = `<div class="alert alert-error">Error al agregar técnico.</div>`;
      btn.disabled = false;
      btn.textContent = 'Agregar';
    }
  },

  removeTecnico(id, nombre) {
    confirm(`¿Eliminar al técnico "${nombre}" de la lista? Esto no elimina su cuenta de usuario.`, async () => {
      try {
        await DataAPI.removeTecnico(id);
        showToast('Técnico eliminado');
        await this._load();
      } catch {
        showToast('Error al eliminar', 'error');
      }
    });
  }
};
