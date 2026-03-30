# Smart E-Commerce (MERN)

A full-stack Smart E-Commerce platform with:
- User and Admin authentication (JWT)
- Product catalog with filtering, sorting, and pagination
- Cart and order management
- Grocery intelligence (expiry-aware discounts and alerts)
- Fashion Virtual Try-On (MVP flow with upload, preview, save, history)

## Project Structure

- backend: Express API + MongoDB models/controllers/routes
- frontend: Vite frontend application
- PROJECT_MASTER_DOCUMENTATION.txt: Detailed technical documentation
- PROJECT_WORKFLOW_AND_DFD.txt: Workflow and DFD-oriented documentation

## Features

### User Features
- Register/Login
- Browse products
- Search, filter, sort, paginate products
- Add to cart, update quantities, remove items, clear cart
- Place orders and view order history
- Use Try-On module:
  - Upload image
  - Select fashion product
  - Generate preview (current engine: mock)
  - Save and view Try-On history

### Admin Features
- Manage users
- Manage products
- Manage orders and update order status
- View grocery expiry alerts dashboard

### Smart Grocery Logic
- Dynamic discount by expiry windows
- Expiry badge and discounted pricing in product/cart/order/admin flows

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT, bcryptjs
- multer (image uploads)

### Frontend
- Vite app
- Routing and service-layer API integration
- Tailwind-based UI styles

## Environment Setup

## 1) Backend env file
Create/update backend/.env with values like:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart-ecommerce
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

You can also refer to backend/.env.example.

## Installation

### Backend

```powershell
cd backend
npm install
```

### Frontend

```powershell
cd frontend
npm install
```

## Run the Project

### Terminal 1 (Backend)

```powershell
cd backend
npm run dev
```

### Terminal 2 (Frontend)

```powershell
cd frontend
npm run dev
```

Open: http://localhost:5173

## Seeding Data

Run from backend folder:

```powershell
npm run seed
```

Seed only admin:

```powershell
npm run seed:admin
```

Default admin credentials (from seed script flow):
- Email: admin@example.com
- Password: Admin@123

## Backend Scripts

From backend/package.json:

- npm run dev -> start backend with nodemon
- npm start -> start backend with node
- npm run seed -> seed admin + sample data
- npm run seed:admin -> seed admin only

## Frontend Scripts

From frontend/package.json:

- npm run dev -> start Vite dev server
- npm run build -> production build
- npm run preview -> preview production build

## Main API Groups

Base path: /api

- /health
- /auth
- /products
- /cart
- /orders
- /admin
- /tryon

## Try-On Note

Current Try-On is MVP with mock preview engine for workflow validation.

Implemented flow:
1. Upload image
2. Select fashion product
3. Generate preview response
4. Save result
5. View history

The architecture is ready to replace mock preview with a real AI/VTON inference engine later.

## Troubleshooting

### Frontend proxy ECONNREFUSED on /api/*
This means backend is not running.

Fix:
1. Start backend using npm run dev in backend folder
2. Keep frontend and backend running in separate terminals

### MongoDB connection issues
- Verify MONGO_URI in backend/.env
- Restart backend after env changes
- Re-run seed if needed

## Next Recommended Steps

1. Payment integration (Razorpay/Stripe)
2. Replace mock Try-On with real AI model inference
3. Add tests (unit/integration/e2e)
4. Deploy with CI/CD and production hardening
