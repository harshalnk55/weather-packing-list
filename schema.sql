-- Run this once on an empty database named weather_app:
--   psql -U postgres -d weather_app -f schema.sql

-- Each trip and its weather snapshot
CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  city VARCHAR(100) NOT NULL,
  temp_celsius NUMERIC(4, 1),          -- e.g. 24.5 or -3.0
  weather_condition VARCHAR(50),       -- e.g. 'Rain', 'Clear', 'Snow'
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- The packing checklist items for each trip
CREATE TABLE IF NOT EXISTS packing_items (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  item_name VARCHAR(150) NOT NULL,
  is_packed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_trip_item UNIQUE (trip_id, item_name)
);

-- Speeds up loading all items for a trip
CREATE INDEX IF NOT EXISTS idx_packing_items_trip_id ON packing_items(trip_id);