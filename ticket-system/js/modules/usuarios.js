// js/modules/usuarios.js

const UsuariosModule = {
  async render(container) {
    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Usuarios</h1>
          <p class="page-subtitle">Gestión de usuarios del sistema</p>
        </div>
      </div>
      <div class="table-wrapper" id="users-table">
        <div style="padding:2rem;text-align:center"><span class="spinner"></span></div>
      </div>
    `;

    try {
      const [users, roles] = await Promise.all([AuthAPI.getUsers(), AuthAPI.getRoles()]);
      const rolesMap = {};
      roles.forEach(r => rolesMap[r.id] = r);
      this._renderTable(users, rolesMap);
    } catch (err) {
      document.getElementById('users-table').innerHTML =
        `<div class="alert alert-error" style="margin:1rem">Error al cargar usuarios.</div>`;
    }
  },

  _renderTable(users, rolesMap) {
    const container = document.getElementById('users-table');
    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Rol</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td><code style="color:var(--accent);font-size:.8rem">${u.id}</code></td>
              <td>
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="user-avatar" style="width:28px;height:28px;font-size:.7rem">${initials(u.name)}</div>
                  <span style="color:var(--text);font-weight:500">${u.name}</span>
                </div>
              </td>
              <td>${u.email}</td>
              <td>${roleBadge(rolesMap[u.roleId]?.name || 'cliente')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }
};
