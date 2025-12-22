-- Add availability status fields to chick_breeds table
ALTER TABLE public.chick_breeds 
ADD COLUMN IF NOT EXISTS availability_status VARCHAR(50) DEFAULT 'not_available',
ADD COLUMN IF NOT EXISTS available_date DATE,
ADD COLUMN IF NOT EXISTS days_until_ready INTEGER,
ADD COLUMN IF NOT EXISTS is_available_soon BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS availability_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create an index for querying available breeds
CREATE INDEX IF NOT EXISTS idx_chick_breeds_availability 
ON public.chick_breeds(availability_status, available_date, is_available_soon);

-- Add a trigger to automatically update availability_updated_at
CREATE OR REPLACE FUNCTION update_availability_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.availability_updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_availability_timestamp ON public.chick_breeds;
CREATE TRIGGER trigger_update_availability_timestamp
    BEFORE UPDATE OF availability_status, available_date, days_until_ready, is_available_soon
    ON public.chick_breeds
    FOR EACH ROW
    EXECUTE FUNCTION update_availability_timestamp();

-- Add some sample data for testing
UPDATE public.chick_breeds 
SET 
    availability_status = 'ready_in_1_week',
    available_date = CURRENT_DATE + INTERVAL '7 days',
    days_until_ready = 7,
    is_available_soon = true
WHERE name = 'American Bresse';

UPDATE public.chick_breeds 
SET 
    availability_status = 'ready_in_4_days',
    available_date = CURRENT_DATE + INTERVAL '4 days',
    days_until_ready = 4,
    is_available_soon = true
WHERE name = 'Buff Orpington';

UPDATE public.chick_breeds 
SET 
    availability_status = 'ready',
    available_date = CURRENT_DATE,
    days_until_ready = 0,
    is_available_soon = true
WHERE name = 'Light Sussex';
