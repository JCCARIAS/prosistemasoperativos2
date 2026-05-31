let productos = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarProductos();
});

function obtenerToken() {
    return localStorage.getItem("token");
}

function obtenerElemento(id) {
    return document.getElementById(id);
}

function limpiarFormulario() {
    obtenerElemento("nombre").value = "";
    obtenerElemento("precio").value = "";
    obtenerElemento("stock").value = "";
}

function validarProducto(nombre, precio, stock) {
    if (typeof nombre !== "string" || nombre.trim().length === 0) {
        alert("Ingrese el nombre del producto.");
        return false;
    }

    if (!Number.isFinite(precio) || precio <= 0) {
        alert("Ingrese un precio válido mayor a cero.");
        return false;
    }

    if (!Number.isFinite(stock) || !Number.isInteger(stock) || stock < 0) {
        alert("Ingrese un stock válido mayor o igual a cero.");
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

        actualizarIndicadores(productos);
        renderizarProductos(productos);
    } catch (error) {
        console.error("Error cargando productos:", error);
        alert("No se pudieron cargar los productos.");
    }
}

function actualizarIndicadores(listaProductos) {
    const totalProductos = listaProductos.length;

    const stockTotal = listaProductos.reduce((total, producto) => {
        return total + Number(producto.stock || 0);
    }, 0);

    obtenerElemento("totalProductos").textContent = totalProductos;
    obtenerElemento("stockTotal").textContent = stockTotal;
}

function renderizarProductos(listaProductos) {
    const tabla = obtenerElemento("tablaProductos");
    tabla.innerHTML = "";

    if (listaProductos.length === 0) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td colspan="5">No hay productos registrados.</td>
        `;

        tabla.appendChild(fila);
        return;
    }

    listaProductos.forEach((producto) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>Q ${Number(producto.precio).toFixed(2)}</td>
            <td>${producto.stock}</td>
            <td>
                <button class="btn btn-primary" onclick="editarProducto(${producto.id})">
                    Editar
                </button>
                <button class="btn btn-danger" onclick="eliminarProducto(${producto.id})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

async function agregarProducto() {
    const nombre = obtenerElemento("nombre").value.trim();
    const precio = Number(obtenerElemento("precio").value);
    const stock = Number(obtenerElemento("stock").value);

    if (!validarProducto(nombre, precio, stock)) {
        return;
    }

    try {
        await requestApi("/api/productos", {
            method: "POST",
            body: JSON.stringify({
                nombre,
                precio,
                stock
            })
        });

        limpiarFormulario();
        await cargarProductos();
        alert("Producto agregado correctamente.");
    } catch (error) {
        console.error("Error agregando producto:", error);
        alert(error.message);
    }
}

async function editarProducto(id) {
    const producto = productos.find((item) => Number(item.id) === Number(id));

    if (!producto) {
        alert("Producto no encontrado.");
        return;
    }

    const nombre = prompt("Nombre:", producto.nombre);

    if (nombre === null) {
        return;
    }

    const precioInput = prompt("Precio:", producto.precio);

    if (precioInput === null) {
        return;
    }

    const stockInput = prompt("Stock:", producto.stock);

    if (stockInput === null) {
        return;
    }

    const precio = Number(precioInput);
    const stock = Number(stockInput);

    if (!validarProducto(nombre, precio, stock)) {
        return;
    }

    try {
        await requestApi(`/api/productos/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                nombre: nombre.trim(),
                precio,
                stock
            })
        });

        await cargarProductos();
        alert("Producto actualizado correctamente.");
    } catch (error) {
        console.error("Error editando producto:", error);
        alert(error.message);
    }
}

async function eliminarProducto(id) {
    const producto = productos.find((item) => Number(item.id) === Number(id));
    const nombreProducto = producto ? producto.nombre : "este producto";

    const confirmado = confirm(`¿Desea eliminar ${nombreProducto}?`);

    if (!confirmado) {
        return;
    }

    try {
        await requestApi(`/api/productos/${id}`, {
            method: "DELETE"
        });

        await cargarProductos();
        alert("Producto eliminado correctamente.");
    } catch (error) {
        console.error("Error eliminando producto:", error);
        alert(error.message);
    }
}

function filtrarProductos() {
    const filtro = obtenerElemento("buscarProducto").value.trim().toLowerCase();

    const productosFiltrados = productos.filter((producto) => {
        const nombre = String(producto.nombre || "").toLowerCase();
        const precio = String(producto.precio || "").toLowerCase();
        const stock = String(producto.stock || "").toLowerCase();

        return (
            nombre.includes(filtro) ||
            precio.includes(filtro) ||
            stock.includes(filtro)
        );
    });

    renderizarProductos(productosFiltrados);
}