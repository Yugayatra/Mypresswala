@echo off
echo 🚀 MyPress-wala 2.0 - Quick Deployment Script
echo ================================================

REM Check if gcloud is installed
gcloud --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Google Cloud CLI is not installed.
    echo Please install it from: https://cloud.google.com/sdk/docs/install
    pause
    exit /b 1
)

echo ✅ Google Cloud CLI found

REM Authenticate and set project
echo 🔐 Authenticating with Google Cloud...
gcloud auth login
gcloud config set project mypress-wala-2

echo ✅ Project set to: mypress-wala-2

REM Enable required APIs
echo 📋 Enabling required APIs...
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable firebase.googleapis.com

echo ✅ APIs enabled successfully

REM Create Cloud SQL instance
echo 🗄️ Setting up Cloud SQL database...
gcloud sql instances create mypress-wala-db --database-version=MYSQL_8_0 --tier=db-f1-micro --region=asia-south1 --root-password=MyPressWala2024! --storage-type=SSD --storage-size=10GB --quiet

echo ✅ Cloud SQL instance created

REM Create database
gcloud sql databases create mypress_wala --instance=mypress-wala-db --quiet
echo ✅ Database 'mypress_wala' created

REM Deploy backend to Cloud Run
echo 🚀 Deploying backend to Cloud Run...
cd backend

gcloud run deploy mypress-wala-backend --source . --platform managed --region asia-south1 --allow-unauthenticated --set-env-vars NODE_ENV=production --set-env-vars DB_HOST=/cloudsql/mypress-wala-2:asia-south1:mypress-wala-db --set-env-vars DB_USER=root --set-env-vars DB_PASSWORD=MyPressWala2024! --set-env-vars DB_NAME=mypress_wala --add-cloudsql-instances mypress-wala-2:asia-south1:mypress-wala-db --quiet

echo ✅ Backend deployed to Cloud Run

REM Get the service URL
for /f "tokens=*" %%i in ('gcloud run services describe mypress-wala-backend --region=asia-south1 --format="value(status.url)"') do set SERVICE_URL=%%i
echo ✅ Backend URL: %SERVICE_URL%

cd ..

REM Build frontend for production
echo 🏗️ Building frontend for production...
cd frontend

REM Install Firebase if not already installed
if not exist "node_modules\firebase" (
    npm install firebase
)

REM Update environment variables with actual backend URL
echo VITE_API_BASE_URL=%SERVICE_URL% > .env.production
echo VITE_FIREBASE_API_KEY=your_firebase_api_key >> .env.production
echo VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com >> .env.production
echo VITE_FIREBASE_PROJECT_ID=your_project_id >> .env.production
echo VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com >> .env.production
echo VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id >> .env.production
echo VITE_FIREBASE_APP_ID=your_app_id >> .env.production

REM Build the frontend
npm run build

echo ✅ Frontend built successfully

cd ..

REM Create deployment package for Hostinger
echo 📦 Creating deployment package for Hostinger...
if not exist "deployment" mkdir deployment
if not exist "deployment\hostinger" mkdir deployment\hostinger

xcopy /E /I /Y "frontend\dist\*" "deployment\hostinger\"
copy "frontend\firebase-config.js" "deployment\hostinger\"
copy "frontend\src\services\firebaseAuth.js" "deployment\hostinger\"

echo ✅ Deployment package created in deployment\hostinger\

echo.
echo 🎉 Deployment completed successfully!
echo.
echo 📋 Next Steps:
echo 1. Set up Firebase project at: https://console.firebase.google.com/
echo 2. Update Firebase config in deployment\hostinger\firebase-config.js
echo 3. Upload files from deployment\hostinger\ to your Hostinger hosting
echo 4. Configure your domain and SSL
echo.
echo 🔗 Backend URL: %SERVICE_URL%
echo 📁 Frontend files: deployment\hostinger\
echo.
echo 📖 Follow DEPLOYMENT_GUIDE.md for detailed instructions
pause
