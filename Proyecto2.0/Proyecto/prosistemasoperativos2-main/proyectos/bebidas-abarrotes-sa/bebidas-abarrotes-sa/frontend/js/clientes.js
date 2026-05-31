let clientes = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarClientes();
});

function obtenerToken() {
    return localStorage.getItem("token");
}

function obtenerElemento(id) {
    return document.getElementById(id);
}

function limpiarFormulario() {
    obtenerElemento("nombre").value = "";
    obtenerElemento("telefono").value = "";
    obtenerElemento("direccion").value = "";
}

function validarCliente(nombre, telefono, direccion) {
    const telefonoValido = /^[0-9]{8}$/.test(telefono.trim());

    if (!nombre.trim()) {
        alert("Ingrese el nombre del cliente.");
        return false;
    }

    if (!telefono.trim()) {
        alert("Ingrese el teléfono del cliente.");
        return false;
    }

    if (!telefonoValido) {
        alert("Ingrese un teléfono válido de 8 dígitos.");
        return false;
    }

    if (!direccion.trim()) {
        alert("Ingrese la dirección del cliente.");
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

async function cargarClientes() {
    try {
        clientes = await requestApi("/api/clientes");

        if (!Array.isArray(clientes)) {
            clientes = [];
        }

        actualizarIndicadores(clientes);
        renderizarClientes(clientes);
    } catch (error) {
        console.error("Error cargando clientes:", error);
        alert(error.message);
    }
}

function actualizarIndicadores(listaClientes) {
    obtenerElemento("totalClientes").textContent = listaClientes.length;
}

function renderizarClientes(listaClientes) {
    const tabla = obtenerElemento("tablaClientes");
    tabla.innerHTML = "";

    if (listaClientes.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="5">No hay clientes registrados.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    listaClientes.forEach((cliente) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${cliente.id}</td>
            <td>${cliente.nombre}</td>
            <td>${cliente.telefono}</td>
            <td>${cliente.direccion}</td>
            <td>
                <button class="btn btn-primary" onclick="editarCliente(${cliente.id})">
                    Editar
                </button>
                <button class="btn btn-danger" onclick="eliminarCliente(${cliente.id})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

async function agregarCliente() {
    const nombre = obtenerElemento("nombre").value.trim();
    const telefono = obtenerElemento("telefono").value.trim();
    const direccion = obtenerElemento("direccion").value.trim();

    if (!validarCliente(nombre, telefono, direccion)) {
        return;
    }

    try {
        await requestApi("/api/clientes", {
            method: "POST",
            body: JSON.stringify({
                nombre,
                telefono,
                direccion
            })
        });

        limpiarFormulario();
        await cargarClientes();
        alert("Cliente agregado correctamente.");
    } catch (error) {
        console.error("Error agregando cliente:", error);
        alert(error.message);
    }
}

async function editarCliente(id) {
    const clienteActual = clientes.find((item) => Number(item.id) === Number(id));

    if (!clienteActual) {
        alert("Cliente no encontrado.");
        return;
    }

    const nombre = prompt("Nombre:", clienteActual.nombre);

    if (nombre === null) {
        return;
    }

    const telefono = prompt("Teléfono:", clienteActual.telefono);

    if (telefono === null) {
        return;
    }

    const direccion = prompt("Dirección:", clienteActual.direccion);

    if (direccion === null) {
        return;
    }

    if (!validarCliente(nombre, telefono, direccion)) {
        return;
    }

    try {
        await requestApi(`/api/clientes/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                nombre: nombre.trim(),
                telefono: telefono.trim(),
                direccion: direccion.trim()
            })
        });

        await cargarClientes();
        alert("Cliente actualizado correctamente.");
    } catch (error) {
        console.error("Error editando cliente:", error);
        alert(error.message);
    }
}

async function eliminarCliente(id) {
    const clienteActual = clientes.find((item) => Number(item.id) === Number(id));
    const nombreCliente = clienteActual ? clienteActual.nombre : "este cliente";

    const confirmado = confirm(`¿Desea eliminar ${nombreCliente}?`);

    if (!confirmado) {
        return;
    }

    try {
        await requestApi(`/api/clientes/${id}`, {
            method: "DELETE"
        });

        await cargarClientes();
        alert("Cliente eliminado correctamente.");
    } catch (error) {
        console.error("Error eliminando cliente:", error);
        alert(error.message);
    }
}

function filtrarClientes() {
    const filtro = obtenerElemento("buscarCliente").value.trim().toLowerCase();

    const clientesFiltrados = clientes.filter((cliente) => {
        const nombre = String(cliente.nombre || "").toLowerCase();
        const telefono = String(cliente.telefono || "").toLowerCase();
        const direccion = String(cliente.direccion || "").toLowerCase();

        return (
            nombre.includes(filtro) ||
            telefono.includes(filtro) ||
            direccion.includes(filtro)
        );
    });

    renderizarClientes(clientesFiltrados);
}