// js/services/session.js
// Session management using localStorage + inactivity timeout

const SESSION_KEY = 'ticketapp_session';
const INACTIVITY_LIMIT = 5 * 60 * 1000; // 5 minutes in ms
let inactivityTimer = null;
let warningTimer = null;

const Session = {
  set(user, role) {
    const data = {
      user,
      role,
      loginAt: Date.now(),
      lastActivity: Date.now()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    this._resetInactivityTimer();
  },

  get() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  getUser() {
    return this.get()?.user || null;
  },

  getRole() {
    return this.get()?.role || null;
  },

  isLoggedIn() {
    return !!this.get();
  },

  isAdmin() {
    return this.getRole()?.name === 'admin';
  },

  isTecnico() {
    return this.getRole()?.name === 'tecnico';
  },

  isCliente() {
    return this.getRole()?.name === 'cliente';
  },

  clear() {
    localStorage.removeItem(SESSION_KEY);
    this._clearTimers();
  },

  _updateActivity() {
    const s = this.get();
    if (!s) return;
    s.lastActivity = Date.now();
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    this._resetInactivityTimer();
    // Hide warning if showing
    const warn = document.getElementById('inactivity-warning');
    if (warn) warn.classList.remove('show');
  },

  _resetInactivityTimer() {
    this._clearTimers();

    // Show warning at 4 minutes
    warningTimer = setTimeout(() => {
      const warn = document.getElementById('inactivity-warning');
      if (warn) warn.classList.add('show');
    }, INACTIVITY_LIMIT - 60000);

    // Logout at 5 minutes
    inactivityTimer = setTimeout(() => {
      this.clear();
      Router.navigate('login');
      showToast('Sesión cerrada por inactividad', 'error');
    }, INACTIVITY_LIMIT);
  },

  _clearTimers() {
    clearTimeout(inactivityTimer);
    clearTimeout(warningTimer);
    inactivityTimer = null;
    warningTimer = null;
  },

  startActivityListeners() {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(ev => {
      document.addEventListener(ev, () => {
        if (this.isLoggedIn()) this._updateActivity();
      }, { passive: true });
    });
  },

  initFromStorage() {
    if (this.isLoggedIn()) {
      this._resetInactivityTimer();
    }
  }
};
