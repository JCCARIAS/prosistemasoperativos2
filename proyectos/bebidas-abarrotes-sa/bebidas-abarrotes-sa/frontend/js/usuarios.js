


async function editarUsuario(id) {

    const fila =
        document.querySelector(
            `button[onclick="editarUsuario(${id})"]`
        ).closest("tr");

    const usuarioActual =
        fila.children[1].innerText;

    const rolActual =
        fila.children[2].innerText;

    const usuario =
        prompt(
            "Editar usuario:",
            usuarioActual
        );

    if (!usuario) return;

    const rol =
        prompt(
            "Editar rol:",
            rolActual
        );

    if (!rol) return;

    const token =
        localStorage.getItem(
            "token"
        );

    try {

        await fetch(

            `/api/usuarios/${id}`,

            {

                method: "PUT",

                headers: {

                    "Content-Type":
                        "application/json",

                    Authorization:
                        token

                },

                body: JSON.stringify({

                    usuario,
                    rol

                })

            }

        );

        cargarUsuarios();

    }

    catch(error){

        console.error(error);

        alert(
            "Error actualizando usuario"
        );

    }

}
    

function filtrarUsuarios() {

    const filtro =
        document.getElementById(
            "buscarUsuario"
        ).value.toLowerCase();

    const filas =
        document.querySelectorAll(
            "#tablaUsuarios tr"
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
    
