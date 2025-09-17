# MyPress-wala.in Setup Guide

## Quick Start

### Option 1: Docker Setup (Recommended)

1. **Prerequisites**
   - Docker and Docker Compose installed
   - Git

2. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd mypress-wala
   docker-compose up -d
   ```

3. **Initialize Database**
   ```bash
   # Wait for MySQL to start, then run migrations
   docker-compose exec backend npm run migrate
   docker-compose exec backend npm run seed
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

### Option 2: Local Development Setup

1. **Prerequisites**
   - Node.js 18+
   - MySQL 8.0+
   - npm or yarn

2. **Database Setup**
   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE mypress_wala;
   ```

3. **Backend Setup**
   ```bash
   cd backend
   cp env.example .env
   # Edit .env with your database credentials
   npm install
   npm run migrate
   npm run seed
   npm run dev
   ```

4. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Environment Variables

### Backend (.env)
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=mypress_wala
DB_USER=root
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# OTP Configuration
OTP_EXPIRES_IN=300
OTP_MAX_ATTEMPTS=5

# Twilio Configuration (for SMS OTP)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Server Configuration
PORT=5000
NODE_ENV=development

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Platform Settings
PLATFORM_BASE_FEE_PERCENT=12.00
PLATFORM_EXPRESS_FEE_PERCENT=24.00
STANDARD_DELIVERY_HOURS=48
EXPRESS_DELIVERY_HOURS=24
```

## Sample Data

The application comes with sample data including:
- 1 apartment (Green Valley Apartments)
- 2 towers (Tower A, Tower B)
- 40 flats (10 floors × 4 flats per floor)
- 1 vendor (Quick Press Services)
- 1 super admin, 1 apartment admin, 1 vendor user, 5 residents

### Test Credentials
- **Super Admin**: Phone: +919876543211
- **Apartment Admin**: Phone: +919876543212
- **Vendor**: Phone: +919876543213
- **Residents**: +919876543214 to +919876543218

## API Endpoints

### Authentication
- `POST /api/auth/request-otp` - Request OTP
- `POST /api/auth/verify-otp` - Verify OTP and login
- `POST /api/auth/register` - Complete registration
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - Get bookings (filtered by role)
- `GET /api/bookings/:id` - Get booking details
- `PATCH /api/bookings/:id/status` - Update booking status

### Payments
- `POST /api/payments/create` - Create payment request
- `POST /api/payments/webhook` - Payment gateway webhook
- `GET /api/payments/:transaction_id/status` - Get payment status

### Admin
- `POST /api/admin/apartments` - Create apartment
- `GET /api/admin/apartments` - Get apartments
- `POST /api/admin/vendors` - Create vendor
- `GET /api/admin/vendors` - Get vendors
- `GET /api/admin/reports` - Get reports

### Vendor
- `GET /api/vendor/bookings` - Get vendor bookings
- `GET /api/vendor/route-optimize` - Get route optimization
- `GET /api/vendor/dashboard` - Get vendor dashboard stats
- `GET /api/vendor/payouts` - Get vendor payouts

## User Roles & Permissions

### Super Admin
- Full platform access
- Manage apartments, vendors, users
- View all reports and analytics
- Configure platform settings

### Apartment Admin
- Manage their apartment only
- Approve/reject vendors for their apartment
- View apartment-level reports
- Manage residents (optional)

### Vendor
- View assigned bookings
- Update booking status
- Access route optimization
- View payouts and performance

### Resident
- Create bookings
- Track order status
- Make payments
- View booking history

## Development Commands

### Backend
```bash
npm run dev          # Start development server
npm run migrate      # Run database migrations
npm run seed         # Seed sample data
npm start           # Start production server
```

### Frontend
```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run preview     # Preview production build
```

### Database
```bash
# Run migrations
npx knex migrate:latest

# Rollback migrations
npx knex migrate:rollback

# Run seeds
npx knex seed:run
```

## Testing

### Manual Testing Checklist
- [ ] OTP authentication flow
- [ ] User registration and role assignment
- [ ] Booking creation and management
- [ ] Status updates by vendors
- [ ] Payment flow (mock)
- [ ] Admin panel functionality
- [ ] Route optimization
- [ ] Reports and analytics

### API Testing
Use tools like Postman or curl to test API endpoints:

```bash
# Request OTP
curl -X POST http://localhost:5000/api/auth/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543214"}'

# Verify OTP (use OTP from console logs in development)
curl -X POST http://localhost:5000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919876543214", "otp": "123456"}'
```

## Deployment

### Production Environment
1. Set up MySQL database on your hosting provider
2. Configure environment variables
3. Build frontend: `npm run build`
4. Start backend: `npm start`
5. Set up reverse proxy (nginx) for SSL and routing

### Hostinger Deployment
1. Upload backend files to hosting directory
2. Set up MySQL database in Hostinger control panel
3. Configure environment variables
4. Install dependencies and run migrations
5. Set up domain and SSL certificate

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MySQL service is running
   - Verify database credentials in .env
   - Ensure database exists

2. **OTP Not Sending**
   - Check Twilio credentials (production)
   - Check console logs for OTP in development
   - Verify phone number format

3. **Frontend Not Loading**
   - Check if backend is running on port 5000
   - Verify proxy configuration in vite.config.js
   - Check browser console for errors

4. **Migration Errors**
   - Ensure database is empty or use rollback
   - Check MySQL version compatibility
   - Verify knex configuration

### Logs
- Backend logs: Check console output
- Database logs: Check MySQL error logs
- Frontend logs: Check browser developer tools

## Support

For issues and questions:
1. Check this documentation
2. Review the flow.md file for detailed specifications
3. Check GitHub issues
4. Contact development team

## License

MIT License - YugaYatra OPC Private Limited
