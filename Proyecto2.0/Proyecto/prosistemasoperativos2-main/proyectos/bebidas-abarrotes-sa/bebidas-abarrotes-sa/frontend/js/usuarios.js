let usuarios = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarUsuarios();
});

function obtenerToken() {
    return localStorage.getItem("token");
}

function obtenerElemento(id) {
    return document.getElementById(id);
}

function limpiarFormulario() {
    obtenerElemento("usuario").value = "";
    obtenerElemento("password").value = "";
    obtenerElemento("rol").value = "";
}

function validarUsuario(usuario, password, rol, requierePassword = true) {
    const rolesPermitidos = ["admin", "ventas", "inventario", "finanzas"];

    if (!usuario.trim()) {
        alert("Ingrese el nombre de usuario.");
        return false;
    }

    if (requierePassword && !password.trim()) {
        alert("Ingrese la contraseña.");
        return false;
    }

    if (!rol.trim()) {
        alert("Seleccione un rol.");
        return false;
    }

    if (!rolesPermitidos.includes(rol.trim().toLowerCase())) {
        alert("Rol inválido. Use: admin, ventas, inventario o finanzas.");
        return false;
    }

    return true;
}

async function requestApi(url, options = {}) {
    const token = obtenerToken();

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: token,
            ...(options.headers || {})
        }
    });

    let data = null;

    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const mensaje = data?.error || data?.mensaje || "Error en la operación.";
        throw new Error(mensaje);
    }

    return data;
}

async function cargarUsuarios() {
    try {
        usuarios = await requestApi("/api/usuarios");

        if (!Array.isArray(usuarios)) {
            usuarios = [];
        }

        actualizarIndicadores(usuarios);
        renderizarUsuarios(usuarios);
    } catch (error) {
        console.error("Error cargando usuarios:", error);
        alert("No se pudieron cargar los usuarios.");
    }
}

function actualizarIndicadores(listaUsuarios) {
    obtenerElemento("totalUsuarios").textContent = listaUsuarios.length;
}

function renderizarUsuarios(listaUsuarios) {
    const tabla = obtenerElemento("tablaUsuarios");
    tabla.innerHTML = "";

    if (listaUsuarios.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="4">No hay usuarios registrados.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    listaUsuarios.forEach((usuario) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${usuario.id}</td>
            <td>${usuario.usuario}</td>
            <td>${usuario.rol}</td>
            <td>
                <button class="btn btn-primary" onclick="editarUsuario(${usuario.id})">
                    Editar
                </button>
                <button class="btn btn-danger" onclick="eliminarUsuario(${usuario.id})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

async function agregarUsuario() {
    const usuario = obtenerElemento("usuario").value.trim();
    const password = obtenerElemento("password").value.trim();
    const rol = obtenerElemento("rol").value.trim();

    if (!validarUsuario(usuario, password, rol, true)) {
        return;
    }

    try {
        await requestApi("/api/usuarios", {
            method: "POST",
            body: JSON.stringify({
                usuario,
                password,
                rol
            })
        });

        limpiarFormulario();
        await cargarUsuarios();
        alert("Usuario agregado correctamente.");
    } catch (error) {
        console.error("Error agregando usuario:", error);
        alert(error.message);
    }
}

async function editarUsuario(id) {
    const usuarioActual = usuarios.find((item) => Number(item.id) === Number(id));

    if (!usuarioActual) {
        alert("Usuario no encontrado.");
        return;
    }

    const nuevoUsuario = prompt("Usuario:", usuarioActual.usuario);

    if (nuevoUsuario === null) {
        return;
    }

    const rolesPermitidos = ["admin", "ventas", "inventario", "finanzas"];

    const nuevoRol = prompt(
        "Rol permitido: admin, ventas, inventario, finanzas",
        usuarioActual.rol
    );

    if (nuevoRol === null) {
        return;
    }

    const rolNormalizado = nuevoRol.trim().toLowerCase();

    if (!rolesPermitidos.includes(rolNormalizado)) {
        alert("Rol inválido. Use: admin, ventas, inventario o finanzas.");
        return;
    }

    if (!validarUsuario(nuevoUsuario, "", rolNormalizado, false)) {
        return;
    }

    try {
        await requestApi(`/api/usuarios/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                usuario: nuevoUsuario.trim(),
                rol: rolNormalizado
            })
        });

        await cargarUsuarios();
        alert("Usuario actualizado correctamente.");
    } catch (error) {
        console.error("Error editando usuario:", error);
        alert(error.message);
    }
}

async function eliminarUsuario(id) {
    const usuarioActual = usuarios.find((item) => Number(item.id) === Number(id));
    const nombreUsuario = usuarioActual ? usuarioActual.usuario : "este usuario";

    const confirmado = confirm(`¿Desea eliminar ${nombreUsuario}?`);

    if (!confirmado) {
        return;
    }

    try {
        await requestApi(`/api/usuarios/${id}`, {
            method: "DELETE"
        });

        await cargarUsuarios();
        alert("Usuario eliminado correctamente.");
    } catch (error) {
        console.error("Error eliminando usuario:", error);
        alert(error.message);
    }
}

function filtrarUsuarios() {
    const filtro = obtenerElemento("buscarUsuario").value.trim().toLowerCase();

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const nombre = String(usuario.usuario || "").toLowerCase();
        const rol = String(usuario.rol || "").toLowerCase();

        return nombre.includes(filtro) || rol.includes(filtro);
    });

    renderizarUsuarios(usuariosFiltrados);
}