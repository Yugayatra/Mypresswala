# MyPress-wala.in

A simple, mobile-first web application for society-wide clothes ironing pickup & delivery platform for apartment complexes.

## Project Overview

MyPress-wala.in is designed for apartment complexes with ~3,000 flats and ~10,000 residents, providing a seamless ironing service with pickup and delivery.

## Features

- **4 User Roles**: Super Admin, Apartment Admin, Vendor, Resident
- **OTP-based Authentication**: Primary login flow with optional username/password
- **Mobile-first Design**: Card-based UI with no dropdowns
- **Complete Order Lifecycle**: From booking to delivery with status tracking
- **Payment Integration**: Platform fees and vendor payouts
- **Route Optimization**: Smart pickup batching for vendors

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Authentication**: JWT + OTP
- **Payments**: Razorpay/Stripe integration

## Quick Start

1. **Install Dependencies**
   ```bash
   npm run install:all
   ```

2. **Set up Environment Variables**
   ```bash
   # Create .env files in both frontend and backend directories
   # See .env.example files for required variables
   ```

3. **Set up Database**
   ```bash
   # Create MySQL database and run migrations
   cd backend
   npm run migrate
   npm run seed
   ```

4. **Start Development Servers**
   ```bash
   npm run dev
   ```

## Project Structure

```
mypress-wala/
├── frontend/          # React + Vite + Tailwind
├── backend/           # Node.js + Express + MySQL
├── database/          # SQL migrations and seeds
└── docs/             # Documentation
```

## API Endpoints

- **Auth**: `/api/auth/request-otp`, `/api/auth/verify-otp`
- **Bookings**: `/api/bookings`, `/api/bookings/{id}`
- **Payments**: `/api/payments/create`, `/api/payments/webhook`
- **Admin**: `/api/admin/apartments`, `/api/admin/vendors`

## Deployment

The application is designed to be deployed on Hostinger with:
- Frontend: Static hosting
- Backend: Node.js hosting
- Database: MySQL hosting

## License

MIT License - YugaYatra OPC Private Limited
