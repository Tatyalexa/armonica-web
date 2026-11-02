// ===========================
// ARMÓNICA — Login Admin
// ===========================

const API_URL = 'https://armonica-backend.onrender.com';

// Si ya hay token válido, ir directo al panel
if (localStorage.getItem('token_armonica')) {
  window.location.href = 'index.html';
}

const btnLogin = document.getElementById('btnLogin');
const inputUsuario = document.getElementById('inputUsuario');
const inputPassword = document.getElementById('inputPassword');
const errorLogin = document.getElementById('error-login');

btnLogin.addEventListener('click', async () => {
  const usuario = inputUsuario.value.trim();
  const password = inputPassword.value.trim();

  // Limpiar errores anteriores
  errorLogin.textContent = '';

  if (!usuario || !password) {
    errorLogin.textContent = 'Por favor completa todos los campos';
    return;
  }

  btnLogin.disabled = true;
  btnLogin.innerHTML = '<i class="bi bi-hourglass me-2"></i>Ingresando...';

  try {
    const response = await fetch(`${API_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      errorLogin.textContent = data.error || 'Credenciales incorrectas';
      return;
    }

    // Guardar token y redirigir al panel
    localStorage.setItem('token_armonica', data.token);
    window.location.href = 'index.html';

  } catch (error) {
    errorLogin.textContent = 'Error de conexión. Verifica que el servidor esté activo.';
  } finally {
    btnLogin.disabled = false;
    btnLogin.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i>Iniciar sesión';
  }
});