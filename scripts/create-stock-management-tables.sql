-- Stock Management System Database Schema
-- This creates tables for tracking breed stock, egg hatching, daily pricing, and purchases

-- Table for tracking full-grown breed stock per month
CREATE TABLE IF NOT EXISTS breed_stock (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  breed_id UUID NOT NULL REFERENCES chick_breeds(id) ON DELETE CASCADE,
  month_year DATE NOT NULL, -- First day of the month (e.g., 2025-01-01 for January 2025)
  full_grown_available INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(breed_id, month_year) -- One record per breed per month
);

-- Table for tracking weekly egg hatching records
CREATE TABLE IF NOT EXISTS egg_hatching_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  breed_id UUID NOT NULL REFERENCES chick_breeds(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL, -- Monday of the week
  eggs_hatched INTEGER NOT NULL DEFAULT 0,
  hatch_rate DECIMAL(5,2), -- Percentage (e.g., 85.50 for 85.5%)
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(breed_id, week_start_date) -- One record per breed per week
);

-- Table for managing daily chick pricing system
CREATE TABLE IF NOT EXISTS daily_chick_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  breed_id UUID NOT NULL REFERENCES chick_breeds(id) ON DELETE CASCADE,
  base_price DECIMAL(10,2) NOT NULL, -- Day 1 price from catalogue
  daily_price_factor DECIMAL(5,2) NOT NULL DEFAULT 0.00, -- Percentage change per day (e.g., 5.00 for 5% increase)
  price_day_1 DECIMAL(10,2) NOT NULL,
  price_day_2 DECIMAL(10,2) NOT NULL,
  price_day_3 DECIMAL(10,2) NOT NULL,
  price_day_4 DECIMAL(10,2) NOT NULL,
  price_day_5 DECIMAL(10,2) NOT NULL,
  price_day_6 DECIMAL(10,2) NOT NULL,
  price_day_7 DECIMAL(10,2) NOT NULL,
  effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for tracking daily chick purchases
CREATE TABLE IF NOT EXISTS chick_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  breed_id UUID NOT NULL REFERENCES chick_breeds(id) ON DELETE CASCADE,
  hatch_batch_date DATE NOT NULL, -- The date when chicks hatched
  purchase_date DATE NOT NULL, -- The date of purchase
  chick_age_days INTEGER NOT NULL, -- Age of chicks when purchased (1-7 days)
  quantity_purchased INTEGER NOT NULL DEFAULT 0,
  unit_price DECIMAL(10,2) NOT NULL, -- Price per chick at time of purchase
  total_amount DECIMAL(10,2) NOT NULL, -- quantity * unit_price
  customer_name VARCHAR(255),
  customer_contact VARCHAR(255),
  payment_status VARCHAR(50) DEFAULT 'pending', -- pending, paid, partial
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_breed_stock_breed_month ON breed_stock(breed_id, month_year);
CREATE INDEX IF NOT EXISTS idx_egg_hatching_breed_week ON egg_hatching_records(breed_id, week_start_date);
CREATE INDEX IF NOT EXISTS idx_daily_pricing_breed_active ON daily_chick_pricing(breed_id, is_active);
CREATE INDEX IF NOT EXISTS idx_chick_purchases_breed_date ON chick_purchases(breed_id, purchase_date);
CREATE INDEX IF NOT EXISTS idx_chick_purchases_hatch_date ON chick_purchases(hatch_batch_date);

-- Enable Row Level Security (RLS)
ALTER TABLE breed_stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE egg_hatching_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_chick_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE chick_purchases ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated access
CREATE POLICY "Allow authenticated users to manage breed stock" ON breed_stock
  FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE POLICY "Allow authenticated users to manage egg hatching records" ON egg_hatching_records
  FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE POLICY "Allow authenticated users to manage daily pricing" ON daily_chick_pricing
  FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE POLICY "Allow authenticated users to manage chick purchases" ON chick_purchases
  FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Create triggers for updated_at columns
CREATE OR REPLACE FUNCTION update_stock_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_breed_stock_updated_at 
    BEFORE UPDATE ON breed_stock 
    FOR EACH ROW 
    EXECUTE FUNCTION update_stock_updated_at_column();

CREATE TRIGGER update_egg_hatching_updated_at 
    BEFORE UPDATE ON egg_hatching_records 
    FOR EACH ROW 
    EXECUTE FUNCTION update_stock_updated_at_column();

CREATE TRIGGER update_daily_pricing_updated_at 
    BEFORE UPDATE ON daily_chick_pricing 
    FOR EACH ROW 
    EXECUTE FUNCTION update_stock_updated_at_column();

CREATE TRIGGER update_chick_purchases_updated_at 
    BEFORE UPDATE ON chick_purchases 
    FOR EACH ROW 
    EXECUTE FUNCTION update_stock_updated_at_column();

-- Function to automatically calculate daily prices based on factor
CREATE OR REPLACE FUNCTION calculate_daily_prices()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate prices for days 2-7 based on daily_price_factor
    NEW.price_day_1 = NEW.base_price;
    NEW.price_day_2 = NEW.base_price * (1 + NEW.daily_price_factor / 100);
    NEW.price_day_3 = NEW.base_price * (1 + NEW.daily_price_factor / 100 * 2);
    NEW.price_day_4 = NEW.base_price * (1 + NEW.daily_price_factor / 100 * 3);
    NEW.price_day_5 = NEW.base_price * (1 + NEW.daily_price_factor / 100 * 4);
    NEW.price_day_6 = NEW.base_price * (1 + NEW.daily_price_factor / 100 * 5);
    NEW.price_day_7 = NEW.base_price * (1 + NEW.daily_price_factor / 100 * 6);
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_daily_prices_trigger
    BEFORE INSERT OR UPDATE ON daily_chick_pricing
    FOR EACH ROW
    EXECUTE FUNCTION calculate_daily_prices();
