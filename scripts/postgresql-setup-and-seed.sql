-- PostgreSQL setup and seed script for Milais Poultry

-- Create the chick_breeds table
CREATE TABLE IF NOT EXISTS chick_breeds (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    short_description TEXT,
    long_description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    egg_color VARCHAR(50),
    egg_production INTEGER,
    image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index on name for faster lookups
CREATE INDEX IF NOT EXISTS idx_chick_breeds_name ON chick_breeds(name);

-- Create a trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_chick_breeds_updated_at 
    BEFORE UPDATE ON chick_breeds 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO chick_breeds (name, short_description, long_description, price, egg_color, egg_production, image) VALUES
('Rhode Island Red', 'Hardy, dual-purpose breed known for excellent egg production', 'Rhode Island Reds are one of the most popular chicken breeds in America. They are known for their hardiness, good nature, and excellent egg production. These birds are dual-purpose, meaning they are good for both egg and meat production.', 3.50, 'Brown', 250, '/placeholder.svg?height=200&width=200&text=Rhode+Island+Red'),
('Leghorn', 'Excellent white egg layers, active and hardy birds', 'Leghorns are excellent egg layers, producing large white eggs. They are active, hardy birds that do well in both hot and cold climates. Originally from Italy, they are now one of the most popular commercial egg-laying breeds.', 3.25, 'White', 280, '/placeholder.svg?height=200&width=200&text=Leghorn'),
('Buff Orpington', 'Gentle, friendly birds excellent for families with children', 'Buff Orpingtons are known for their gentle, friendly nature, making them excellent for families with children. They are good layers of brown eggs and also make excellent mothers. These birds are cold-hardy and do well in various climates.', 4.00, 'Brown', 200, '/placeholder.svg?height=200&width=200&text=Buff+Orpington'),
('Sussex', 'Calm, friendly birds that are excellent foragers', 'Sussex chickens are calm, friendly birds that make excellent backyard chickens. They are good layers and excellent foragers, making them economical to keep. They come in several color varieties and are known for their docile temperament.', 3.75, 'Brown', 220, '/placeholder.svg?height=200&width=200&text=Sussex'),
('Australorp', 'World record holders for egg production, calm and friendly', 'Australorps hold the world record for egg production, with one hen laying 364 eggs in 365 days. They are calm, friendly birds that do well in confinement or free-range situations. Originally developed in Australia from Black Orpington stock.', 3.80, 'Brown', 250, '/placeholder.svg?height=200&width=200&text=Australorp'),
('Plymouth Rock', 'Dual-purpose breed, excellent mothers and good egg layers', 'Plymouth Rock chickens are excellent dual-purpose birds, good for both eggs and meat. They are known for being excellent mothers and are good egg layers. They are hardy, friendly birds that do well in various climates and are great for beginners.', 3.60, 'Brown', 200, '/placeholder.svg?height=200&width=200&text=Plymouth+Rock');
