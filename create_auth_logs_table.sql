-- Create auth_logs table
CREATE TABLE auth_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    ip INET,
    timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    success BOOLEAN
);