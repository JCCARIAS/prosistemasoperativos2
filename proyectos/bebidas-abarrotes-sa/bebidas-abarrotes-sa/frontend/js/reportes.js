

// =====================================
// REPORTES ERP PRO
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        cargarReportes();

    }
);

// =====================================
// CARGAR REPORTES
// =====================================

async function cargarReportes() {

    try {

        const reportes = [

            {
                nombre: "Ventas Totales",
                total: "Q 120,000"
            },

            {
                nombre: "Clientes Registrados",
                total: "45"
            },

            {
                nombre: "Productos",
                total: "1,245"
            },

            {
                nombre: "Facturas Emitidas",
                total: "385"
            }

        ];

        // KPI

        document.getElementById(
            "ventasReporte"
        ).innerText =
            reportes[0].total;

        document.getElementById(
            "clientesReporte"
        ).innerText =
            reportes[1].total;

        document.getElementById(
            "productosReporte"
        ).innerText =
            reportes[2].total;

        // TABLA

        const tabla =
            document.getElementById(
                "tablaReportes"
            );

        if (!tabla) return;

        tabla.innerHTML = "";

        reportes.forEach(reporte => {

            tabla.innerHTML += `

                <tr>

                    <td>${reporte.nombre}</td>

                    <td>${reporte.total}</td>

                </tr>

            `;

        });

        console.table(
            reportes
        );

    }

    catch(error){

        console.error(error);

    }

}

// =====================================
// EXPORTAR PDF
// =====================================

function exportarReporte() {

    alert(
        "Reporte exportado correctamente"
    );

}

// =====================================
// BUSCADOR
// =====================================

function filtrarReportes() {

    const filtro =
        document.getElementById(
            "buscarReporte"
        ).value.toLowerCase();

    const filas =
        document.querySelectorAll(
            "#tablaReportes tr"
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
    
