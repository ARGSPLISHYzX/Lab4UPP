-- Create inventory_check table
CREATE TABLE inventory_check (
    id SERIAL PRIMARY KEY,
    warehouse_id INTEGER,
    started_by INTEGER,
    completed_by INTEGER,
    status VARCHAR(50) DEFAULT 'in_progress',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Create inventory_items table
CREATE TABLE inventory_items (
    id SERIAL PRIMARY KEY,
    inventory_id INTEGER,
    product_id INTEGER,
    location_id INTEGER,
    quantity_system INTEGER DEFAULT 0,
    quantity_actual INTEGER DEFAULT 0
);

-- Create system_logs table
CREATE TABLE system_logs (
    id SERIAL PRIMARY KEY,
    level VARCHAR(20) NOT NULL,
    message TEXT,
    source VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create settings table
CREATE TABLE settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) NOT NULL UNIQUE,
    value TEXT,
    description TEXT
);

-- Create notifications table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    channel VARCHAR(50),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);