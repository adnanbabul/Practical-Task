#!/bin/bash

# Customer Support Ticketing System - Deployment Script
# This script helps deploy the application to production

echo "🚀 Starting deployment process..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please copy .env.example to .env and configure it."
    exit 1
fi

# Install PHP dependencies
echo "📦 Installing PHP dependencies..."
composer install --optimize-autoloader --no-dev

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm ci

# Build production assets
echo "🔨 Building production assets..."
npm run build

# Generate application key if not set
echo "🔑 Checking application key..."
php artisan key:generate --force

# Create database if SQLite
if grep -q "DB_CONNECTION=sqlite" .env; then
    echo "🗄️  Setting up SQLite database..."
    touch database/database.sqlite
fi

# Run database migrations
echo "🗄️  Running database migrations..."
php artisan migrate --force

# Seed admin user
echo "👤 Seeding admin user..."
php artisan db:seed --class=AdminSeeder --force

# Create storage link
echo "🔗 Creating storage link..."
php artisan storage:link

# Cache configuration for production
echo "⚡ Optimizing for production..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Set proper permissions
echo "🔒 Setting permissions..."
chmod -R 755 storage bootstrap/cache

echo "✅ Deployment completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Configure your web server to point to the 'public' directory"
echo "2. Set up Pusher credentials in .env for real-time features"
echo "3. Start the queue worker: php artisan queue:work"
echo "4. Access your application and login with:"
echo "   Admin: admin@example.com / password"
echo "   Customer: customer@example.com / password"
echo ""
echo "🎉 Your support ticket system is ready!"
