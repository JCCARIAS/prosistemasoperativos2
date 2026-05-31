let ventas = [];
let productos = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarProductos();
    cargarVentas();
});

function obtenerToken() {
    return localStorage.getItem("token");
}

function obtenerElemento(id) {
    return document.getElementById(id);
}

function limpiarFormulario() {
    obtenerElemento("producto").value = "";
    obtenerElemento("cantidad").value = "";
    obtenerElemento("total").value = "";
}

function validarVenta(producto, cantidad) {
    if (!producto.trim()) {
        alert("Seleccione un producto.");
        return false;
    }

    if (!Number.isFinite(cantidad) || !Number.isInteger(cantidad) || cantidad <= 0) {
        alert("Ingrese una cantidad válida mayor a cero.");
        return false;
    }

    const productoSeleccionado = productos.find((item) => item.nombre === producto);

    if (!productoSeleccionado) {
        alert("Producto no encontrado en inventario.");
        return false;
    }

    if (cantidad > Number(productoSeleccionado.stock)) {
        alert("Stock insuficiente para realizar la venta.");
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

async function cargarProductos() {
    try {
        productos = await requestApi("/api/productos");

        if (!Array.isArray(productos)) {
            productos = [];
        }

        renderizarProductosSelect();
    } catch (error) {
        console.error("Error cargando productos:", error);
        alert("No se pudieron cargar los productos.");
    }
}

function renderizarProductosSelect() {
    const select = obtenerElemento("producto");

    select.innerHTML = `
        <option value="">Seleccione un producto</option>
    `;

    productos.forEach((producto) => {
        const option = document.createElement("option");

        option.value = producto.nombre;
        option.textContent = `${producto.nombre} - Q ${Number(producto.precio).toFixed(2)} - Stock: ${producto.stock}`;

        select.appendChild(option);
    });
}

function calcularTotalVenta() {
    const productoNombre = obtenerElemento("producto").value;
    const cantidad = Number(obtenerElemento("cantidad").value);

    const productoSeleccionado = productos.find((item) => item.nombre === productoNombre);

    if (!productoSeleccionado || !Number.isFinite(cantidad) || cantidad <= 0) {
        obtenerElemento("total").value = "";
        return;
    }

    const total = Number(productoSeleccionado.precio) * cantidad;

    obtenerElemento("total").value = total.toFixed(2);
}

async function cargarVentas() {
    try {
        ventas = await requestApi("/api/ventas");

        if (!Array.isArray(ventas)) {
            ventas = [];
        }

        actualizarIndicadores(ventas);
        renderizarVentas(ventas);
    } catch (error) {
        console.error("Error cargando ventas:", error);
        alert(error.message);
    }
}

function actualizarIndicadores(listaVentas) {
    const totalVentas = listaVentas.length;

    const montoFacturado = listaVentas.reduce((total, venta) => {
        return total + Number(venta.total || 0);
    }, 0);

    obtenerElemento("totalVentas").textContent = totalVentas;
    obtenerElemento("montoVentas").textContent = `Q ${montoFacturado.toFixed(2)}`;
}

function renderizarVentas(listaVentas) {
    const tabla = obtenerElemento("tablaVentas");
    tabla.innerHTML = "";

    if (listaVentas.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="4">No hay ventas registradas.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    listaVentas.forEach((venta) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${venta.id}</td>
            <td>${venta.producto}</td>
            <td>${venta.cantidad}</td>
            <td>Q ${Number(venta.total).toFixed(2)}</td>
        `;

        tabla.appendChild(fila);
    });
}

async function agregarVenta() {
    const producto = obtenerElemento("producto").value.trim();
    const cantidad = Number(obtenerElemento("cantidad").value);

    if (!validarVenta(producto, cantidad)) {
        return;
    }

    try {
        await requestApi("/api/ventas", {
            method: "POST",
            body: JSON.stringify({
                producto,
                cantidad
            })
        });

        limpiarFormulario();
        await cargarProductos();
        await cargarVentas();
        alert("Venta registrada correctamente.");
    } catch (error) {
        console.error("Error registrando venta:", error);
        alert(error.message);
    }
}

function filtrarVentas() {
    const filtro = obtenerElemento("buscarVenta").value.trim().toLowerCase();

    const ventasFiltradas = ventas.filter((venta) => {
        const producto = String(venta.producto || "").toLowerCase();
        const cantidad = String(venta.cantidad || "").toLowerCase();
        const total = String(venta.total || "").toLowerCase();

        return (
            producto.includes(filtro) ||
            cantidad.includes(filtro) ||
            total.includes(filtro)
        );
    });

    renderizarVentas(ventasFiltradas);
}