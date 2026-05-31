CREATE DATABASE IF NOT EXISTS empresa;

USE empresa;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50),
    password VARCHAR(50),
    rol VARCHAR(50)
);

INSERT INTO usuarios (username, password, rol)
VALUES
('admin', '1234', 'admin'),
('ventas1', '1234', 'ventas'),
('inventario1', '1234', 'inventario'),
('finanzas1', '1234', 'finanzas');