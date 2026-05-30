

// =====================================
// CLIENTES ERP PRO
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        cargarClientes();

    }
);

// =====================================
// CARGAR CLIENTES
// =====================================

async function cargarClientes() {

    try {

        const response =
            await fetch(
                "/api/clientes"
            );

        const clientes =
            await response.json();

        if (
            !Array.isArray(
                clientes
            )
        ) {

            console.error(
                clientes
            );

            return;

        }

        // KPI

        const totalClientes =
            document.getElementById(
                "totalClientes"
            );

        if (totalClientes) {

            totalClientes.innerText =
                clientes.length;

        }

        // TABLA

        const tabla =
            document.getElementById(
                "tablaClientes"
            );

        if (!tabla) return;

        tabla.innerHTML = "";

        clientes.forEach(cliente => {

            tabla.innerHTML += `

                <tr>

                    <td>${cliente.id}</td>

                    <td>${cliente.nombre}</td>

                    <td>${cliente.telefono}</td>

                    <td>${cliente.direccion}</td>

                    <td>

                        <button
                            class="btn btn-primary"
                            onclick="editarCliente(${cliente.id})"
                        >
                            Editar
                        </button>

                        <button
                            class="btn btn-danger"
                            onclick="eliminarCliente(${cliente.id})"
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

    }

}

// =====================================
// AGREGAR CLIENTE
// =====================================

async function agregarCliente() {

    const nombre =
        document.getElementById(
            "nombre"
        ).value;

    const telefono =
        document.getElementById(
            "telefono"
        ).value;

    const direccion =
        document.getElementById(
            "direccion"
        ).value;

    if (

        !nombre ||
        !telefono ||
        !direccion

    ) {

        alert(
            "Complete todos los campos"
        );

        return;

    }

    await fetch(

        "/api/clientes",

        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                nombre,
                telefono,
                direccion

            })

        }

    );

    document.getElementById(
        "nombre"
    ).value = "";

    document.getElementById(
        "telefono"
    ).value = "";

    document.getElementById(
        "direccion"
    ).value = "";

    cargarClientes();

}

// =====================================
// ELIMINAR CLIENTE
// =====================================

async function eliminarCliente(id) {

    if (
        !confirm(
            "¿Eliminar cliente?"
        )
    ) {

        return;

    }

    await fetch(

        `/api/clientes/${id}`,

        {

            method: "DELETE"

        }

    );

    cargarClientes();

}

// =====================================
// EDITAR CLIENTE
// =====================================

async function editarCliente(id) {

    const fila =
        document.querySelector(
            `button[onclick="editarCliente(${id})"]`
        ).closest("tr");

    const nombreActual =
        fila.children[1].innerText;

    const telefonoActual =
        fila.children[2].innerText;

    const direccionActual =
        fila.children[3].innerText;

    const nombre =
        prompt(
            "Nombre:",
            nombreActual
        );

    if (!nombre) return;

    const telefono =
        prompt(
            "Teléfono:",
            telefonoActual
        );

    if (!telefono) return;

    const direccion =
        prompt(
            "Dirección:",
            direccionActual
        );

    if (!direccion) return;

    await fetch(

        `/api/clientes/${id}`,

        {

            method: "PUT",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                nombre,
                telefono,
                direccion

            })

        }

    );

    cargarClientes();

}

// =====================================
// BUSCADOR
// =====================================

function filtrarClientes() {

    const filtro =
        document.getElementById(
            "buscarCliente"
        ).value.toLowerCase();

    const filas =
        document.querySelectorAll(
            "#tablaClientes tr"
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
    

