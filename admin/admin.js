const API_URL = 'http://localhost:3000';

let citaIdAEliminar = null;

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

window.addEventListener('load', () => {
    const token = localStorage.getItem('token_armonica');
    if (token) {
        mostrarPanel();
        cargarCitas();
    }

    document.getElementById('btnLogin').addEventListener('click', async () => {
        const usuario = document.getElementById('inputUsuario').value.trim();
        const password = document.getElementById('inputPassword').value.trim();

        document.getElementById('error-usuario').textContent = '';
        document.getElementById('error-password').textContent = '';
        document.getElementById('error-login').textContent = '';

        if (!usuario) {
            document.getElementById('error-usuario').textContent = 'El usuario es obligatorio';
            return;
        }
        if (!password) {
            document.getElementById('error-password').textContent = 'La contraseña es obligatoria';
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario, password })
            });

            const data = await response.json();

            if (!response.ok) {
                document.getElementById('error-login').textContent = data.error || 'Credenciales incorrectas';
                return;
            }

            localStorage.setItem('token_armonica', data.token);
            mostrarPanel();
            cargarCitas();

        } catch (error) {
            document.getElementById('error-login').textContent = 'Error de conexión. Intenta de nuevo.';
        }
    });

    document.getElementById('btnLogout').addEventListener('click', () => {
        localStorage.removeItem('token_armonica');
        document.getElementById('panelContainer').style.display = 'none';
        document.getElementById('loginContainer').style.display = 'flex';
        document.getElementById('inputUsuario').value = '';
        document.getElementById('inputPassword').value = '';
    });

    document.getElementById('btnConfirmarEliminar').addEventListener('click', async () => {
        if (!citaIdAEliminar) return;

        const modal = bootstrap.Modal.getInstance(document.getElementById('modalEliminar'));
        modal.hide();

        const token = localStorage.getItem('token_armonica');
        try {
            const response = await fetch(`${API_URL}/api/citas/${citaIdAEliminar}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                mostrarMensaje('Error al eliminar la cita', 'danger');
                return;
            }

            citaIdAEliminar = null;
            cargarCitas();
            mostrarMensaje('Cita eliminada correctamente 🌸');

        } catch (error) {
            mostrarMensaje('Error de conexión al intentar eliminar', 'danger');
        }
    });
});

function mostrarPanel() {
    document.getElementById('loginContainer').style.display = 'none';
    document.getElementById('panelContainer').style.display = 'block';
}

async function cargarCitas() {
    const token = localStorage.getItem('token_armonica');
    try {
        const response = await fetch(`${API_URL}/api/citas`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            document.getElementById('tablaCitas').innerHTML =
                '<tr><td colspan="8" class="text-center text-danger">Error al cargar las citas</td></tr>';
            return;
        }

        const data = await response.json();
        const citas = data.citas;

        document.getElementById('totalCitas').textContent = citas.length;
        document.getElementById('citasPendientes').textContent =
            citas.filter(c => c.estado === 'pendiente').length;
        document.getElementById('citasConfirmadas').textContent =
            citas.filter(c => c.estado === 'confirmada').length;

        if (citas.length === 0) {
            document.getElementById('tablaCitas').innerHTML =
                '<tr><td colspan="8" class="text-center text-muted">No hay citas registradas</td></tr>';
            return;
        }

        document.getElementById('tablaCitas').innerHTML = citas.map(cita => `
            <tr>
                <td>${cita.id}</td>
                <td>${cita.nombre} ${cita.apellido}</td>
                <td>${cita.correo}</td>
                <td>${cita.telefono}</td>
                <td>${cita.procedimiento}</td>
                <td>${new Date(cita.fecha_solicitud).toLocaleDateString('es-CO')}</td>
                <td>
                    <select class="form-select form-select-sm" onchange="cambiarEstado(${cita.id}, this.value)">
                        <option value="pendiente" ${cita.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                        <option value="confirmada" ${cita.estado === 'confirmada' ? 'selected' : ''}>Confirmada</option>
                        <option value="cancelada" ${cita.estado === 'cancelada' ? 'selected' : ''}>Cancelada</option>
                    </select>
                </td>
                <td class="text-center">
                    <button class="btn btn-danger btn-sm" onclick="eliminarCita(${cita.id}, '${cita.nombre} ${cita.apellido}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        document.getElementById('tablaCitas').innerHTML =
            '<tr><td colspan="8" class="text-center text-danger">Error de conexión</td></tr>';
    }
}

async function cambiarEstado(id, nuevoEstado) {
    const token = localStorage.getItem('token_armonica');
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
            mostrarMensaje('Error al actualizar el estado', 'danger');
            cargarCitas();
        }

    } catch (error) {
        mostrarMensaje('Error de conexión al actualizar estado', 'danger');
    }
}

function eliminarCita(id, nombreCompleto) {
    citaIdAEliminar = id;
    document.getElementById('nombreModalEliminar').textContent = nombreCompleto;
    const modal = new bootstrap.Modal(document.getElementById('modalEliminar'));
    modal.show();
}