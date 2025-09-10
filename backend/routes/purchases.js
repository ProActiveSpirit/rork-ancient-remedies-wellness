const express = require('express');
const { body, validationResult } = require('express-validator');
const { createClient } = require('@supabase/supabase-js');
const router = express.Router();

// Create Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

// Middleware to authenticate user
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.substring(7);
    
    let user = null;
    try {
      const { data: { user: authUser }, error: userError } = await Promise.race([
        supabase.auth.getUser(token),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Supabase timeout')), 5000)
        )
      ]);
      
      if (userError) throw userError;
      user = authUser;
    } catch (error) {
      console.error('Auth error:', error);
      
      // Fallback: decode JWT manually for development
      if (process.env.NODE_ENV === 'development') {
        try {
          const jwt = require('jsonwebtoken');
          const decoded = jwt.decode(token);
          if (decoded && decoded.sub) {
            user = {
              id: decoded.sub,
              email: decoded.email || 'test@example.com',
              user_metadata: decoded.user_metadata || {}
            };
          }
        } catch (jwtError) {
          console.error('JWT decode error:', jwtError);
        }
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

// POST /api/purchases - Record a new purchase
router.post('/', 
  authenticateUser,
  [
    body('product_id').notEmpty().withMessage('Product ID is required'),
    body('product_name').notEmpty().withMessage('Product name is required'),
    body('purchase_price').isFloat({ min: 0 }).withMessage('Valid purchase price is required'),
    body('payment_intent_id').optional().isString(),
    body('variant_id').optional().isString(),
    body('currency').optional().isString().isLength({ min: 3, max: 3 }),
    body('product_type').optional().isString()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        product_id,
        product_name,
        purchase_price,
        payment_intent_id,
        variant_id,
        currency = 'USD',
        product_type = 'ebook',
        payment_method = 'stripe'
      } = req.body;

      console.log('📚 Recording purchase:', {
        user_id: req.user.id,
        product_id,
        product_name,
        purchase_price
      });

      // Check if purchase already exists
      const { data: existingPurchase } = await supabase
        .from('user_purchases')
        .select('*')
        .eq('user_id', req.user.id)
        .eq('product_id', product_id)
        .eq('variant_id', variant_id || null)
        .single();

      if (existingPurchase) {
        return res.status(409).json({ 
          error: 'Purchase already exists',
          purchase: existingPurchase 
        });
      }

      // Insert new purchase
      const { data: purchase, error } = await supabase
        .from('user_purchases')
        .insert({
          user_id: req.user.id,
          product_id,
          product_name,
          product_type,
          variant_id,
          purchase_price,
          currency,
          payment_method,
          payment_intent_id,
          status: 'completed'
        })
        .select()
        .single();

      if (error) {
        console.error('Error recording purchase:', error);
        return res.status(500).json({ error: 'Failed to record purchase' });
      }

      console.log('✅ Purchase recorded successfully:', purchase.id);
      res.status(201).json({ 
        success: true, 
        purchase,
        message: 'Purchase recorded successfully' 
      });

    } catch (error) {
      console.error('Error in purchase recording:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// GET /api/purchases - Get user's purchases
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { status, product_type, limit = 50, offset = 0 } = req.query;

    let query = supabase
      .from('user_purchases')
      .select('*')
      .eq('user_id', req.user.id)
      .order('purchase_date', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    if (product_type) {
      query = query.eq('product_type', product_type);
    }

    query = query.range(offset, offset + limit - 1);

    const { data: purchases, error } = await query;

    if (error) {
      console.error('Error fetching purchases:', error);
      return res.status(500).json({ error: 'Failed to fetch purchases' });
    }

    res.json({ 
      success: true, 
      purchases,
      total: purchases.length 
    });

  } catch (error) {
    console.error('Error in purchases fetch:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/purchases/library - Get user's library (completed purchases only)
router.get('/library', authenticateUser, async (req, res) => {
  try {
    const { data: library, error } = await supabase
      .from('user_library')
      .select('*')
      .eq('user_id', req.user.id);

    if (error) {
      console.error('Error fetching library:', error);
      return res.status(500).json({ error: 'Failed to fetch library' });
    }

    res.json({ 
      success: true, 
      library,
      total: library.length 
    });

  } catch (error) {
    console.error('Error in library fetch:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/purchases/check/:productId - Check if user owns a product
router.get('/check/:productId', authenticateUser, async (req, res) => {
  try {
    const { productId } = req.params;
    const { variant_id } = req.query;

    const { data: purchase } = await supabase
      .from('user_purchases')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('product_id', productId)
      .eq('variant_id', variant_id || null)
      .eq('status', 'completed')
      .single();

    res.json({ 
      success: true, 
      owned: !!purchase,
      purchase: purchase || null
    });

  } catch (error) {
    console.error('Error checking ownership:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/purchases/:purchaseId/download - Track download
router.post('/:purchaseId/download', authenticateUser, async (req, res) => {
  try {
    const { purchaseId } = req.params;

    const { data: purchase, error } = await supabase
      .from('user_purchases')
      .update({
        download_count: supabase.raw('download_count + 1'),
        last_downloaded_at: new Date().toISOString()
      })
      .eq('id', purchaseId)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating download count:', error);
      return res.status(500).json({ error: 'Failed to track download' });
    }

    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    res.json({ 
      success: true, 
      message: 'Download tracked successfully',
      download_count: purchase.download_count
    });

  } catch (error) {
    console.error('Error in download tracking:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
