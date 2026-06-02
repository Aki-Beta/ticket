// js/modules/auth.js

const AuthModule = {
  renderLogin(container) {
    container.innerHTML = `
      <div class="auth-page">
        <div class="auth-card">
          <div class="auth-logo">⬡ TechTickets</div>
          <p class="auth-subtitle">Sistema de Gestión de Soporte Técnico</p>

          <div class="auth-tabs">
            <button class="auth-tab active" id="tab-login" onclick="AuthModule._switchTab('login')">Iniciar Sesión</button>
            <button class="auth-tab" id="tab-reg" onclick="Router.navigate('register')">Registrarse</button>
          </div>

          <div id="auth-alert"></div>

          <div class="form-group">
            <label class="form-label">Correo electrónico</label>
            <input type="email" id="login-email" class="form-control" placeholder="usuario@empresa.com">
          </div>
          <div class="form-group">
            <label class="form-label">Contraseña</label>
            <input type="password" id="login-password" class="form-control" placeholder="••••••••">
          </div>

          <button class="btn btn-primary btn-full" id="btn-login" onclick="AuthModule.login()">
            Ingresar
          </button>

          <div style="margin-top:1.5rem;padding-top:1rem;border-top:1px solid var(--border);">
            <p style="font-size:0.75rem;color:var(--text3);margin-bottom:0.5rem;">Cuentas de prueba:</p>
            <div style="display:flex;flex-direction:column;gap:4px;">
              <code style="font-size:0.72rem;color:var(--text3);">admin@soporte.com / admin123 (Admin)</code>
              <code style="font-size:0.72rem;color:var(--text3);">carlos@soporte.com / tecnico123 (Técnico)</code>
              <code style="font-size:0.72rem;color:var(--text3);">laura@soporte.com / tecnico123 (Técnico)</code>
            </div>
          </div>
        </div>
      </div>
    `;

    // Enter key handler
    document.getElementById('login-password').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') AuthModule.login();
    });
  },

  renderRegister(container) {
    container.innerHTML = `
      <div class="auth-page">
        <div class="auth-card">
          <div class="auth-logo">⬡ TechTickets</div>
          <p class="auth-subtitle">Crear cuenta de Cliente</p>

          <div class="auth-tabs">
            <button class="auth-tab" onclick="Router.navigate('login')">Iniciar Sesión</button>
            <button class="auth-tab active" id="tab-reg">Registrarse</button>
          </div>

          <div id="auth-alert"></div>

          <div class="form-group">
            <label class="form-label">Nombre completo</label>
            <input type="text" id="reg-name" class="form-control" placeholder="Tu nombre">
          </div>
          <div class="form-group">
            <label class="form-label">Correo electrónico</label>
            <input type="email" id="reg-email" class="form-control" placeholder="correo@ejemplo.com">
          </div>
          <div class="form-group">
            <label class="form-label">Contraseña</label>
            <input type="password" id="reg-password" class="form-control" placeholder="Mínimo 6 caracteres">
          </div>
          <div class="form-group">
            <label class="form-label">Confirmar contraseña</label>
            <input type="password" id="reg-password2" class="form-control" placeholder="Repite tu contraseña">
          </div>

          <button class="btn btn-primary btn-full" id="btn-register" onclick="AuthModule.register()">
            Crear cuenta
          </button>
          <button class="btn btn-secondary btn-full" style="margin-top:8px" onclick="Router.navigate('login')">
            ← Volver
          </button>
        </div>
      </div>
    `;
  },

  async login() {
    const email = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    const alertEl = document.getElementById('auth-alert');
    const btn = document.getElementById('btn-login');

    if (!email || !password) {
      alertEl.innerHTML = `<div class="alert alert-error">Completa todos los campos.</div>`;
      return;
    }

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Ingresando...`;

    try {
      const user = await AuthAPI.login(email, password);
      if (!user) {
        alertEl.innerHTML = `<div class="alert alert-error">Credenciales incorrectas.</div>`;
        btn.disabled = false;
        btn.textContent = 'Ingresar';
        return;
      }

      const role = await AuthAPI.getRoleById(user.roleId);
      Session.set(user, role);
      AppShell.render();
      Router.navigate('dashboard');
      showToast(`Bienvenido, ${user.name} 👋`);
    } catch (err) {
      alertEl.innerHTML = `<div class="alert alert-error">Error de conexión. Verifica que json-server esté activo.</div>`;
      btn.disabled = false;
      btn.textContent = 'Ingresar';
    }
  },

  async register() {
    const name = document.getElementById('reg-name')?.value.trim();
    const email = document.getElementById('reg-email')?.value.trim();
    const password = document.getElementById('reg-password')?.value;
    const password2 = document.getElementById('reg-password2')?.value;
    const alertEl = document.getElementById('auth-alert');
    const btn = document.getElementById('btn-register');

    if (!name || !email || !password || !password2) {
      alertEl.innerHTML = `<div class="alert alert-error">Completa todos los campos.</div>`;
      return;
    }

    if (password.length < 6) {
      alertEl.innerHTML = `<div class="alert alert-error">La contraseña debe tener al menos 6 caracteres.</div>`;
      return;
    }

    if (password !== password2) {
      alertEl.innerHTML = `<div class="alert alert-error">Las contraseñas no coinciden.</div>`;
      return;
    }

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Creando cuenta...`;

    try {
      // Role cliente = id 3
      const newUser = await AuthAPI.register({
        name, email, password,
        roleId: 3,
        username: email.split('@')[0]
      });
      showToast('Cuenta creada. Inicia sesión.');
      Router.navigate('login');
    } catch (err) {
      alertEl.innerHTML = `<div class="alert alert-error">${err.message || 'Error al registrar.'}</div>`;
      btn.disabled = false;
      btn.textContent = 'Crear cuenta';
    }
  },

  logout() {
    confirm('¿Cerrar sesión?', () => {
      Session.clear();
      AppShell.renderPublic();
      Router.navigate('login');
    });
  },

  _switchTab(tab) {} // handled by Router.navigate
};
