-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    login VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create profiles table
CREATE TABLE profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    full_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50)
);

-- Create roles table
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Create warehouses table
CREATE TABLE warehouses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address TEXT
);

-- Create zones table
CREATE TABLE zones (
    id SERIAL PRIMARY KEY,
    warehouse_id INTEGER,
    name VARCHAR(255) NOT NULL
);

-- Create locations table
CREATE TABLE locations (
    id SERIAL PRIMARY KEY,
    zone_id INTEGER,
    code VARCHAR(100) NOT NULL,
    type VARCHAR(50)
);