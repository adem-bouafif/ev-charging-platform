# Backend Laravel

Ce dossier contient uniquement les fichiers métier spécifiques au projet
(modèles, contrôleurs, migrations, routes). Il faut l'installer dans une
vraie application Laravel fraîche.

## Installation

```bash
# 1. Créer un projet Laravel neuf ailleurs (nécessite composer + accès à packagist.org)
composer create-project laravel/laravel laravel-app
cd laravel-app

# 2. Copier les fichiers de ce dossier dans le projet fraîchement créé
cp -r ../backend/app/Http/Controllers/Api/* app/Http/Controllers/Api/
cp -r ../backend/app/Http/Controllers/Internal/* app/Http/Controllers/Internal/
cp -r ../backend/app/Models/* app/Models/
cp -r ../backend/database/migrations/* database/migrations/
cp ../backend/routes/api.php routes/api.php

# 3. Installer l'authentification JWT
composer require tymon/jwt-auth
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret

# 4. Configurer la base de données dans .env (PostgreSQL recommandé)
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=ev_charging
DB_USERNAME=postgres
DB_PASSWORD=postgres

# 5. Migrer
php artisan migrate

# 6. Créer le middleware internal.token (vérifie le token partagé avec le serveur OCPP)
php artisan make:middleware VerifyInternalToken
# -> comparer $request->bearerToken() avec config('services.ocpp.internal_token')
# -> enregistrer l'alias 'internal.token' dans bootstrap/app.php

# 7. Lancer
php artisan serve
```

## Ce qui reste à développer (hors squelette fourni)

- Authentification JWT complète (login/logout/refresh) + gestion des rôles
- `RfidBadge`, `ChargingSession`, `User` models + migrations
- Diffusion temps réel des événements vers le frontend (Laravel Reverb)
- Modules 5 à 18 du cahier des charges (paiement, tarification, maintenance...)
