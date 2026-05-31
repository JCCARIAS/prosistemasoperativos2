let indicadores = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarReportes();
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

async function cargarReportes() {
    try {
        const productos = await requestApi("/api/productos");
        const ventas = await requestApi("/api/ventas");
        const clientes = await requestApi("/api/clientes");
        const usuarios = await requestApi("/api/usuarios");

        const listaProductos = Array.isArray(productos) ? productos : [];
        const listaVentas = Array.isArray(ventas) ? ventas : [];
        const listaClientes = Array.isArray(clientes) ? clientes : [];
        const listaUsuarios = Array.isArray(usuarios) ? usuarios : [];

        const totalVentas = listaVentas.reduce((total, venta) => {
            return total + Number(venta.total || 0);
        }, 0);

        const stockTotal = listaProductos.reduce((total, producto) => {
            return total + Number(producto.stock || 0);
        }, 0);

        indicadores = [
            {
                indicador: "Ventas Totales",
                valor: `Q ${totalVentas.toFixed(2)}`
            },
            {
                indicador: "Ventas Registradas",
                valor: listaVentas.length
            },
            {
                indicador: "Clientes Registrados",
                valor: listaClientes.length
            },
            {
                indicador: "Productos Registrados",
                valor: listaProductos.length
            },
            {
                indicador: "Stock Total",
                valor: stockTotal
            },
            {
                indicador: "Usuarios del Sistema",
                valor: listaUsuarios.length
            }
        ];

        actualizarKpis(totalVentas, listaClientes.length, listaProductos.length, listaUsuarios.length);
        renderizarReportes(indicadores);
    } catch (error) {
        console.error("Error cargando reportes:", error);
        alert(error.message);
    }
}

function actualizarKpis(totalVentas, totalClientes, totalProductos, totalUsuarios) {
    obtenerElemento("ventasTotales").textContent = `Q ${totalVentas.toFixed(2)}`;
    obtenerElemento("totalClientes").textContent = totalClientes;
    obtenerElemento("totalProductos").textContent = totalProductos;
    obtenerElemento("totalUsuarios").textContent = totalUsuarios;
}

function renderizarReportes(listaIndicadores) {
    const tabla = obtenerElemento("tablaReportes");
    tabla.innerHTML = "";

    if (listaIndicadores.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="2">No hay indicadores disponibles.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    listaIndicadores.forEach((item) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${item.indicador}</td>
            <td>${item.valor}</td>
        `;

        tabla.appendChild(fila);
    });
}

function filtrarReportes() {
    const filtro = obtenerElemento("buscarReporte").value.trim().toLowerCase();

    const indicadoresFiltrados = indicadores.filter((item) => {
        const indicador = String(item.indicador || "").toLowerCase();
        const valor = String(item.valor || "").toLowerCase();

        return indicador.includes(filtro) || valor.includes(filtro);
    });

    renderizarReportes(indicadoresFiltrados);
}

function exportarReporte() {
    if (indicadores.length === 0) {
        alert("No hay datos para exportar.");
        return;
    }

    const encabezado = "Indicador,Valor\n";

    const filas = indicadores.map((item) => {
        return `"${item.indicador}","${item.valor}"`;
    }).join("\n");

    const contenido = encabezado + filas;
    const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "reporte_ejecutivo.csv";
    enlace.click();

    URL.revokeObjectURL(url);
}