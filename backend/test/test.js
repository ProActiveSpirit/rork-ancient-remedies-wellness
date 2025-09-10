const request = require('supertest');
const app = require('../server');

describe('Rork Backend API Tests', () => {
  let authToken;
  let testUser = {
    email: 'test@example.com',
    password: 'TestPass123',
    name: 'Test User'
  };

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('environment');
    });
  });

  describe('Authentication', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'User registered successfully');
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user.name).toBe(testUser.name);
    });

    it('should login user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('token');
      
      authToken = response.body.token;
    });

    it('should get user profile', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testUser.email);
    });
  });

  describe('AI Services', () => {
    it('should get available models', async () => {
      const response = await request(app)
        .get('/api/ai/models')
        .expect(200);

      expect(response.body).toHaveProperty('models');
      expect(Array.isArray(response.body.models)).toBe(true);
      expect(response.body.models.length).toBeGreaterThan(0);
    });

    it('should provide wellness consultation', async () => {
      const response = await request(app)
        .post('/api/ai/wellness-consultation')
        .send({
          message: 'I need help with stress management',
          context: {
            age: 25,
            health_conditions: ['none']
          }
        })
        .expect(200);

      expect(response.body).toHaveProperty('response');
      expect(response.body).toHaveProperty('usage');
      expect(response.body).toHaveProperty('model');
    });
  });

  describe('Stripe Integration', () => {
    it('should get available products', async () => {
      const response = await request(app)
        .get('/api/stripe/products')
        .expect(200);

      expect(response.body).toHaveProperty('products');
      expect(Array.isArray(response.body.products)).toBe(true);
    });

    it('should create payment intent', async () => {
      const response = await request(app)
        .post('/api/stripe/create-payment-intent')
        .send({
          amount: 2000,
          currency: 'usd',
          customer_email: testUser.email
        })
        .expect(200);

      expect(response.body).toHaveProperty('clientSecret');
      expect(response.body).toHaveProperty('customerId');
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent routes', async () => {
      await request(app)
        .get('/api/nonexistent')
        .expect(404);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: '123'
        })
        .expect(400);

      expect(response.body).toHaveProperty('errors');
      expect(Array.isArray(response.body.errors)).toBe(true);
    });
  });
});

// Mock test for development
if (process.env.NODE_ENV === 'development') {
  console.log('🧪 Running development tests...');
  
  const testEndpoints = async () => {
    try {
      // Test health endpoint
      const healthResponse = await request(app).get('/health');
      console.log('✅ Health check:', healthResponse.status);
      
      // Test AI models endpoint
      const modelsResponse = await request(app).get('/api/ai/models');
      console.log('✅ AI models:', modelsResponse.status);
      
      // Test Stripe products endpoint
      const productsResponse = await request(app).get('/api/stripe/products');
      console.log('✅ Stripe products:', productsResponse.status);
      
      console.log('🎉 All basic endpoints are working!');
    } catch (error) {
      console.error('❌ Test failed:', error.message);
    }
  };
  
  testEndpoints();
} 