# ⚡ EV Charge Platform — Plateforme de Gestion de Bornes OCPP

Plateforme web complète de supervision et de gestion d'un réseau de bornes de recharge électrique, basée sur le protocole **OCPP 1.6J**.

Développé dans le cadre d'un stage d'ingénieur à **SmartSkills**, Tunisie.

---

## Stack technique

| Couche | Technologie |
|---|---|
| Serveur OCPP | Node.js + WebSocket |
| Backend API | Laravel 12 / PHP 8.2 |
| Authentification | JWT (tymon/jwt-auth) |
| Base de données | PostgreSQL 16 |
| Frontend | React 18 + TypeScript + Vite |
| UI | Ant Design 6 |
| Graphiques | ECharts |
| Carte | Leaflet + OpenStreetMap |
| Conteneurs | Docker + docker-compose |

---

## Modules développés

- ⚡ Supervision des bornes en temps réel (OCPP 1.6J)
- 🗺️ Carte interactive géolocalisée
- 📊 Sessions de recharge
- 🏷️ Badges RFID
- 🔔 Alertes automatiques
- 💶 Tarification (TND)
- 💳 Paiements
- 🔧 Maintenance
- 💾 Gestion Firmware
- 🚗 Véhicules
- 👥 Gestion utilisateurs + RBAC dynamique (5 rôles)
- 📋 Journal d'audit

---

## Lancer le projet

### 1. Base de données (Docker)
```bash
docker-compose up -d
```

### 2. Backend Laravel
```bash
cd laravel-app
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate
php artisan db:seed --class=RolePermissionSeeder
php artisan db:seed --class=RfidBadgeSeeder
php artisan db:seed --class=DemoDataSeeder
php artisan serve
```

### 3. Serveur OCPP
```bash
cd ocpp-server
npm install
npm run dev
```

### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```

Ouvrir : http://localhost:5173

---

## Compte Admin par défaut

| Email | Mot de passe |
|---|---|
| adem@test.com | password123 |

---

## Simulateur de borne

```bash
cd ocpp-server
node simulator/chargePointSimulator.js
```

---

## Architecture

```
Bornes / Simulateur
      │ WebSocket OCPP 1.6J
      ▼
Serveur OCPP — Node.js (port 9000)
      │ HTTP interne (token partagé)
      ▼
API REST — Laravel 12 (port 8000)
      │
      ▼
PostgreSQL 16 (Docker)
      ▲
      │ REST + JWT
      ▼
Frontend React 18 (port 5173)
```

---

## Auteur

**Adem Belhaj** — Stagiaire Ingénieur ESPRIT  
Encadrant : **Bassem Soua** — SmartSkills
