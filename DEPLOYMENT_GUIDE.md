# MyPress-wala 2.0 - Deployment Guide

## 🚀 **Deployment Strategy: Hostinger + Google Cloud**

### **Architecture**
- **Frontend**: Hostinger Shared Hosting (your domain)
- **Backend**: Google Cloud Run
- **Database**: Google Cloud SQL
- **Authentication**: Firebase Phone Auth

## 📋 **Step-by-Step Deployment**

### **Phase 1: Google Cloud Backend Setup**

#### 1.1 Create Google Cloud Project
1. Go to: https://console.cloud.google.com/
2. Create new project: `mypress-wala-2`
3. Enable billing (use $300 free credits)

#### 1.2 Enable Required APIs
```bash
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable firebase.googleapis.com
```

#### 1.3 Create Cloud SQL Database
```bash
gcloud sql instances create mypress-wala-db \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region=asia-south1 \
    --root-password=MyPressWala2024! \
    --storage-type=SSD \
    --storage-size=10GB

gcloud sql databases create mypress_wala --instance=mypress-wala-db
```

#### 1.4 Deploy Backend to Cloud Run
```bash
# Build and deploy
gcloud run deploy mypress-wala-backend \
    --source ./backend \
    --platform managed \
    --region asia-south1 \
    --allow-unauthenticated \
    --set-env-vars NODE_ENV=production
```

### **Phase 2: Firebase Setup**

#### 2.1 Create Firebase Project
1. Go to: https://console.firebase.google.com/
2. Create project: `mypress-wala-2`
3. Enable Google Analytics (optional)

#### 2.2 Enable Phone Authentication
1. Go to Authentication → Sign-in method
2. Enable "Phone" provider
3. Configure reCAPTCHA
4. Add test phone numbers:
   - `+919876543211` (Super Admin)
   - `+919876543212` (Apartment Admin)
   - `+919876543213` (Vendor)
   - `+919876543214` (Resident)
   - `+919876543215` (Resident)

#### 2.3 Get Firebase Config
1. Go to Project Settings → General
2. Scroll to "Your apps"
3. Add web app: `mypress-wala-frontend`
4. Copy the config object

### **Phase 3: Frontend Deployment to Hostinger**

#### 3.1 Build Production Frontend
```bash
cd frontend
npm install firebase
npm run build
```

#### 3.2 Configure Environment Variables
Update `env.production` with your actual values:
```env
VITE_API_BASE_URL=https://your-backend-url.run.app
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

#### 3.3 Upload to Hostinger
1. **Login to Hostinger cPanel**
2. **Go to File Manager**
3. **Navigate to `public_html`**
4. **Upload all files from `frontend/dist/` folder**
5. **Set up your domain to point to these files**

#### 3.4 Domain Configuration
1. **In Hostinger cPanel**:
   - Go to "Subdomains" or "Addon Domains"
   - Point your domain to `public_html`
2. **Update DNS** (if needed):
   - A record: `@` → Hostinger IP
   - CNAME: `www` → your domain

### **Phase 4: SSL and Security**

#### 4.1 Enable SSL Certificate
1. **In Hostinger cPanel**:
   - Go to "SSL/TLS"
   - Enable "Let's Encrypt" SSL
   - Force HTTPS redirect

#### 4.2 Configure CORS
Update backend CORS settings for your domain:
```javascript
app.use(cors({
  origin: ['https://yourdomain.com', 'https://www.yourdomain.com'],
  credentials: true
}))
```

## 🧪 **Testing the Deployment**

### **Test Checklist**
- [ ] Frontend loads on your domain
- [ ] Firebase Phone Auth works
- [ ] OTP is received via SMS
- [ ] Backend API responds correctly
- [ ] Database connections work
- [ ] All user roles can login
- [ ] Booking flow works end-to-end

### **Test URLs**
- **Frontend**: `https://yourdomain.com`
- **Backend Health**: `https://your-backend-url.run.app/api/health`
- **API Docs**: `https://your-backend-url.run.app/api/docs`

## 💰 **Cost Estimation**

### **Google Cloud (Monthly)**
- **Cloud Run**: ~$5-10 (pay per request)
- **Cloud SQL**: ~$25-50 (db-f1-micro)
- **Total**: ~$30-60/month

### **Hostinger**
- **Shared Hosting**: Already paid
- **Domain**: Already paid
- **SSL**: Free with Let's Encrypt

### **Firebase**
- **Phone Auth**: Free tier (10K verifications/month)
- **Total**: $0 (within free tier)

## 🎯 **Benefits of This Setup**

✅ **Cost Effective**: Use existing Hostinger hosting
✅ **Scalable**: Google Cloud backend scales automatically
✅ **Professional**: Your own domain with SSL
✅ **Real OTP**: Firebase Phone Auth with SMS
✅ **Reliable**: Managed database with backups
✅ **Fast**: CDN and optimized hosting

## 🚀 **Next Steps**

1. **Set up Google Cloud project**
2. **Create Firebase project**
3. **Deploy backend to Cloud Run**
4. **Build and upload frontend to Hostinger**
5. **Configure domain and SSL**
6. **Test with real OTP**

**Ready to deploy? Let's start with Google Cloud setup!** 🎉
