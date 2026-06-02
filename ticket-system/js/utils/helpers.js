// js/utils/helpers.js

function showToast(message, type = 'success') {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.style.cssText = `
    position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);
    background:var(--bg2);border:1px solid var(--border);
    padding:10px 20px;border-radius:10px;font-size:.875rem;
    z-index:9999;box-shadow:var(--shadow);
    animation:slideUp .2s ease;color:${type === 'error' ? 'var(--danger)' : type === 'success' ? 'var(--success)' : 'var(--text)'}
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function formatDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusLabel(status) {
  const map = {
    en_proceso: 'En Proceso',
    asignado: 'Asignado',
    solucionado: 'Solucionado',
    pendiente: 'Pendiente',
    cerrado: 'Cerrado'
  };
  return map[status] || status;
}

function statusBadge(status) {
  return `<span class="status-badge status-${status}">${statusLabel(status)}</span>`;
}

function tipoLabel(tipo) {
  const map = { incidente: 'Incidente', requerimiento: 'Requerimiento', soporte: 'Soporte' };
  return map[tipo] || tipo;
}

function roleBadge(roleName) {
  return `<span class="role-badge ${roleName}">${roleName.charAt(0).toUpperCase() + roleName.slice(1)}</span>`;
}

function initials(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function el(tag, attrs = {}, ...children) {
  const element = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') element.className = v;
    else if (k === 'style') element.style.cssText = v;
    else element[k] = v;
  });
  children.forEach(child => {
    if (typeof child === 'string') element.insertAdjacentHTML('beforeend', child);
    else if (child) element.appendChild(child);
  });
  return element;
}

function confirm(message, onConfirm) {
  // Simple inline confirm modal
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" style="max-width:380px">
      <div class="modal-header">
        <span class="modal-title">Confirmar acción</span>
      </div>
      <div class="modal-body">
        <p style="color:var(--text2);font-size:.9rem;">${message}</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" id="conf-cancel">Cancelar</button>
        <button class="btn btn-danger" id="conf-ok">Confirmar</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.querySelector('#conf-cancel').onclick = () => overlay.remove();
  overlay.querySelector('#conf-ok').onclick = () => { onConfirm(); overlay.remove(); };
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
}
