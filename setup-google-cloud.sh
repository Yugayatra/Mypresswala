#!/bin/bash

# Google Cloud Setup Script for MyPress-wala 2.0
echo "🚀 Setting up Google Cloud for MyPress-wala 2.0..."

# Set your project ID (replace with your actual project ID)
PROJECT_ID="mypress-wala-2"

# Set the project
gcloud config set project $PROJECT_ID

echo "📋 Enabling required APIs..."

# Enable required APIs
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable firebase.googleapis.com
gcloud services enable firebasehosting.googleapis.com
gcloud services enable firebaseauth.googleapis.com

echo "✅ APIs enabled successfully!"

# Create Cloud SQL instance
echo "🗄️ Creating Cloud SQL instance..."
gcloud sql instances create mypress-wala-db \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region=asia-south1 \
    --root-password=MyPressWala2024! \
    --storage-type=SSD \
    --storage-size=10GB

echo "✅ Cloud SQL instance created!"

# Create database
echo "📊 Creating database..."
gcloud sql databases create mypress_wala --instance=mypress-wala-db

echo "✅ Database created!"

echo "🎉 Google Cloud setup complete!"
echo "📝 Next steps:"
echo "1. Set up Firebase project"
echo "2. Configure Firebase Authentication"
echo "3. Deploy backend to Cloud Run"
echo "4. Deploy frontend to Firebase Hosting"
