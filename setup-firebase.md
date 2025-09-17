# Firebase Setup for MyPress-wala 2.0

## 🔥 Firebase Project Setup

### 1. Create Firebase Project
1. Go to: https://console.firebase.google.com/
2. Click "Create a project"
3. Project name: `mypress-wala-2`
4. Enable Google Analytics (optional)
5. Choose Analytics account or create new

### 2. Enable Authentication
1. In Firebase Console → Authentication
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Phone" provider
5. Configure phone authentication:
   - **App verification**: Use reCAPTCHA
   - **Test phone numbers**: Add test numbers for development
   - **Quota**: Set appropriate limits

### 3. Get Firebase Config
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" → Web app
4. App nickname: `mypress-wala-frontend`
5. Copy the config object

### 4. Configure Firebase Rules
```javascript
// Firestore Rules (if using Firestore)
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}

// Storage Rules (if using Storage)
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 📱 Phone Authentication Configuration

### Test Phone Numbers
Add these for development:
- `+919876543211` (Super Admin)
- `+919876543212` (Apartment Admin)
- `+919876543213` (Vendor)
- `+919876543214` (Resident)
- `+919876543215` (Resident)

### Production Configuration
1. **App verification**: Use reCAPTCHA
2. **Quota limits**: Set appropriate daily limits
3. **SMS templates**: Customize OTP messages
4. **Rate limiting**: Configure to prevent abuse

## 🔧 Environment Variables

### Frontend (.env.production)
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=https://your-cloud-run-url.run.app
```

### Backend (.env)
```env
NODE_ENV=production
PORT=8080
DB_HOST=/cloudsql/your_project:region:instance_name
DB_USER=root
DB_PASSWORD=MyPressWala2024!
DB_NAME=mypress_wala
FIREBASE_ADMIN_SDK_KEY=your_service_account_key
```

## 🚀 Deployment Steps

1. **Setup Firebase project** (follow steps above)
2. **Configure authentication** (enable phone auth)
3. **Get Firebase config** (copy to frontend)
4. **Deploy backend** (Cloud Run)
5. **Deploy frontend** (Firebase Hosting)
6. **Test with real OTP** (Firebase phone auth)
