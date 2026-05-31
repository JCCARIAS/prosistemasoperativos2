

from flask import Flask, request, jsonify
from flask_cors import CORS

import mysql.connector
import os
import time
import jwt
import datetime
import re

from functools import wraps

# =========================================
# APP
# =========================================

app = Flask(__name__)

CORS(app)

app.config["SECRET_KEY"] = "SUPER_SECRET_KEY"

# =========================================
# MYSQL
# =========================================

time.sleep(5)

db = mysql.connector.connect(

    host=os.getenv(
        "DB_HOST",
        "mysql"
    ),

    user=os.getenv(
        "DB_USER",
        "admin"
    ),

    password=os.getenv(
        "DB_PASSWORD",
        "admin123"
    ),

    database=os.getenv(
        "DB_NAME",
        "empresa"
    )

)

cursor = db.cursor(dictionary=True)

print("MYSQL CONECTADO BACKEND 1")

# =========================================
# TOKEN REQUIRED
# =========================================

def token_required(f):

    @wraps(f)

    def decorated(*args, **kwargs):

        token = None

        if "Authorization" in request.headers:

            token = request.headers[
                "Authorization"
            ]

        if not token:

            return jsonify({

                "error":
                    "Token requerido"

            }), 401

        try:

            data = jwt.decode(

                token,

                app.config["SECRET_KEY"],

                algorithms=["HS256"]

            )

            request.usuario = data

        except:

            return jsonify({

                "error":
                    "Token inválido"

            }), 401

        return f(*args, **kwargs)

    return decorated

# =========================================
# LOGIN
# =========================================

@app.route(
    "/api/login",
    methods=["POST"]
)

def login():

    data = request.json

    usuario = data.get("usuario")

    password = data.get("password")

    sql = """

        SELECT *

        FROM usuarios

        WHERE usuario = %s

    """

    cursor.execute(sql, (usuario,))

    user = cursor.fetchone()

    if not user:

        return jsonify({

            "success": False,

            "error":
                "Usuario no encontrado"

        }), 401

    if password != user["password"]:

        return jsonify({

            "success": False,

            "error":
                "Contraseña incorrecta"

        }), 401

    token = jwt.encode({

        "usuario":
            user["usuario"],

        "rol":
            user["rol"],

        "exp":
            datetime.datetime.utcnow()
            + datetime.timedelta(hours=8)

    },

    app.config["SECRET_KEY"],

    algorithm="HS256")

    return jsonify({

        "success": True,

        "token": token,

        "usuario":
            user["usuario"],

        "rol":
            user["rol"]

    })

# =========================================
# DASHBOARD STATS
# =========================================

@app.route(
    "/api/dashboard/stats",
    methods=["GET"]
)

@token_required

def dashboard_stats():

    cursor.execute(
        "SELECT COUNT(*) AS total FROM usuarios"
    )

    usuarios = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM productos"
    )

    productos = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM clientes"
    )

    clientes = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT SUM(total) AS total FROM ventas"
    )

    ventas = cursor.fetchone()["total"]

    return jsonify({

        "usuarios": usuarios,

        "productos": productos,

        "clientes": clientes,

        "ventas": ventas or 0

    })

# =========================================
# PRODUCTOS
# =========================================

@app.route(
    "/api/productos",
    methods=["GET"]
)

@token_required

def obtener_productos():

    cursor.execute(
        "SELECT * FROM productos"
    )

    productos = cursor.fetchall()

    return jsonify(productos)

@app.route(
    "/api/productos",
    methods=["POST"]
)

@token_required

def agregar_producto():

    data = request.json

    sql = """

        INSERT INTO productos (
            nombre,
            precio,
            stock
        )

        VALUES (%s, %s, %s)

    """

    values = (

        data["nombre"],
        data["precio"],
        data["stock"]

    )

    cursor.execute(sql, values)

    db.commit()

    return jsonify({

        "mensaje":
            "Producto agregado"

    })

@app.route(
    "/api/productos/<int:id>",
    methods=["PUT"]
)

@token_required

def editar_producto(id):

    data = request.json

    sql = """

        UPDATE productos

        SET
            nombre = %s,
            precio = %s,
            stock = %s

        WHERE id = %s

    """

    values = (

        data["nombre"],
        data["precio"],
        data["stock"],
        id

    )

    cursor.execute(sql, values)

    db.commit()

    return jsonify({

        "mensaje":
            "Producto actualizado"

    })

@app.route(
    "/api/productos/<int:id>",
    methods=["DELETE"]
)

@token_required

def eliminar_producto(id):

    sql = """

        DELETE FROM productos

        WHERE id = %s

    """

    cursor.execute(sql, (id,))

    db.commit()

    return jsonify({

        "mensaje":
            "Producto eliminado"

    })

# =========================================
# VENTAS
# =========================================

@app.route(
    "/api/ventas",
    methods=["GET"]
)

@token_required

def obtener_ventas():

    cursor.execute(
        "SELECT * FROM ventas ORDER BY id DESC"
    )

    ventas = cursor.fetchall()

    return jsonify(ventas)


@app.route(
    "/api/ventas",
    methods=["POST"]
)

@token_required

def crear_venta():

    data = request.json

    producto = data.get("producto")
    cantidad = data.get("cantidad")

    if not producto or cantidad is None:

        return jsonify({
            "error": "Producto y cantidad son obligatorios"
        }), 400

    try:

        cantidad = int(cantidad)

    except ValueError:

        return jsonify({
            "error": "La cantidad debe ser un número entero"
        }), 400

    if cantidad <= 0:

        return jsonify({
            "error": "La cantidad debe ser mayor a cero"
        }), 400

    try:

        cursor.execute(
            "SELECT id, nombre, precio, stock FROM productos WHERE nombre = %s",
            (producto.strip(),)
        )

        producto_db = cursor.fetchone()

        if not producto_db:

            return jsonify({
                "error": "El producto no existe en inventario"
            }), 400

        if producto_db["stock"] < cantidad:

            return jsonify({
                "error": "Stock insuficiente"
            }), 400

        total = float(producto_db["precio"]) * cantidad

        cursor.execute(
            """
            INSERT INTO ventas (
                producto,
                cantidad,
                total
            )
            VALUES (%s, %s, %s)
            """,
            (
                producto_db["nombre"],
                cantidad,
                total
            )
        )

        cursor.execute(
            """
            UPDATE productos
            SET stock = stock - %s
            WHERE id = %s
            """,
            (
                cantidad,
                producto_db["id"]
            )
        )

        db.commit()

        return jsonify({
            "mensaje": "Venta registrada",
            "total": total
        })

    except Exception as error:

        db.rollback()

        return jsonify({
            "error": str(error)
        }), 500


@app.route("/api/clientes", methods=["GET"])
@token_required
def obtener_clientes():
    try:
        cursor.execute(
            """
            SELECT
                id,
                nombre,
                telefono,
                direccion
            FROM clientes
            ORDER BY id DESC
            """
        )

        clientes = cursor.fetchall()

        return jsonify(clientes)

    except Exception as error:
        return jsonify({
            "error": str(error)
        }), 500


@app.route("/api/clientes", methods=["POST"])
@token_required
def crear_cliente():
    try:
        data = request.json

        nombre = data.get("nombre")
        telefono = data.get("telefono")
        direccion = data.get("direccion")

        if not nombre or not telefono or not direccion:
            return jsonify({
                "error": "Nombre, teléfono y dirección son obligatorios"
            }), 400

        if not re.fullmatch(r"\d{8}", telefono.strip()):
            return jsonify({
                "error": "El teléfono debe contener exactamente 8 dígitos"
            }), 400

        cursor.execute(
            """
            INSERT INTO clientes (
                nombre,
                telefono,
                direccion
            )
            VALUES (%s, %s, %s)
            """,
            (
                nombre.strip(),
                telefono.strip(),
                direccion.strip()
            )
        )

        db.commit()

        return jsonify({
            "mensaje": "Cliente registrado"
        })

    except Exception as error:
        db.rollback()

        return jsonify({
            "error": str(error)
        }), 500


@app.route("/api/clientes/<int:id>", methods=["PUT"])
@token_required
def actualizar_cliente(id):
    try:
        data = request.json

        nombre = data.get("nombre")
        telefono = data.get("telefono")
        direccion = data.get("direccion")

        if not nombre or not telefono or not direccion:
            return jsonify({
                "error": "Nombre, teléfono y dirección son obligatorios"
            }), 400

        if not re.fullmatch(r"\d{8}", telefono.strip()):
            return jsonify({
                "error": "El teléfono debe contener exactamente 8 dígitos"
            }), 400

        cursor.execute(
            """
            UPDATE clientes
            SET nombre = %s,
                telefono = %s,
                direccion = %s
            WHERE id = %s
            """,
            (
                nombre.strip(),
                telefono.strip(),
                direccion.strip(),
                id
            )
        )

        db.commit()

        return jsonify({
            "mensaje": "Cliente actualizado"
        })

    except Exception as error:
        db.rollback()

        return jsonify({
            "error": str(error)
        }), 500


@app.route("/api/clientes/<int:id>", methods=["DELETE"])
@token_required
def eliminar_cliente(id):
    try:
        cursor.execute(
            "DELETE FROM clientes WHERE id = %s",
            (id,)
        )

        db.commit()

        return jsonify({
            "mensaje": "Cliente eliminado"
        })

    except Exception as error:
        db.rollback()

        return jsonify({
            "error": str(error)
        }), 500

# =========================================
# USUARIOS
# =========================================

@app.route(
    "/api/usuarios",
    methods=["GET"]
)

@token_required

def obtener_usuarios():

    cursor.execute(
        "SELECT id, usuario, rol FROM usuarios"
    )

    usuarios = cursor.fetchall()

    return jsonify(usuarios)

# =========================================
# CREAR USUARIO
# =========================================

@app.route(
    "/api/usuarios",
    methods=["POST"]
)

@token_required

def crear_usuario():

    data = request.json

    usuario = data["usuario"]

    password = data["password"]

    rol = data["rol"]

    cursor.execute(

        "SELECT * FROM usuarios WHERE usuario=%s",

        (usuario,)

    )

    existe = cursor.fetchone()

    if existe:

        return jsonify({

            "error":
                "Usuario ya existe"

        }), 400

    cursor.execute(

        """

        INSERT INTO usuarios
        (
            usuario,
            password,
            rol
        )

        VALUES
        (
            %s,
            %s,
            %s
        )

        """,

        (

            usuario,
            password,
            rol

        )

    )

    db.commit()

    return jsonify({

        "mensaje":
            "Usuario creado"

    })

# =========================================
# EDITAR USUARIO
# =========================================

@app.route(
    "/api/usuarios/<int:id>",
    methods=["PUT"]
)

@token_required

def editar_usuario(id):

    data = request.json

    cursor.execute(

        """

        UPDATE usuarios

        SET

            usuario=%s,

            rol=%s

        WHERE id=%s

        """,

        (

            data["usuario"],
            data["rol"],
            id

        )

    )

    db.commit()

    return jsonify({

        "mensaje":
            "Usuario actualizado"

    })

# =========================================
# ELIMINAR USUARIO
# =========================================

@app.route(
    "/api/usuarios/<int:id>",
    methods=["DELETE"]
)

@token_required

def eliminar_usuario(id):

    cursor.execute(

        "DELETE FROM usuarios WHERE id=%s",

        (id,)

    )

    db.commit()

    return jsonify({

        "mensaje":
            "Usuario eliminado"

    })

# =========================================
# HOME
# =========================================

@app.route("/")

def home():

    return jsonify({

        "message":
            "Backend API 1 funcionando"

    })

# =========================================
# START
# =========================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=5000,

        debug=True

    )
    
from flask import Flask, request, jsonify
from flask_cors import CORS

import mysql.connector
import os
import time
import jwt
import datetime

from functools import wraps

# =========================================
# APP
# =========================================

app = Flask(__name__)

CORS(app)

app.config["SECRET_KEY"] = "SUPER_SECRET_KEY"

# =========================================
# MYSQL
# =========================================

time.sleep(5)

db = mysql.connector.connect(

    host=os.getenv(
        "DB_HOST",
        "mysql"
    ),

    user=os.getenv(
        "DB_USER",
        "admin"
    ),

    password=os.getenv(
        "DB_PASSWORD",
        "admin123"
    ),

    database=os.getenv(
        "DB_NAME",
        "empresa"
    )

)

cursor = db.cursor(dictionary=True)

print("MYSQL CONECTADO BACKEND 2")

# =========================================
# TOKEN REQUIRED
# =========================================

def token_required(f):

    @wraps(f)

    def decorated(*args, **kwargs):

        token = None

        if "Authorization" in request.headers:

            token = request.headers[
                "Authorization"
            ]

        if not token:

            return jsonify({

                "error":
                    "Token requerido"

            }), 401

        try:

            data = jwt.decode(

                token,

                app.config["SECRET_KEY"],

                algorithms=["HS256"]

            )

            request.usuario = data

        except:

            return jsonify({

                "error":
                    "Token inválido"

            }), 401

        return f(*args, **kwargs)

    return decorated

# =========================================
# LOGIN
# =========================================

@app.route(
    "/api/login",
    methods=["POST"]
)

def login():

    data = request.json

    usuario = data.get("usuario")

    password = data.get("password")

    sql = """

        SELECT *

        FROM usuarios

        WHERE usuario = %s

    """

    cursor.execute(sql, (usuario,))

    user = cursor.fetchone()

    if not user:

        return jsonify({

            "success": False,

            "error":
                "Usuario no encontrado"

        }), 401

    if password != user["password"]:

        return jsonify({

            "success": False,

            "error":
                "Contraseña incorrecta"

        }), 401

    token = jwt.encode({

        "usuario":
            user["usuario"],

        "rol":
            user["rol"],

        "exp":
            datetime.datetime.utcnow()
            + datetime.timedelta(hours=8)

    },

    app.config["SECRET_KEY"],

    algorithm="HS256")

    return jsonify({

        "success": True,

        "token": token,

        "usuario":
            user["usuario"],

        "rol":
            user["rol"]

    })

# =========================================
# DASHBOARD STATS
# =========================================

@app.route(
    "/api/dashboard/stats",
    methods=["GET"]
)

@token_required

def dashboard_stats():

    cursor.execute(
        "SELECT COUNT(*) AS total FROM usuarios"
    )

    usuarios = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM productos"
    )

    productos = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT COUNT(*) AS total FROM clientes"
    )

    clientes = cursor.fetchone()["total"]

    cursor.execute(
        "SELECT SUM(total) AS total FROM ventas"
    )

    ventas = cursor.fetchone()["total"]

    return jsonify({

        "usuarios": usuarios,

        "productos": productos,

        "clientes": clientes,

        "ventas": ventas or 0

    })

# =========================================
# PRODUCTOS
# =========================================

@app.route(
    "/api/productos",
    methods=["GET"]
)

@token_required

def obtener_productos():

    cursor.execute(
        "SELECT * FROM productos"
    )

    productos = cursor.fetchall()

    return jsonify(productos)

@app.route(
    "/api/productos",
    methods=["POST"]
)

@token_required

def agregar_producto():

    data = request.json

    sql = """

        INSERT INTO productos (
            nombre,
            precio,
            stock
        )

        VALUES (%s, %s, %s)

    """

    values = (

        data["nombre"],
        data["precio"],
        data["stock"]

    )

    cursor.execute(sql, values)

    db.commit()

    return jsonify({

        "mensaje":
            "Producto agregado"

    })

@app.route(
    "/api/productos/<int:id>",
    methods=["PUT"]
)

@token_required

def editar_producto(id):

    data = request.json

    sql = """

        UPDATE productos

        SET
            nombre = %s,
            precio = %s,
            stock = %s

        WHERE id = %s

    """

    values = (

        data["nombre"],
        data["precio"],
        data["stock"],
        id

    )

    cursor.execute(sql, values)

    db.commit()

    return jsonify({

        "mensaje":
            "Producto actualizado"

    })

@app.route(
    "/api/productos/<int:id>",
    methods=["DELETE"]
)

@token_required

def eliminar_producto(id):

    sql = """

        DELETE FROM productos

        WHERE id = %s

    """

    cursor.execute(sql, (id,))

    db.commit()

    return jsonify({

        "mensaje":
            "Producto eliminado"

    })

# =========================================
# USUARIOS
# =========================================

@app.route(
    "/api/usuarios",
    methods=["GET"]
)

@token_required

def obtener_usuarios():

    cursor.execute(
        "SELECT id, usuario, rol FROM usuarios"
    )

    usuarios = cursor.fetchall()

    return jsonify(usuarios)

@app.route(
    "/api/usuarios",
    methods=["POST"]
)

@token_required

def crear_usuario():

    data = request.json

    usuario = data["usuario"]

    password = data["password"]

    rol = data["rol"]

    cursor.execute(

        "SELECT * FROM usuarios WHERE usuario=%s",

        (usuario,)

    )

    existe = cursor.fetchone()

    if existe:

        return jsonify({

            "error":
                "Usuario ya existe"

        }), 400

    cursor.execute(

        """

        INSERT INTO usuarios
        (
            usuario,
            password,
            rol
        )

        VALUES
        (
            %s,
            %s,
            %s
        )

        """,

        (

            usuario,
            password,
            rol

        )

    )

    db.commit()

    return jsonify({

        "mensaje":
            "Usuario creado"

    })

@app.route(
    "/api/usuarios/<int:id>",
    methods=["PUT"]
)

@token_required

def editar_usuario(id):

    data = request.json

    cursor.execute(

        """

        UPDATE usuarios

        SET

            usuario=%s,

            rol=%s

        WHERE id=%s

        """,

        (

            data["usuario"],
            data["rol"],
            id

        )

    )

    db.commit()

    return jsonify({

        "mensaje":
            "Usuario actualizado"

    })

@app.route(
    "/api/usuarios/<int:id>",
    methods=["DELETE"]
)

@token_required

def eliminar_usuario(id):

    cursor.execute(

        "DELETE FROM usuarios WHERE id=%s",

        (id,)

    )

    db.commit()

    return jsonify({

        "mensaje":
            "Usuario eliminado"

    })

# =========================================
# HOME
# =========================================

@app.route("/")

def home():

    return jsonify({

        "message":
            "Backend API 2 funcionando"

    })

# =========================================
# START
# =========================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=5000,

        debug=True

    )