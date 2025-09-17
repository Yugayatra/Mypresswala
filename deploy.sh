#!/bin/bash

# MyPress-wala 2.0 - Automated Deployment Script
echo "🚀 Starting MyPress-wala 2.0 Deployment to Google Cloud..."

# Configuration
PROJECT_ID="mypress-wala-2"
REGION="asia-south1"
SERVICE_NAME="mypress-wala-backend"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    print_error "Google Cloud CLI is not installed. Please install it first."
    echo "Download from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

print_status "Google Cloud CLI found"

# Authenticate and set project
echo "🔐 Authenticating with Google Cloud..."
gcloud auth login
gcloud config set project $PROJECT_ID

print_status "Project set to: $PROJECT_ID"

# Enable required APIs
echo "📋 Enabling required APIs..."
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable firebase.googleapis.com
gcloud services enable firebasehosting.googleapis.com

print_status "APIs enabled successfully"

# Create Cloud SQL instance (if not exists)
echo "🗄️ Setting up Cloud SQL database..."
if ! gcloud sql instances describe mypress-wala-db --quiet 2>/dev/null; then
    gcloud sql instances create mypress-wala-db \
        --database-version=MYSQL_8_0 \
        --tier=db-f1-micro \
        --region=$REGION \
        --root-password=MyPressWala2024! \
        --storage-type=SSD \
        --storage-size=10GB \
        --quiet
    
    print_status "Cloud SQL instance created"
    
    # Create database
    gcloud sql databases create mypress_wala --instance=mypress-wala-db --quiet
    print_status "Database 'mypress_wala' created"
else
    print_warning "Cloud SQL instance already exists"
fi

# Deploy backend to Cloud Run
echo "🚀 Deploying backend to Cloud Run..."
cd backend

# Build and deploy
gcloud run deploy $SERVICE_NAME \
    --source . \
    --platform managed \
    --region $REGION \
    --allow-unauthenticated \
    --set-env-vars NODE_ENV=production \
    --set-env-vars DB_HOST=/cloudsql/$PROJECT_ID:$REGION:mypress-wala-db \
    --set-env-vars DB_USER=root \
    --set-env-vars DB_PASSWORD=MyPressWala2024! \
    --set-env-vars DB_NAME=mypress_wala \
    --add-cloudsql-instances $PROJECT_ID:$REGION:mypress-wala-db \
    --quiet

print_status "Backend deployed to Cloud Run"

# Get the service URL
SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region=$REGION --format="value(status.url)")
print_status "Backend URL: $SERVICE_URL"

cd ..

# Build frontend for production
echo "🏗️ Building frontend for production..."
cd frontend

# Install Firebase if not already installed
if [ ! -d "node_modules/firebase" ]; then
    npm install firebase
fi

# Update environment variables with actual backend URL
echo "VITE_API_BASE_URL=$SERVICE_URL" > .env.production
echo "VITE_FIREBASE_API_KEY=your_firebase_api_key" >> .env.production
echo "VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com" >> .env.production
echo "VITE_FIREBASE_PROJECT_ID=your_project_id" >> .env.production
echo "VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com" >> .env.production
echo "VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id" >> .env.production
echo "VITE_FIREBASE_APP_ID=your_app_id" >> .env.production

# Build the frontend
npm run build

print_status "Frontend built successfully"

cd ..

# Create deployment package for Hostinger
echo "📦 Creating deployment package for Hostinger..."
mkdir -p deployment/hostinger
cp -r frontend/dist/* deployment/hostinger/
cp frontend/firebase-config.js deployment/hostinger/
cp frontend/src/services/firebaseAuth.js deployment/hostinger/

# Create upload instructions
cat > deployment/hostinger/UPLOAD_INSTRUCTIONS.md << EOF
# Hostinger Upload Instructions

## Files to Upload
Upload all files from this directory to your Hostinger public_html folder.

## Steps:
1. Login to Hostinger cPanel
2. Go to File Manager
3. Navigate to public_html
4. Upload all files from this directory
5. Set up your domain to point to these files

## Backend URL
Your backend is running at: $SERVICE_URL

## Next Steps:
1. Set up Firebase project
2. Update Firebase config in firebase-config.js
3. Configure your domain
4. Enable SSL certificate
EOF

print_status "Deployment package created in deployment/hostinger/"

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Set up Firebase project at: https://console.firebase.google.com/"
echo "2. Update Firebase config in deployment/hostinger/firebase-config.js"
echo "3. Upload files from deployment/hostinger/ to your Hostinger hosting"
echo "4. Configure your domain and SSL"
echo ""
echo "🔗 Backend URL: $SERVICE_URL"
echo "📁 Frontend files: deployment/hostinger/"
echo ""
echo "📖 Follow DEPLOYMENT_GUIDE.md for detailed instructions"
