-- Migration: Create user_purchases table for tracking book purchases
-- This table stores all user purchases from the app

-- Create user_purchases table
CREATE TABLE IF NOT EXISTS user_purchases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id VARCHAR(255) NOT NULL, -- Shopify product ID
    product_name VARCHAR(500) NOT NULL,
    product_type VARCHAR(100) DEFAULT 'ebook', -- ebook, book, course, etc.
    variant_id VARCHAR(255), -- Shopify variant ID (optional)
    
    -- Purchase details
    purchase_price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50) DEFAULT 'stripe',
    payment_intent_id VARCHAR(255), -- Stripe payment intent ID
    
    -- Purchase status and metadata
    status VARCHAR(50) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded', 'cancelled')),
    purchase_date TIMESTAMPTZ DEFAULT NOW(),
    
    -- Additional metadata
    shopify_order_id VARCHAR(255), -- If we have Shopify order integration
    download_count INTEGER DEFAULT 0,
    last_downloaded_at TIMESTAMPTZ,
    
    -- Audit fields
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_purchases_user_id ON user_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_user_purchases_product_id ON user_purchases(product_id);
CREATE INDEX IF NOT EXISTS idx_user_purchases_status ON user_purchases(status);
CREATE INDEX IF NOT EXISTS idx_user_purchases_purchase_date ON user_purchases(purchase_date DESC);
CREATE INDEX IF NOT EXISTS idx_user_purchases_payment_intent ON user_purchases(payment_intent_id);

-- Create composite index for user + product lookups
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_purchases_user_product ON user_purchases(user_id, product_id, variant_id);

-- Enable Row Level Security (RLS)
ALTER TABLE user_purchases ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Users can only see their own purchases
CREATE POLICY "Users can view their own purchases" ON user_purchases
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own purchases (for API endpoints)
CREATE POLICY "Users can insert their own purchases" ON user_purchases
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own purchases (for download tracking)
CREATE POLICY "Users can update their own purchases" ON user_purchases
    FOR UPDATE USING (auth.uid() = user_id);

-- Service role can manage all purchases (for backend operations)
CREATE POLICY "Service role can manage all purchases" ON user_purchases
    FOR ALL USING (auth.role() = 'service_role');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_user_purchases_updated_at 
    BEFORE UPDATE ON user_purchases 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create view for user library (purchased books)
CREATE OR REPLACE VIEW user_library AS
SELECT 
    up.id as purchase_id,
    up.user_id,
    up.product_id,
    up.product_name,
    up.product_type,
    up.variant_id,
    up.purchase_price,
    up.currency,
    up.purchase_date,
    up.download_count,
    up.last_downloaded_at,
    up.status,
    up.created_at
FROM user_purchases up
WHERE up.status = 'completed'
ORDER BY up.purchase_date DESC;

-- Grant permissions to authenticated users for the view
GRANT SELECT ON user_library TO authenticated;

-- Create function to check if user owns a product
CREATE OR REPLACE FUNCTION user_owns_product(user_uuid UUID, product_id_param VARCHAR)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_purchases 
        WHERE user_id = user_uuid 
        AND product_id = product_id_param 
        AND status = 'completed'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION user_owns_product TO authenticated;
