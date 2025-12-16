-- Create products table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create batches table
CREATE TABLE batches (
    id SERIAL PRIMARY KEY,
    product_id INTEGER,
    warehouse_id INTEGER,
    location_id INTEGER,
    supplier VARCHAR(255),
    production_date DATE,
    expiry_date DATE,
    quantity INTEGER DEFAULT 0
);

-- Create serial_numbers table
CREATE TABLE serial_numbers (
    id SERIAL PRIMARY KEY,
    batch_id INTEGER,
    value VARCHAR(255) NOT NULL
);

-- Create documents table
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'draft',
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create document_items table
CREATE TABLE document_items (
    id SERIAL PRIMARY KEY,
    document_id INTEGER,
    batch_id INTEGER,
    quantity_expected INTEGER DEFAULT 0,
    quantity_actual INTEGER DEFAULT 0
);