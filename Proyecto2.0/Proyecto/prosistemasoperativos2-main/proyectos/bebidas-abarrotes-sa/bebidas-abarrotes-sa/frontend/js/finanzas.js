let ventas = [];
let egresos = [];
let movimientos = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarEgresosLocales();
    cargarFinanzas();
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

function cargarEgresosLocales() {
    const egresosGuardados = localStorage.getItem("egresosFinancieros");

    if (!egresosGuardados) {
        egresos = [];
        return;
    }

    try {
        egresos = JSON.parse(egresosGuardados);

        if (!Array.isArray(egresos)) {
            egresos = [];
        }
    } catch {
        egresos = [];
    }
}

function guardarEgresosLocales() {
    localStorage.setItem("egresosFinancieros", JSON.stringify(egresos));
}

async function cargarFinanzas() {
    try {
        ventas = await requestApi("/api/ventas");

        if (!Array.isArray(ventas)) {
            ventas = [];
        }

        construirMovimientos();
        actualizarIndicadores();
        renderizarMovimientos(movimientos);
    } catch (error) {
        console.error("Error cargando finanzas:", error);
        alert(error.message);
    }
}

function construirMovimientos() {
    const movimientosVentas = ventas.map((venta) => {
        return {
            id: `V-${venta.id}`,
            descripcion: `Venta ${venta.producto}`,
            monto: Number(venta.total || 0),
            tipo: "Ingreso"
        };
    });

    movimientos = [
        ...movimientosVentas,
        ...egresos
    ];
}

function actualizarIndicadores() {
    const ingresos = ventas.reduce((total, venta) => {
        return total + Number(venta.total || 0);
    }, 0);

    const totalEgresos = egresos.reduce((total, egreso) => {
        return total + Number(egreso.monto || 0);
    }, 0);

    const ganancia = ingresos - totalEgresos;

    obtenerElemento("totalIngresos").textContent = `Q ${ingresos.toFixed(2)}`;
    obtenerElemento("totalEgresos").textContent = `Q ${totalEgresos.toFixed(2)}`;
    obtenerElemento("gananciaTotal").textContent = `Q ${ganancia.toFixed(2)}`;
}

function renderizarMovimientos(listaMovimientos) {
    const tabla = obtenerElemento("tablaMovimientos");
    tabla.innerHTML = "";

    if (listaMovimientos.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="4">No hay movimientos financieros registrados.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    listaMovimientos.forEach((movimiento) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${movimiento.id}</td>
            <td>${movimiento.descripcion}</td>
            <td>Q ${Number(movimiento.monto).toFixed(2)}</td>
            <td>${movimiento.tipo}</td>
        `;

        tabla.appendChild(fila);
    });
}

function agregarEgreso() {
    const descripcion = obtenerElemento("descripcionEgreso").value.trim();
    const monto = Number(obtenerElemento("montoEgreso").value);

    if (!descripcion) {
        alert("Ingrese la descripción del egreso.");
        return;
    }

    if (!Number.isFinite(monto) || monto <= 0) {
        alert("Ingrese un monto válido mayor a cero.");
        return;
    }

    const nuevoEgreso = {
        id: `E-${Date.now()}`,
        descripcion,
        monto,
        tipo: "Egreso"
    };

    egresos.push(nuevoEgreso);
    guardarEgresosLocales();

    obtenerElemento("descripcionEgreso").value = "";
    obtenerElemento("montoEgreso").value = "";

    construirMovimientos();
    actualizarIndicadores();
    renderizarMovimientos(movimientos);

    alert("Egreso agregado correctamente.");
}

function filtrarMovimientos() {
    const filtro = obtenerElemento("buscarMovimiento").value.trim().toLowerCase();

    const movimientosFiltrados = movimientos.filter((movimiento) => {
        const descripcion = String(movimiento.descripcion || "").toLowerCase();
        const monto = String(movimiento.monto || "").toLowerCase();
        const tipo = String(movimiento.tipo || "").toLowerCase();

        return (
            descripcion.includes(filtro) ||
            monto.includes(filtro) ||
            tipo.includes(filtro)
        );
    });

    renderizarMovimientos(movimientosFiltrados);
}