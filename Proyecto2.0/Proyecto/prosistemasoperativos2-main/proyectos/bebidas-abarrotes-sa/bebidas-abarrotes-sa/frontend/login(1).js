const form = document.getElementById('loginForm');

form.addEventListener('submit', async (e) => {

    e.preventDefault();

    const username = document.getElementById('username').value;

    const password = document.getElementById('password').value;

    const response = await fetch('http://localhost:5000/login', {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({
            username,
            password
        })

    });

    const data = await response.json();

    const mensaje = document.getElementById('mensaje');

    if(data.success){

        localStorage.setItem('usuario', data.username);

        localStorage.setItem('rol', data.rol);

        window.location.href = 'dashboard.html';

    }else{

        mensaje.innerText = data.message;
    }

});