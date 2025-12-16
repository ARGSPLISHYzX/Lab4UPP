-- Create location_history table
CREATE TABLE location_history (
    id SERIAL PRIMARY KEY,
    batch_id INTEGER REFERENCES batches(id),
    from_location_id INTEGER REFERENCES locations(id),
    to_location_id INTEGER REFERENCES locations(id),
    moved_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);