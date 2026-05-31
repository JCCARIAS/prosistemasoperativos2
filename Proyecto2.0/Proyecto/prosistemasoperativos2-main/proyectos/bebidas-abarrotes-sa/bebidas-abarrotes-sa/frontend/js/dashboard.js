document.addEventListener("DOMContentLoaded", () => {
    cargarDashboard();
});

function obtenerToken() {
    return localStorage.getItem("token");
}

function obtenerElemento(id) {
    return document.getElementById(id);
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

async function cargarDashboard() {
    try {
        const productos = await requestApi("/api/productos");
        const ventas = await requestApi("/api/ventas");
        const clientes = await requestApi("/api/clientes");
        const usuarios = await requestApi("/api/usuarios");

        const listaProductos = Array.isArray(productos) ? productos : [];
        const listaVentas = Array.isArray(ventas) ? ventas : [];
        const listaClientes = Array.isArray(clientes) ? clientes : [];
        const listaUsuarios = Array.isArray(usuarios) ? usuarios : [];

        actualizarIndicadores(
            listaProductos,
            listaVentas,
            listaClientes,
            listaUsuarios
        );

        renderizarUltimasVentas(listaVentas);
        renderizarProductosBajoStock(listaProductos);
    } catch (error) {
        console.error("Error cargando dashboard:", error);
        alert(error.message);
    }
}

function actualizarIndicadores(productos, ventas, clientes, usuarios) {
    const ventasTotales = ventas.reduce((total, venta) => {
        return total + Number(venta.total || 0);
    }, 0);

    const stockTotal = productos.reduce((total, producto) => {
        return total + Number(producto.stock || 0);
    }, 0);

    obtenerElemento("ventasTotales").textContent = `Q ${ventasTotales.toFixed(2)}`;
    obtenerElemento("totalProductos").textContent = productos.length;
    obtenerElemento("totalClientes").textContent = clientes.length;
    obtenerElemento("totalUsuarios").textContent = usuarios.length;
    obtenerElemento("stockTotal").textContent = stockTotal;
    obtenerElemento("ventasRegistradas").textContent = ventas.length;
}

function renderizarUltimasVentas(ventas) {
    const tabla = obtenerElemento("tablaUltimasVentas");
    tabla.innerHTML = "";

    const ultimasVentas = [...ventas]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 5);

    if (ultimasVentas.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="4">No hay ventas registradas.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    ultimasVentas.forEach((venta) => {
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

function renderizarProductosBajoStock(productos) {
    const tabla = obtenerElemento("tablaBajoStock");
    tabla.innerHTML = "";

    const productosBajoStock = productos
        .filter((producto) => Number(producto.stock) <= 10)
        .sort((a, b) => Number(a.stock) - Number(b.stock));

    if (productosBajoStock.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="3">No hay productos con bajo stock.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    productosBajoStock.forEach((producto) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>${producto.stock}</td>
        `;

        tabla.appendChild(fila);
    });
}