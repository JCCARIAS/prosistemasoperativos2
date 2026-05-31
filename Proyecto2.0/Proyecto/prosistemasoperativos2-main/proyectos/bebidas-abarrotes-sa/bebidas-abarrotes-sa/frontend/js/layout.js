// =====================================
// LAYOUT.JS ERP PRO + SEGURIDAD
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        verificarSesion();

        await cargarNavbar();

        await cargarSidebar();

        aplicarPermisos();

        mostrarUsuario();

    }
);

// =====================================
// VERIFICAR SESIÓN + ROLES
// =====================================

function verificarSesion() {

    const usuario =
        localStorage.getItem(
            "usuario"
        );

    const rol =
        localStorage.getItem(
            "rol"
        );

    if (!usuario) {

        window.location.href =
            "../login.html";

        return;

    }

    const pagina =
        window.location.pathname;

    // =====================================
    // USUARIOS
    // =====================================

    if (
        pagina.includes("usuarios.html") &&
        rol !== "admin"
    ) {

        alert(
            "Acceso denegado"
        );

        window.location.href =
            "dashboard.html";

        return;

    }

    // =====================================
    // INVENTARIO
    // =====================================

    if (
        pagina.includes("inventario.html") &&
        rol !== "inventario" &&
        rol !== "admin"
    ) {

        alert(
            "Acceso denegado"
        );

        window.location.href =
            "dashboard.html";

        return;

    }

    // =====================================
    // VENTAS
    // =====================================

    if (
        pagina.includes("ventas.html") &&
        rol !== "ventas" &&
        rol !== "admin"
    ) {

        alert(
            "Acceso denegado"
        );

        window.location.href =
            "dashboard.html";

        return;

    }

    // =====================================
    // FINANZAS
    // =====================================

    if (
        pagina.includes("finanzas.html") &&
        rol !== "finanzas" &&
        rol !== "admin"
    ) {

        alert(
            "Acceso denegado"
        );

        window.location.href =
            "dashboard.html";

        return;

    }

    // =====================================
    // REPORTES
    // =====================================

    if (
        pagina.includes("reportes.html") &&
        rol !== "finanzas" &&
        rol !== "admin"
    ) {

        alert(
            "Acceso denegado"
        );

        window.location.href =
            "dashboard.html";

        return;

    }

}

// =====================================
// NAVBAR
// =====================================

async function cargarNavbar() {

    const response =
        await fetch(
            "../components/navbar.html"
        );

    const html =
        await response.text();

    document.getElementById(
        "navbar-container"
    ).innerHTML = html;

}

// =====================================
// SIDEBAR
// =====================================

async function cargarSidebar() {

    const response =
        await fetch(
            "../components/sidebar.html"
        );

    const html =
        await response.text();

    document.getElementById(
        "sidebar-container"
    ).innerHTML = html;

}

// =====================================
// MOSTRAR USUARIO
// =====================================

function mostrarUsuario() {

    const usuario =
        localStorage.getItem(
            "usuario"
        );

    const usuarioNavbar =
        document.getElementById(
            "usuarioLogueado"
        );

    const usuarioSidebar =
        document.getElementById(
            "usuarioSidebar"
        );

    if (
        usuarioNavbar &&
        usuario
    ) {

        usuarioNavbar.innerText =
            usuario;

    }

    if (
        usuarioSidebar &&
        usuario
    ) {

        usuarioSidebar.innerText =
            usuario;

    }

}

// =====================================
// PERMISOS MENU
// =====================================

function aplicarPermisos() {

    const rol =
        localStorage.getItem(
            "rol"
        );

    const menu =
        document.getElementById(
            "sidebar-menu"
        );

    if (!menu) return;

    let opciones = "";

    if (rol === "admin") {

        opciones = `

            <li><a href="dashboard.html" class="active">📊 Dashboard</a></li>

            <li><a href="usuarios.html">👨‍💼 Usuarios</a></li>

            <li><a href="clientes.html">👥 Clientes</a></li>

            <li><a href="inventario.html">📦 Inventario</a></li>

            <li><a href="ventas.html">💰 Ventas</a></li>

            <li><a href="reportes.html">📈 Reportes</a></li>

            <li><a href="finanzas.html">🏦 Finanzas</a></li>

        `;

    }

    if (rol === "inventario") {

        opciones = `

            <li>
                <a href="inventario.html">
                    📦 Inventario
                </a>
            </li>

        `;

    }

    if (rol === "ventas") {

        opciones = `

            <li>
                <a href="ventas.html">
                    💰 Ventas
                </a>
            </li>

            <li>
                <a href="clientes.html">
                    👥 Clientes
                </a>
            </li>

        `;

    }

    if (rol === "finanzas") {

        opciones = `

            <li>
                <a href="finanzas.html">
                    🏦 Finanzas
                </a>
            </li>

            <li>
                <a href="reportes.html">
                    📈 Reportes
                </a>
            </li>

        `;

    }

    menu.innerHTML = opciones;

}

// =====================================
// LOGOUT
// =====================================

function logout() {

    localStorage.clear();

    window.location.href =
        "../login.html";

}

// =====================================
// MOBILE
// =====================================

function toggleSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );

    if (!sidebar) return;

    sidebar.classList.toggle(
        "active"
    );

}