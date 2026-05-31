document
.getElementById("loginForm")
.addEventListener("submit", async function(e){

    e.preventDefault();

    const usuario =
        document.getElementById("usuario").value;

    const password =
        document.getElementById("password").value;

    if(usuario === "admin" && password === "1234"){

        window.location.href = "dashboard.html";

    }else{

        document.getElementById("mensaje")
        .innerHTML = "Usuario o contraseña incorrectos";
    }

});