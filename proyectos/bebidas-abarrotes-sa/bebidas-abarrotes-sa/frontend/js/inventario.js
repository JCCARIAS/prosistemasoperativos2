



// =====================================
// INVENTARIO CRUD COMPLETO
// =====================================



document.addEventListener(
    "DOMContentLoaded",
    () => {

        cargarProductos();

    }
);

// =====================================
// CARGAR PRODUCTOS
// =====================================

async function cargarProductos() {

    try {

        const token =
            localStorage.getItem(
                "token"
            );

        const response =
            await fetch(

                "/api/productos",

                {

                    headers: {

                        Authorization:
                            token

                    }

                }

            );

        const productos =
            await response.json();

        if (
            !Array.isArray(
                productos
            )
        ) {

            alert(
                JSON.stringify(
                    productos
                )
            );

            return;

        }

        // KPI

        document.getElementById(
            "totalProductos"
        ).innerText =
            productos.length;

        let stockTotal = 0;

        productos.forEach(p => {

            stockTotal +=
                parseInt(
                    p.stock || 0
                );

        });

        document.getElementById(
            "stockTotal"
        ).innerText =
            stockTotal;

        // TABLA

        const tabla =
            document.getElementById(
                "tablaProductos"
            );

        tabla.innerHTML = "";

        productos.forEach(producto => {

            tabla.innerHTML += `

                <tr>

                    <td>${producto.id}</td>

                    <td>${producto.nombre}</td>

                    <td>Q ${producto.precio}</td>

                    <td>${producto.stock}</td>

                    <td>

                        <button
                            class="btn btn-primary"
                            onclick="editarProducto(${producto.id})"
                        >
                            Editar
                        </button>

                        <button
                            class="btn btn-danger"
                            onclick="eliminarProducto(${producto.id})"
                        >
                            Eliminar
                        </button>

                    </td>

                </tr>

            `;

        });

    }

    catch(error){

        console.error(error);

        alert(
            "Error cargando productos"
        );

    }

}

// =====================================
// AGREGAR
// =====================================

async function agregarProducto() {

    const nombre =
        document.getElementById(
            "nombre"
        ).value;

    const precio =
        document.getElementById(
            "precio"
        ).value;

    const stock =
        document.getElementById(
            "stock"
        ).value;

    if (
        !nombre ||
        !precio ||
        !stock
    ) {

        alert(
            "Complete todos los campos"
        );

        return;

    }

    const token =
        localStorage.getItem(
            "token"
        );

    await fetch(

        "/api/productos",

        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json",

                Authorization:
                    token

            },

            body: JSON.stringify({

                nombre,
                precio,
                stock

            })

        }

    );

    document.getElementById(
        "nombre"
    ).value = "";

    document.getElementById(
        "precio"
    ).value = "";

    document.getElementById(
        "stock"
    ).value = "";

    cargarProductos();

}

// =====================================
// ELIMINAR
// =====================================

async function eliminarProducto(id) {

    if (
        !confirm(
            "¿Eliminar producto?"
        )
    ) {

        return;

    }

    const token =
        localStorage.getItem(
            "token"
        );

    await fetch(

        `/api/productos/${id}`,

        {

            method: "DELETE",

            headers: {

                Authorization:
                    token

            }

        }

    );

    cargarProductos();

}

// =====================================
// EDITAR
// =====================================

async function editarProducto(id) {

    const fila =
        document.querySelector(
            `button[onclick="editarProducto(${id})"]`
        ).closest("tr");

    const nombreActual =
        fila.children[1].innerText;

    const precioActual =
        fila.children[2]
        .innerText
        .replace("Q ","");

    const stockActual =
        fila.children[3].innerText;

    const nombre =
        prompt(
            "Nombre:",
            nombreActual
        );

    if (!nombre) return;

    const precio =
        prompt(
            "Precio:",
            precioActual
        );

    if (!precio) return;

    const stock =
        prompt(
            "Stock:",
            stockActual
        );

    if (!stock) return;

    const token =
        localStorage.getItem(
            "token"
        );

    await fetch(

        `/api/productos/${id}`,

        {

            method: "PUT",

            headers: {

                "Content-Type":
                    "application/json",

                Authorization:
                    token

            },

            body: JSON.stringify({

                nombre,
                precio,
                stock

            })

        }

    );

    cargarProductos();

}

// =====================================
// BUSCADOR
// =====================================

function filtrarProductos() {

    const filtro =
        document.getElementById(
            "buscarProducto"
        ).value.toLowerCase();

    const filas =
        document.querySelectorAll(
            "#tablaProductos tr"
        );

    filas.forEach(fila => {

        const texto =
            fila.innerText.toLowerCase();

        fila.style.display =
            texto.includes(filtro)
            ? ""
            : "none";

    });

}
    