// Set the verified HTTPS Learning Hub login URL here when public hosting is ready.
const publicHubLogin = null;
const localPreview = ['127.0.0.1','localhost'].includes(location.hostname);
const hubLogin = publicHubLogin || (localPreview ? 'http://127.0.0.1:8040/' : null);
if (hubLogin) {
  const status = document.getElementById('hub-status');
  const description = document.createElement('p');
  description.textContent = 'Continúa a Learning Hub e inicia sesión con tu cuenta de estudiante.';
  const link = document.createElement('a');
  link.className = 'primary';
  link.href = hubLogin;
  link.textContent = 'Iniciar sesión en Learning Hub →';
  status.replaceChildren(description, link);
}
