# API Gateway for Microservices

A Node.js/Express API Gateway that routes requests from a frontend to multiple backend microservices. This gateway handles authentication, product catalog, shopping cart, and order management services.

## Features

- **Request Proxying**: Forwards requests to appropriate services with headers, query params, and body
- **Response Handling**: Returns service responses to client (preserves status codes, headers, body)
- **Error Handling**: Catches service failures and returns appropriate errors (503 if service down, 500 for errors)
- **CORS**: Enabled for frontend origin (configurable via env)
- **Rate Limiting**: 100 requests per 15 minutes per IP address
- **Request Logging**: Logs all incoming requests with method, path, status, and response time
- **Health Check**: Endpoint that checks all downstream services
- **Service Discovery**: Loads service URLs from environment variables with defaults

## Architecture

```
Frontend → API Gateway → Microservices
                ├─→ User Service (Auth & Users)
                ├─→ Product Service
                ├─→ Cart Service
                └─→ Order Service
```

## Project Structure

```
api-gateway/
├── src/
│   ├── config/
│   │   └── index.js              # Configuration & environment variables
│   ├── middleware/
│   │   ├── cors.js               # CORS configuration
│   │   ├── logger.js             # Request logging middleware
│   │   └── rateLimiter.js        # Rate limiting middleware
│   ├── routes/
│   │   ├── userRoutes.js         # User & auth routes
│   │   ├── productRoutes.js      # Product routes
│   │   ├── cartRoutes.js         # Cart routes
│   │   └── orderRoutes.js        # Order routes
│   ├── utils/
│   │   ├── proxy.js              # Request proxying utility
│   │   └── healthCheck.js        # Health check utility
│   └── server.js                 # Main application entry point
├── .env.example                  # Example environment variables
├── .gitignore
├── package.json
└── README.md
```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd demo-api-gateway
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Configure your environment variables in `.env`:
```env
PORT=3000
NODE_ENV=development

FRONTEND_URL=http://localhost:5173

USER_SERVICE_URL=http://localhost:3001
PRODUCT_SERVICE_URL=http://localhost:3002
CART_SERVICE_URL=http://localhost:3003
ORDER_SERVICE_URL=http://localhost:3004

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Usage

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The API Gateway will start on the port specified in your `.env` file (default: 3000).

## API Endpoints

### Health Check
- `GET /health` - Check gateway and all downstream services health

### Root
- `GET /` - API Gateway information and available endpoints

### Authentication & Users → User Service

| Method | Gateway Endpoint | Proxied To |
|--------|-----------------|------------|
| POST | `/api/auth/register` | `{USER_SERVICE_URL}/auth/register` |
| POST | `/api/auth/login` | `{USER_SERVICE_URL}/auth/login` |
| GET | `/api/users/:id` | `{USER_SERVICE_URL}/users/:id` |
| GET | `/api/users/email/:email` | `{USER_SERVICE_URL}/users/email/:email` |
| GET | `/api/users` | `{USER_SERVICE_URL}/users` |
| PUT | `/api/users/:id` | `{USER_SERVICE_URL}/users/:id` |
| DELETE | `/api/users/:id` | `{USER_SERVICE_URL}/users/:id` |

### Products → Product Catalog Service

| Method | Gateway Endpoint | Proxied To |
|--------|-----------------|------------|
| GET | `/api/products` | `{PRODUCT_SERVICE_URL}/products` |
| GET | `/api/products/:id` | `{PRODUCT_SERVICE_URL}/products/:id` |
| GET | `/api/products/category/:category` | `{PRODUCT_SERVICE_URL}/products/category/:category` |
| GET | `/api/products/available` | `{PRODUCT_SERVICE_URL}/products/available` |
| GET | `/api/products/search` | `{PRODUCT_SERVICE_URL}/products/search` |
| POST | `/api/products` | `{PRODUCT_SERVICE_URL}/products` |
| PUT | `/api/products/:id` | `{PRODUCT_SERVICE_URL}/products/:id` |
| DELETE | `/api/products/:id` | `{PRODUCT_SERVICE_URL}/products/:id` |

### Shopping Cart → Cart Service

| Method | Gateway Endpoint | Proxied To |
|--------|-----------------|------------|
| GET | `/api/cart/user/:userId` | `{CART_SERVICE_URL}/cart/user/:userId` |
| POST | `/api/cart/user/:userId` | `{CART_SERVICE_URL}/cart/user/:userId` |
| PUT | `/api/cart/user/:userId/items/:cartItemId` | `{CART_SERVICE_URL}/cart/user/:userId/items/:cartItemId` |
| DELETE | `/api/cart/user/:userId/items/:cartItemId` | `{CART_SERVICE_URL}/cart/user/:userId/items/:cartItemId` |
| DELETE | `/api/cart/user/:userId` | `{CART_SERVICE_URL}/cart/user/:userId` |

### Orders → Order Service

| Method | Gateway Endpoint | Proxied To |
|--------|-----------------|------------|
| GET | `/api/orders/user/:userId` | `{ORDER_SERVICE_URL}/orders/user/:userId` |
| GET | `/api/orders/:orderId/user/:userId` | `{ORDER_SERVICE_URL}/orders/:orderId/user/:userId` |
| GET | `/api/orders` | `{ORDER_SERVICE_URL}/orders` |
| POST | `/api/orders/user/:userId` | `{ORDER_SERVICE_URL}/orders/user/:userId` |
| PATCH | `/api/orders/:orderId/status` | `{ORDER_SERVICE_URL}/orders/:orderId/status` |
| PATCH | `/api/orders/:orderId/payment-status` | `{ORDER_SERVICE_URL}/orders/:orderId/payment-status` |
| DELETE | `/api/orders/:orderId/user/:userId` | `{ORDER_SERVICE_URL}/orders/:orderId/user/:userId` |

## Error Handling

The API Gateway handles various error scenarios:

- **503 Service Unavailable**: When a backend service is down or unreachable
- **504 Gateway Timeout**: When a backend service takes too long to respond
- **500 Internal Server Error**: For other unexpected errors
- **404 Not Found**: When a route doesn't exist
- **429 Too Many Requests**: When rate limit is exceeded

## Rate Limiting

By default, the API Gateway implements rate limiting:
- **Window**: 15 minutes (900,000ms)
- **Max Requests**: 100 per IP address

You can configure these values in your `.env` file:
```env
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Request Logging

All requests are logged with the following information:
- HTTP Method
- Request Path
- Status Code
- Response Time

Example log output:
```
GET /api/products 200 45ms
POST /api/auth/login 200 123ms
GET /api/cart/user/123 503 5002ms
```

## CORS Configuration

CORS is configured to allow requests from your frontend application. Set the `FRONTEND_URL` environment variable to your frontend's URL:

```env
FRONTEND_URL=http://localhost:5173
```

## Health Check Response

The `/health` endpoint returns the health status of all downstream services:

```json
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "services": [
    {
      "service": "User Service",
      "url": "http://localhost:3001",
      "status": "healthy",
      "statusCode": 200,
      "responseTime": "15ms"
    },
    {
      "service": "Product Service",
      "url": "http://localhost:3002",
      "status": "healthy",
      "statusCode": 200,
      "responseTime": "12ms"
    },
    {
      "service": "Cart Service",
      "url": "http://localhost:3003",
      "status": "healthy",
      "statusCode": 200,
      "responseTime": "18ms"
    },
    {
      "service": "Order Service",
      "url": "http://localhost:3004",
      "status": "down",
      "error": "ECONNREFUSED",
      "statusCode": null
    }
  ]
}
```

## Dependencies

- **express**: Web framework
- **axios**: HTTP client for proxying requests
- **cors**: CORS middleware
- **express-rate-limit**: Rate limiting middleware
- **dotenv**: Environment variable management
- **morgan**: HTTP request logger
- **helmet**: Security middleware

## Development

For development with auto-reload:
```bash
npm run dev
```

This uses `nodemon` to automatically restart the server when files change.

## License

MIT
