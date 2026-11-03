// ===========================
// ARMÓNICA — Panel Admin
// ===========================

const API_URL = 'https://armonica-backend.onrender.com';

// Protección: si no hay token, redirigir al login
const token = localStorage.getItem('token_armonica');
if (!token) {
  window.location.href = 'login.html';
}

let citaIdAEliminar = null;

// ===========================
// MENSAJE TOAST
// ===========================

function mostrarMensaje(texto, tipo = 'success') {
  let msgDiv = document.getElementById('mensajeAdmin');
  if (!msgDiv) {
    msgDiv = document.createElement('div');
    msgDiv.id = 'mensajeAdmin';
    msgDiv.style.cssText = 'position:fixed; top:80px; right:24px; z-index:9999; min-width:280px;';
    document.body.appendChild(msgDiv);
  }
  msgDiv.innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible shadow" role="alert" style="border-radius:12px;">
      <i class="bi bi-${tipo === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>${texto}
    </div>`;
  setTimeout(() => { msgDiv.innerHTML = ''; }, 4000);
}

// ===========================
// CERRAR SESIÓN
// ===========================

document.getElementById('btnLogout').addEventListener('click', () => {
  localStorage.removeItem('token_armonica');
  window.location.href = 'login.html';
});

// ===========================
// CARGAR CITAS
// ===========================

async function cargarCitas() {
  try {
    const response = await fetch(`${API_URL}/api/citas`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.status === 401) {
      localStorage.removeItem('token_armonica');
      window.location.href = 'login.html';
      return;
    }

    const data = await response.json();
    const citas = data.citas || data;
    renderizarCitas(citas);
    actualizarEstadisticas(citas);

  } catch (error) {
    mostrarMensaje('Error al cargar las citas', 'danger');
  }
}

// ===========================
// COLOR POR ESTADO (solo texto)
// ===========================

function colorEstado(estado) {
  if (estado === 'confirmada') return 'color:#198754; font-weight:600;';
  if (estado === 'cancelada')  return 'color:#dc3545; font-weight:600;';
  return 'color:#856404; font-weight:600;';
}

function colorearSelect(select) {
  select.style.cssText = `min-width:130px; ${colorEstado(select.value)}`;
}

// ===========================
// RENDERIZAR TABLA
// ===========================

function renderizarCitas(citas) {
  const tbody = document.getElementById('tablaCitas');

  if (citas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No hay citas registradas</td></tr>';
    return;
  }

  tbody.innerHTML = citas.map(cita => `
    <tr>
      <td>${cita.id}</td>
      <td>${cita.nombre} ${cita.apellido}</td>
      <td>${cita.correo}</td>
      <td>${cita.telefono}</td>
      <td>${cita.procedimiento}</td>
      <td>${new Date(cita.fecha_solicitud).toLocaleDateString('es-CO')}</td>
      <td>
        <select class="form-select form-select-sm"
          onchange="cambiarEstado(${cita.id}, this.value); colorearSelect(this)"
          style="min-width:130px; ${colorEstado(cita.estado)}">
          <option value="pendiente"  ${cita.estado === 'pendiente'  ? 'selected' : ''}>Pendiente</option>
          <option value="confirmada" ${cita.estado === 'confirmada' ? 'selected' : ''}>Confirmada</option>
          <option value="cancelada"  ${cita.estado === 'cancelada'  ? 'selected' : ''}>Cancelada</option>
        </select>
      </td>
      <td class="text-center">
        <button class="btn btn-sm" style="color:#dc3545;" onclick="eliminarCita(${cita.id}, '${cita.nombre} ${cita.apellido}')">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// ===========================
// ESTADÍSTICAS
// ===========================

function actualizarEstadisticas(citas) {
  document.getElementById('totalCitas').textContent = citas.length;
  document.getElementById('citasPendientes').textContent = citas.filter(c => c.estado === 'pendiente').length;
  document.getElementById('citasConfirmadas').textContent = citas.filter(c => c.estado === 'confirmada').length;
}

// ===========================
// CAMBIAR ESTADO
// ===========================

async function cambiarEstado(id, nuevoEstado) {
  try {
    const response = await fetch(`${API_URL}/api/citas/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ estado: nuevoEstado })
    });

    if (!response.ok) {
      mostrarMensaje('Error al cambiar el estado', 'danger');
      cargarCitas();
      return;
    }

    cargarCitas();

  } catch (error) {
    mostrarMensaje('Error de conexión', 'danger');
  }
}

// ===========================
// ELIMINAR CITA (Modal)
// ===========================

function eliminarCita(id, nombreCompleto) {
  citaIdAEliminar = id;
  document.getElementById('nombreModalEliminar').textContent = nombreCompleto;
  const modal = new bootstrap.Modal(document.getElementById('modalEliminar'));
  modal.show();
}

document.getElementById('btnConfirmarEliminar').addEventListener('click', async () => {
  if (!citaIdAEliminar) return;

  try {
    const response = await fetch(`${API_URL}/api/citas/${citaIdAEliminar}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    bootstrap.Modal.getInstance(document.getElementById('modalEliminar')).hide();

    if (!response.ok) {
      mostrarMensaje('Error al eliminar la cita', 'danger');
      return;
    }

    mostrarMensaje('Cita eliminada correctamente 🌸', 'success');
    cargarCitas();

  } catch (error) {
    mostrarMensaje('Error de conexión', 'danger');
  } finally {
    citaIdAEliminar = null;
  }
});

// ===========================
// INICIAR
// ===========================

cargarCitas();