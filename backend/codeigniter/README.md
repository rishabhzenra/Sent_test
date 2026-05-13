# Sentinel – CodeIgniter API

## Setup

```bash
# 1. Install CodeIgniter 4 via Composer
composer create-project codeigniter4/appstarter . --no-dev

# 2. Copy environment file
cp env .env

# 3. Edit .env — set CI_ENVIRONMENT=development and DB credentials

# 4. Run migrations
php spark migrate

# 5. Start dev server
php spark serve --port=8080  # Runs on http://localhost:8080
```

## Environment Variables (.env)

```
CI_ENVIRONMENT = development
app.baseURL = 'http://localhost:8080/'

database.default.hostname = localhost
database.default.database = sentinel_ci
database.default.username = root
database.default.password =
database.default.DBDriver = MySQLi

# Firebase (via HTTP requests or kreait/firebase-php)
FIREBASE_PROJECT_ID = your_project_id
FIREBASE_API_KEY    = your_api_key
```

## Recommended Libraries

```bash
composer require kreait/firebase-php   # Firebase Admin SDK
composer require vlucas/phpdotenv      # .env support
```

## Folder Structure (after install)

```
codeigniter/
├── app/
│   ├── Controllers/
│   │   ├── BaseController.php
│   │   ├── Api/
│   │   │   ├── AuthController.php
│   │   │   └── UserController.php
│   ├── Filters/
│   │   └── FirebaseAuthFilter.php
│   ├── Models/
│   │   └── UserModel.php
│   └── Config/
│       ├── Routes.php
│       └── Filters.php
├── writable/
└── public/
```

## API Routes (app/Config/Routes.php)

```php
$routes->group('api', ['filter' => 'firebaseAuth'], function ($routes) {
    $routes->get('users/me', 'Api\UserController::me');
    $routes->patch('users/me', 'Api\UserController::update');
});

// Public routes
$routes->post('api/auth/verify', 'Api\AuthController::verify');
```
