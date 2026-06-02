// js/middleware/router.js
// SPA Router with role-based route protection

const ROUTES = {
  login:           { view: 'login',     auth: false, roles: [] },
  register:        { view: 'register',  auth: false, roles: [] },
  dashboard:       { view: 'dashboard', auth: true,  roles: ['admin', 'tecnico', 'cliente'] },
  tickets:         { view: 'tickets',   auth: true,  roles: ['admin', 'tecnico', 'cliente'] },
  'tickets/new':   { view: 'ticket-form', auth: true, roles: ['admin', 'tecnico', 'cliente'] },
  'admin/usuarios':{ view: 'usuarios',  auth: true,  roles: ['admin'] },
  'admin/tecnicos':{ view: 'tecnicos',  auth: true,  roles: ['admin'] },
  denied:          { view: 'denied',    auth: false, roles: [] }
};

const Router = {
  currentRoute: null,

  navigate(route, params = {}) {
    const config = ROUTES[route];
    if (!config) {
      console.error('Ruta no encontrada:', route);
      return;
    }

    // Auth check
    if (config.auth && !Session.isLoggedIn()) {
      this._render('login', {});
      this.currentRoute = 'login';
      this._highlightNav('login');
      return;
    }

    // Role check
    if (config.roles.length > 0) {
      const userRole = Session.getRole()?.name;
      if (!config.roles.includes(userRole)) {
        this._render('denied', { attemptedRole: config.roles[0] });
        this.currentRoute = 'denied';
        return;
      }
    }

    // If already logged in and tries to go to login/register
    if (!config.auth && Session.isLoggedIn() && (route === 'login' || route === 'register')) {
      this.navigate('dashboard');
      return;
    }

    this.currentRoute = route;
    this._render(config.view, params);
    this._highlightNav(route);

    // Show/hide app shell
    const loggedIn = Session.isLoggedIn();
    const navbar = document.getElementById('main-navbar');
    const sidebar = document.getElementById('sidebar');
    if (navbar) navbar.classList.toggle('hidden', !loggedIn);
    if (sidebar) sidebar.classList.toggle('hidden', !loggedIn);
  },

  _render(view, params) {
    const container = document.getElementById('page-content');
    if (!container) return;

    const views = {
      login:       () => AuthModule.renderLogin(container),
      register:    () => AuthModule.renderRegister(container),
      dashboard:   () => DashboardModule.render(container),
      tickets:     () => TicketsModule.render(container, params),
      'ticket-form': () => TicketsModule.renderForm(container, params),
      usuarios:    () => UsuariosModule.render(container),
      tecnicos:    () => TecnicosModule.render(container),
      denied:      () => this._renderDenied(container)
    };

    if (views[view]) views[view]();
  },

  _renderDenied(container) {
    container.innerHTML = `
      <div class="denied-page">
        <div>
          <div class="denied-code">403</div>
          <h2 style="margin-top:1rem;font-size:1.3rem;">Acceso Denegado</h2>
          <p style="color:var(--text2);margin-top:.5rem;font-size:.9rem;">No tienes permisos para acceder a esta sección.</p>
          <button class="btn btn-secondary" style="margin-top:1.5rem;" onclick="Router.navigate('dashboard')">
            ← Volver al inicio
          </button>
        </div>
      </div>
    `;
  },

  _highlightNav(route) {
    document.querySelectorAll('.nav-link').forEach(el => {
      el.classList.toggle('active', el.dataset.route === route);
    });
  }
};
