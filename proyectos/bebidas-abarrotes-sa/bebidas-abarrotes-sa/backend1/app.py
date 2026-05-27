from flask import Flask, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

db = mysql.connector.connect(
    host="mysql",
    user="admin",
    password="admin123",
    database="empresa"
)

@app.route('/')
def home():
    return jsonify({
        "mensaje": "API funcionando correctamente"
    })

@app.route('/usuarios')
def usuarios():

    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM usuarios")

    resultado = cursor.fetchall()

    return jsonify(resultado)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)