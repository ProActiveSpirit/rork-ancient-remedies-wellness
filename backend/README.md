# Rork Backend API

A Node.js Express backend for the Rork Ancient Remedies Wellness Hub, featuring Stripe payment processing and Claude AI integration.

## Features

- **Stripe Integration**: Complete payment processing with subscriptions
- **Claude AI Integration**: Wellness consultations and remedy recommendations
- **JWT Authentication**: Secure user authentication and authorization
- **Rate Limiting**: API protection against abuse
- **Comprehensive Logging**: Request, error, and performance logging
- **Input Validation**: Robust validation using express-validator
- **Error Handling**: Centralized error handling with detailed logging

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Stripe account and API keys
- Anthropic API key for Claude AI

## Installation

1. **Clone the repository and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your actual API keys:
   ```env
   PORT=3001
   NODE_ENV=development
   
   # Stripe Configuration
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
   
   # Claude AI Configuration
   ANTHROPIC_API_KEY=sk-ant-your_anthropic_api_key_here
   
   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here
   
   # CORS Configuration
   ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication

#### POST `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "preferences": {
      "theme": "light",
      "notifications": true,
      "language": "en"
    },
    "subscription": {
      "status": "free",
      "plan": "basic"
    }
  },
  "token": "jwt_token_here"
}
```

#### POST `/api/auth/login`
Login user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

#### GET `/api/auth/profile`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

#### PUT `/api/auth/profile`
Update user profile (requires authentication).

**Request Body:**
```json
{
  "name": "Updated Name",
  "preferences": {
    "theme": "dark",
    "notifications": false
  }
}
```

### Stripe Payments

#### POST `/api/stripe/create-payment-intent`
Create a payment intent for one-time payments.

**Request Body:**
```json
{
  "amount": 2000,
  "currency": "usd",
  "customer_email": "user@example.com",
  "metadata": {
    "product": "premium_consultation"
  }
}
```

**Response:**
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "customerId": "cus_xxx"
}
```

#### POST `/api/stripe/create-subscription`
Create a subscription.

**Request Body:**
```json
{
  "priceId": "price_xxx",
  "customer_email": "user@example.com",
  "payment_method_id": "pm_xxx",
  "metadata": {
    "plan": "premium"
  }
}
```

#### GET `/api/stripe/subscriptions/:customerId`
Get customer subscriptions.

#### POST `/api/stripe/cancel-subscription/:subscriptionId`
Cancel a subscription.

#### GET `/api/stripe/products`
Get available products and prices.

### AI Services

#### POST `/api/ai/wellness-consultation`
Get wellness consultation from Claude AI.

**Request Body:**
```json
{
  "message": "I'm feeling tired and stressed lately. What natural remedies can help?",
  "context": {
    "age": 30,
    "health_conditions": ["none"],
    "medications": ["none"]
  },
  "model": "claude-3-sonnet-20240229"
}
```

**Response:**
```json
{
  "response": "Based on your symptoms of fatigue and stress...",
  "usage": {
    "input_tokens": 150,
    "output_tokens": 300
  },
  "model": "claude-3-sonnet-20240229"
}
```

#### POST `/api/ai/remedy-recommendation`
Get specific remedy recommendations.

**Request Body:**
```json
{
  "message": "Natural sleep remedies for insomnia",
  "context": {
    "allergies": ["none"],
    "preferences": ["herbal", "non-addictive"]
  }
}
```

#### POST `/api/ai/health-assessment`
Get preliminary health assessment.

#### POST `/api/ai/recipe-generation`
Generate healthy recipes.

#### POST `/api/ai/wellness-plan`
Create personalized wellness plans.

#### GET `/api/ai/models`
Get available AI models.

## Webhook Handling

The backend includes webhook endpoints for Stripe events:

- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

## Security Features

- **Helmet.js**: Security headers
- **CORS**: Configurable cross-origin requests
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Comprehensive request validation
- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with 12 salt rounds

## Logging

The application includes comprehensive logging:

- **Request Logging**: All HTTP requests with timing
- **Error Logging**: Detailed error tracking with stack traces
- **Payment Logging**: Stripe payment events
- **AI Request Logging**: Claude API usage tracking
- **Security Logging**: Authentication and authorization events

Logs are stored in the `logs/` directory and also output to console.

## Development

### Running Tests
```bash
npm test
```

### Production Build
```bash
npm start
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3001) |
| `NODE_ENV` | Environment | No (default: development) |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Yes |
| `ANTHROPIC_API_KEY` | Claude AI API key | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `ALLOWED_ORIGINS` | CORS allowed origins | No |

## Error Handling

The application includes centralized error handling with:

- HTTP status codes
- Detailed error messages
- Stack traces in development
- Structured error logging

## Rate Limiting

API endpoints are protected with rate limiting:
- 100 requests per 15 minutes per IP address
- Customizable limits per endpoint

## File Structure

```
backend/
├── routes/
│   ├── auth.js          # Authentication routes
│   ├── stripe.js        # Stripe payment routes
│   └── ai.js           # Claude AI routes
├── middleware/
│   └── errorHandler.js  # Error handling middleware
├── utils/
│   ├── validation.js    # Validation utilities
│   └── logger.js        # Logging utilities
├── logs/               # Application logs
├── server.js           # Main application file
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details. 