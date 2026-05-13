# Sentinel – Laravel API

## Setup

```bash
# 1. Install Laravel via Composer
composer create-project laravel/laravel . "^11.0"

# 2. Copy environment file
cp .env.example .env

# 3. Generate app key
php artisan key:generate

# 4. Configure .env with your DB and Firebase credentials
# 5. Run migrations
php artisan migrate

# 6. Start dev server
php artisan serve  # Runs on http://localhost:8000
```

## Environment Variables

```
APP_NAME=Sentinel
APP_ENV=local
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sentinel
DB_USERNAME=root
DB_PASSWORD=

# Firebase Admin (via kreait/firebase-php)
FIREBASE_CREDENTIALS=storage/app/firebase-credentials.json
FIREBASE_PROJECT_ID=your_project_id
```

## Recommended Packages

```bash
composer require kreait/laravel-firebase    # Firebase Admin SDK for PHP
composer require laravel/sanctum            # API token auth (optional if using Firebase)
composer require spatie/laravel-permission  # Role/Permission management
```

## Folder Structure (after install)

```
laravel/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AuthController.php
│   │   │   ├── UserController.php
│   │   │   └── Api/
│   │   ├── Middleware/
│   │   │   └── VerifyFirebaseToken.php
│   │   └── Requests/
│   ├── Models/
│   └── Services/
├── routes/
│   └── api.php
├── database/
│   └── migrations/
└── config/
    └── firebase.php
```
