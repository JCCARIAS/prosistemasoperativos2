

// =====================================
// VENTAS MYSQL REAL
// =====================================


document.addEventListener(
    "DOMContentLoaded",
    () => {

        cargarVentas();

    }
);

// =====================================
// CARGAR VENTAS
// =====================================

async function cargarVentas() {

    try {

        const response =
            await fetch(
                "/api/ventas"
            );

        const ventas =
            await response.json();

        if (
            !Array.isArray(
                ventas
            )
        ) {

            console.error(
                ventas
            );

            return;

        }

        // KPI

        document.getElementById(
            "totalVentas"
        ).innerText =
            ventas.length;

        let totalFacturado = 0;

        ventas.forEach(v => {

            totalFacturado +=
                parseFloat(
                    v.total || 0
                );

        });

        document.getElementById(
            "montoVentas"
        ).innerText =
            "Q " +
            totalFacturado.toFixed(2);

        // TABLA

        const tabla =
            document.getElementById(
                "tablaVentas"
            );

        tabla.innerHTML = "";

        ventas.forEach(venta => {

            tabla.innerHTML += `

                <tr>

                    <td>${venta.id}</td>

                    <td>${venta.producto}</td>

                    <td>${venta.cantidad}</td>

                    <td>Q ${venta.total}</td>

                </tr>

            `;

        });

    }

    catch(error){

        console.error(error);

    }

}

// =====================================
// NUEVA VENTA
// =====================================

async function agregarVenta() {

    const producto =
        document.getElementById(
            "producto"
        ).value;

    const cantidad =
        document.getElementById(
            "cantidad"
        ).value;

    const total =
        document.getElementById(
            "total"
        ).value;

    if (

        !producto ||
        !cantidad ||
        !total

    ) {

        alert(
            "Complete todos los campos"
        );

        return;

    }

    await fetch(

        "/api/ventas",

        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                producto,
                cantidad,
                total

            })

        }

    );

    document.getElementById(
        "producto"
    ).value = "";

    document.getElementById(
        "cantidad"
    ).value = "";

    document.getElementById(
        "total"
    ).value = "";

    cargarVentas();

}

// =====================================
// BUSCAR VENTA
// =====================================

function filtrarVentas() {

    const filtro =
        document.getElementById(
            "buscarVenta"
        ).value.toLowerCase();

    const filas =
        document.querySelectorAll(
            "#tablaVentas tr"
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
    