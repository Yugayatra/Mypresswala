#!/bin/bash

# Firebase Project Setup Script for MyPress-wala 2.0
echo "🔥 Setting up Firebase project for MyPress-wala 2.0..."

# Configuration
PROJECT_ID="mypress-wala-2"
FIREBASE_PROJECT_ID="mypress-wala-2"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    print_error "Firebase CLI is not installed. Installing..."
    npm install -g firebase-tools
fi

print_status "Firebase CLI found"

# Login to Firebase
echo "🔐 Logging into Firebase..."
firebase login

# Initialize Firebase project
echo "🚀 Initializing Firebase project..."
firebase init --project $FIREBASE_PROJECT_ID

print_info "Please select the following options in Firebase init:"
echo "1. Authentication"
echo "2. Hosting (optional, since we're using Hostinger)"
echo "3. Firestore (optional)"

# Enable Authentication
echo "📱 Enabling Phone Authentication..."
firebase auth:export --project $FIREBASE_PROJECT_ID

print_info "Manual steps required:"
echo "1. Go to Firebase Console: https://console.firebase.google.com/"
echo "2. Select your project: $FIREBASE_PROJECT_ID"
echo "3. Go to Authentication → Sign-in method"
echo "4. Enable 'Phone' provider"
echo "5. Configure reCAPTCHA"
echo "6. Add test phone numbers:"
echo "   - +919876543211 (Super Admin)"
echo "   - +919876543212 (Apartment Admin)"
echo "   - +919876543213 (Vendor)"
echo "   - +919876543214 (Resident)"
echo "   - +919876543215 (Resident)"

# Get Firebase config
echo "🔧 Getting Firebase configuration..."
firebase apps:sdkconfig web --project $FIREBASE_PROJECT_ID

print_status "Firebase project setup completed!"
print_info "Copy the Firebase config and update your frontend environment variables"

echo ""
echo "📋 Next Steps:"
echo "1. Update frontend/.env.production with Firebase config"
echo "2. Run the deployment script: ./deploy.sh"
echo "3. Upload frontend files to Hostinger"
echo "4. Configure your domain"
