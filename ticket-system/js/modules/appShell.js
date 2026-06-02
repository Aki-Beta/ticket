// js/modules/appShell.js

const AppShell = {
  render() {
    const user = Session.getUser();
    const role = Session.getRole();
    if (!user || !role) return;

    document.getElementById('main-navbar').classList.remove('hidden');
    document.getElementById('sidebar').classList.remove('hidden');

    // Navbar user info
    document.getElementById('navbar-user').innerHTML = `
      <div class="user-pill">
        <div class="user-avatar">${initials(user.name)}</div>
        <span style="color:var(--text);font-weight:500">${user.name}</span>
        ${roleBadge(role.name)}
      </div>
      <button class="btn btn-secondary btn-sm" onclick="AuthModule.logout()">Salir</button>
    `;

    // Sidebar navigation based on role
    this._renderSidebar(role.name);
  },

  renderPublic() {
    document.getElementById('main-navbar').classList.add('hidden');
    document.getElementById('sidebar').classList.add('hidden');
  },

  _renderSidebar(roleName) {
    const nav = document.getElementById('sidebar-nav');
    let links = [];

    // Common links
    links.push({ route: 'dashboard', icon: '◈', label: 'Dashboard' });
    links.push({ route: 'tickets', icon: '◉', label: 'Tickets' });

    // Admin only
    if (roleName === 'admin') {
      links.push({ route: 'admin/usuarios', icon: '◎', label: 'Usuarios' });
      links.push({ route: 'admin/tecnicos', icon: '◐', label: 'Técnicos' });
    }

    nav.innerHTML = links.map(link => `
      <li>
        <button class="nav-link" data-route="${link.route}" onclick="Router.navigate('${link.route}')">
          <span class="nav-icon">${link.icon}</span>
          ${link.label}
        </button>
      </li>
    `).join('');
  }
};
