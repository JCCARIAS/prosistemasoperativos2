from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
import time

app = Flask(__name__)
CORS(app)

# Esperar a que MySQL inicie
time.sleep(10)

# Conexión MySQL
db = mysql.connector.connect(
    host="mysql",
    user="admin",
    password="admin123",
    database="empresa"
)

# Ruta principal
@app.route('/')
def home():

    return jsonify({
        "mensaje": "API funcionando correctamente"
    })

# Obtener usuarios
@app.route('/usuarios')
def usuarios():

    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM usuarios")

    resultado = cursor.fetchall()

    return jsonify(resultado)

# Login
@app.route('/login', methods=['POST'])
def login():

    data = request.json

    username = data['username']
    password = data['password']

    cursor = db.cursor(dictionary=True)

    query = """
        SELECT * FROM usuarios
        WHERE username=%s AND password=%s
    """

    cursor.execute(query, (username, password))

    usuario = cursor.fetchone()

    if usuario:

        return jsonify({
            "success": True,
            "username": usuario['username'],
            "rol": usuario['rol']
        })

    return jsonify({
        "success": False,
        "message": "Usuario o contraseña incorrectos"
    })

# Ejecutar servidor
if __name__ == '__main__':

    app.run(host='0.0.0.0', port=5000)