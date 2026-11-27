# Rapport de Stage de Fin d'Études

---

**Établissement :** École Supérieure Privée d'Ingénierie et de Technologie — ESPRIT  
**Filière :** Génie Informatique  
**Niveau :** 4ème année  
**Période de stage :** Été 2026  
**Titre du projet :** Conception et développement d'une plateforme de gestion de bornes de recharge électrique (OCPP)  
**Étudiant :** Adem Belhaj  
**Encadrant académique :** [Nom de l'encadrant]  
**Encadrant professionnel :** [Nom de l'encadrant entreprise]  
**Entreprise d'accueil :** [Nom de l'entreprise]

---

## Résumé

Ce rapport présente le travail réalisé durant mon stage de fin d'études à l'école ESPRIT. Le projet consiste en la conception et le développement d'une plateforme web complète de supervision et de gestion d'un réseau de bornes de recharge pour véhicules électriques, en utilisant le protocole standard international **OCPP 1.6J** (Open Charge Point Protocol). La solution développée couvre l'ensemble du cycle de vie d'une borne connectée : de la communication temps réel via WebSocket jusqu'à la facturation des sessions de recharge, en passant par la gestion des utilisateurs, des alertes, de la maintenance et du firmware.

**Mots-clés :** Bornes de recharge électrique, OCPP, WebSocket, Laravel, React, JWT, RBAC, API REST, Node.js, PostgreSQL, Tunisie.

---

## Table des matières

1. Introduction générale
2. Présentation de l'entreprise
3. Contexte et problématique
4. Analyse et spécification des besoins
5. Architecture technique
6. Conception du système
7. Réalisation et modules développés
8. Tests et validation
9. Conclusion et perspectives

---

## 1. Introduction générale

La transition énergétique mondiale et le développement rapide des véhicules électriques (VE) posent de nouveaux défis en matière d'infrastructure de recharge. En Tunisie, les initiatives de déploiement de bornes de recharge publiques se multiplient, portées notamment par des acteurs comme la STEG et des opérateurs privés. Cependant, la gestion centralisée et intelligente de ces réseaux reste un enjeu technologique majeur.

Ce projet de stage répond à ce besoin en développant une plateforme complète de gestion de bornes de recharge, interopérable grâce au protocole **OCPP 1.6J** (Open Charge Point Protocol), standard international adopté par la quasi-totalité des fabricants de bornes.

L'objectif est de fournir aux opérateurs un outil de supervision en temps réel, de gestion des accès (badges RFID), de tarification, de facturation et de maintenance, accessible via une interface web moderne et sécurisée.

---

## 2. Présentation de l'entreprise

[À compléter avec les informations de l'entreprise d'accueil : nom, secteur d'activité, effectif, localisation, description des activités principales.]

---

## 3. Contexte et problématique

### 3.1 Le marché des véhicules électriques en Tunisie

Le parc de véhicules électriques en Tunisie connaît une croissance soutenue depuis 2022. Plusieurs modèles sont désormais disponibles (Renault Zoe, Peugeot e-208, Volkswagen ID.4...) et les pouvoirs publics encouragent leur adoption via des incitations fiscales. Cette croissance nécessite un réseau de bornes de recharge fiable et bien géré.

### 3.2 Le protocole OCPP

OCPP (Open Charge Point Protocol) est un protocole de communication ouvert entre les bornes de recharge (Charge Points) et les systèmes de gestion centraux (CSMS — Charge Station Management System). La version 1.6J, basée sur WebSocket et JSON, est aujourd'hui la plus déployée mondialement.

Le protocole définit un ensemble de messages standardisés permettant :
- L'enregistrement d'une borne (`BootNotification`)
- La supervision de son état (`StatusNotification`, `Heartbeat`)
- L'autorisation d'accès (`Authorize`)
- La gestion des transactions de recharge (`StartTransaction`, `StopTransaction`, `MeterValues`)
- La mise à jour du firmware (`UpdateFirmware`)

### 3.3 Problématique

Comment concevoir et développer une plateforme web complète permettant de gérer un réseau de bornes de recharge OCPP, depuis la communication temps réel jusqu'à la facturation, avec un système de contrôle d'accès granulaire adapté aux différents profils métier ?

---

## 4. Analyse et spécification des besoins

### 4.1 Besoins fonctionnels

| Module | Description |
|---|---|
| Authentification | Connexion sécurisée par JWT, gestion de session |
| RBAC | 5 rôles avec permissions granulaires par ressource |
| Bornes | CRUD complet, supervision état en temps réel |
| Carte | Visualisation géographique des bornes |
| Sessions | Historique des recharges, énergie consommée |
| Badges RFID | Gestion des badges d'accès, activation/désactivation |
| Alertes | Détection automatique des incidents, notifications |
| Tarification | Grilles tarifaires en TND, assignation par borne |
| Paiements | Facturation automatique à la fin de chaque session |
| Maintenance | Tickets d'intervention, suivi, résolution |
| Firmware | Versions et déploiements par borne |
| Véhicules | Gestion du parc de véhicules par utilisateur |
| Audit | Journal de traçabilité des actions |
| Utilisateurs | Administration des comptes par l'Admin |

### 4.2 Besoins non fonctionnels

- **Sécurité** : authentification JWT, middleware de permissions, token interne pour la communication inter-services
- **Performance** : rafraîchissement automatique des données toutes les 15–30 secondes
- **Extensibilité** : architecture modulaire permettant l'ajout de nouveaux modules
- **Interopérabilité** : conformité au standard OCPP 1.6J
- **Accessibilité** : interface responsive, support français

### 4.3 Acteurs du système

| Acteur | Rôle |
|---|---|
| Admin | Accès total, gestion des utilisateurs et de la plateforme |
| Exploitant | Gestion opérationnelle du réseau (bornes, tarifs, paiements) |
| Technicien | Maintenance, firmware, supervision technique |
| Service Client | Lecture des données, support utilisateurs |
| Client | Consultation de ses sessions et véhicules |

---

## 5. Architecture technique

### 5.1 Vue d'ensemble

La plateforme est construite sur une architecture **3 couches** :

```
Bornes physiques / Simulateur
        │  WebSocket OCPP 1.6J
        ▼
Serveur OCPP — Node.js  (port 9000)
        │  HTTP interne sécurisé (token partagé)
        ▼
API REST — Laravel 12 / PHP 8.2  (port 8000)
        │
        ▼
PostgreSQL 16 (Docker)  +  Redis 7 (Docker)
        ▲
        │  REST + JWT
        ▼
Frontend React 18 + TypeScript  (port 5173)
```

### 5.2 Stack technique

| Composant | Technologie | Justification |
|---|---|---|
| Serveur OCPP | Node.js + ws | Performances WebSocket, asynchrone natif |
| Backend API | Laravel 12 / PHP 8.2 | Robustesse, ORM Eloquent, écosystème riche |
| Authentification | tymon/jwt-auth | Standard JWT pour APIs REST |
| Base de données | PostgreSQL 16 | Fiabilité, support UUID, types avancés |
| Cache/Queue | Redis 7 | Provisionnée pour évolutions futures |
| Frontend | React 18 + TypeScript | Composants réutilisables, typage fort |
| UI | Ant Design 6 | Composants professionnels, cohérence visuelle |
| Graphiques | ECharts + echarts-for-react | Visualisations riches et performantes |
| Cartographie | Leaflet + react-leaflet | Open source, OpenStreetMap, sans clé API |
| État serveur | TanStack React Query | Cache, refetch automatique, optimistic updates |
| HTTP Client | Axios | Intercepteurs JWT, gestion erreurs centralisée |
| Conteneurisation | Docker + docker-compose | Reproducibilité environnement, isolation |

---

## 6. Conception du système

### 6.1 Modèle de données (tables principales)

| Table | Description |
|---|---|
| `users` | Utilisateurs avec `role_id` |
| `roles` | Rôles dynamiques (Admin, Exploitant...) |
| `permissions` | Permissions par slug (`charge_points.view`...) |
| `permission_role` | Table pivot rôle ↔ permission |
| `charge_points` | Bornes avec coordonnées GPS, état OCPP, tarif |
| `charging_sessions` | Sessions de recharge avec énergie consommée |
| `payments` | Paiements calculés par session |
| `tariffs` | Grilles tarifaires (prix/kWh, prix/min, frais) |
| `rfid_badges` | Badges RFID avec statut actif/expiré |
| `alerts` | Alertes auto-générées sur changements d'état |
| `maintenance_tasks` | Tickets d'intervention sur les bornes |
| `firmware_updates` | Versions firmware disponibles |
| `firmware_deployments` | Déploiements par borne |
| `vehicles` | Véhicules électriques des utilisateurs |
| `audit_logs` | Journal de traçabilité |

### 6.2 Système RBAC dynamique

Le système de contrôle d'accès est entièrement **dynamique** — les rôles et permissions sont stockés en base de données, pas codés en dur. Chaque route API est protégée par un middleware `permission:xxx.yyy` qui vérifie que l'utilisateur authentifié possède la permission requise via son rôle.

Côté frontend, le helper `can(slug)` issu du `AuthContext` conditionne l'affichage de chaque bouton, menu et page en fonction des permissions de l'utilisateur connecté.

### 6.3 Communication OCPP → Laravel

La communication entre le serveur OCPP (Node.js) et l'API Laravel est sécurisée par un **token interne partagé** via la variable d'environnement `OCPP_INTERNAL_TOKEN`. Le middleware `VerifyInternalToken` protège toutes les routes `/api/internal/ocpp/*`. Ce mécanisme garantit que seul le serveur OCPP de confiance peut modifier l'état des bornes en base de données.

---

## 7. Réalisation et modules développés

### 7.1 Serveur OCPP Node.js

Le serveur OCPP gère les connexions WebSocket des bornes et implémente 7 messages du protocole OCPP 1.6J :

- **BootNotification** : enregistrement et création automatique de la borne en base si inconnue
- **Heartbeat** : maintien de la connexion, mise à jour `dernier_heartbeat`
- **StatusNotification** : mise à jour de l'état de la borne + génération automatique d'alertes si état critique
- **Authorize** : vérification du badge RFID en base de données (actif, non expiré)
- **StartTransaction** : création d'une session de recharge en base avec `transactionId` unique
- **StopTransaction** : clôture de la session + calcul automatique de l'énergie + génération du paiement
- **MeterValues** : relevés d'énergie intermédiaires (stockage prévu pour temps réel)

Un **simulateur de borne** (`chargePointSimulator.js`) permet de rejouer le cycle complet d'une recharge sans matériel physique, pour les tests et démonstrations.

### 7.2 Backend Laravel — API REST

L'API expose **19+ routes** organisées par module :

```
POST   /api/auth/login
GET    /api/auth/me
GET    /api/charge-points
POST   /api/charge-points
PUT    /api/charge-points/{id}
DELETE /api/charge-points/{id}
GET    /api/sessions
GET    /api/sessions/stats
GET    /api/payments
PATCH  /api/payments/{id}/pay
GET    /api/tariffs
POST   /api/tariffs
PATCH  /api/charge-points/{id}/tariff
GET    /api/alerts
GET    /api/alerts/unread-count
PATCH  /api/alerts/read-all
GET    /api/rfid-badges
PATCH  /api/rfid-badges/{id}/toggle
GET    /api/maintenance
POST   /api/maintenance
GET    /api/firmware-updates
GET    /api/vehicles
GET    /api/audit-logs
GET    /api/users
POST   /api/users
... (routes internes OCPP)
```

### 7.3 Frontend React

L'interface utilisateur comprend **12 pages** accessibles selon les permissions :

1. **Dashboard** — statistiques en temps réel, graphique en donut (état des bornes), graphique en barres (puissance installée), tableau avec filtres
2. **Carte interactive** — marqueurs SVG colorés par état sur OpenStreetMap, auto-zoom, popup détaillé, filtre par statut
3. **Sessions de recharge** — liste paginée avec énergie (kWh), durée, badge RFID, graphiques ECharts
4. **Badges RFID** — CRUD complet, toggle actif/inactif, date d'expiration, assignation utilisateur
5. **Alertes** — liste priorisée, badge rouge en temps réel dans la sidebar, toast notifications, marquage lu/non lu
6. **Tarification** — grilles tarifaires en TND, assignation par borne via modal interactif
7. **Paiements** — historique avec montants calculés, statuts (en attente / payé / annulé), graphiques revenus
8. **Maintenance** — tickets d'intervention avec priorités, statuts, assignation technicien
9. **Firmware** — versions disponibles, historique des déploiements par borne
10. **Véhicules** — parc de véhicules électriques par utilisateur
11. **Journal d'audit** — traçabilité des actions avec filtres et export
12. **Gestion des utilisateurs** — création/modification/suppression avec attribution de rôle

---

## 8. Tests et validation

### 8.1 Tests du pipeline OCPP

Le pipeline complet a été validé en conditions réelles avec le simulateur :

```
node simulator/chargePointSimulator.js
```

**Résultat observé :**
- `BootNotification` → Accepted ✅ — borne créée en base
- `Authorize (BADGE-TEST-002)` → Accepted ✅ — badge vérifié en base
- `StartTransaction` → `transactionId: 4459231` ✅ — session créée
- `MeterValues` → OK ✅
- `StopTransaction` → Accepted ✅ — session clôturée, paiement généré automatiquement

### 8.2 Tests des alertes

Validation via PowerShell :
```powershell
Invoke-RestMethod -Method POST `
  -Uri "http://localhost:8000/api/internal/ocpp/status-notification" `
  -Headers @{ "Authorization" = "Bearer change-me-token-secret" } `
  -Body '{"chargePointId":"TN-AVB-001","status":"Faulted"}'
```

**Résultat :** alerte créée en base, badge rouge affiché dans la sidebar, toast notification déclenché.

### 8.3 Tests frontend

- Connexion avec les 5 rôles différents → vérification que les menus inaccessibles sont masqués
- CRUD bornes, utilisateurs, badges RFID → validé dans le navigateur
- Carte interactive → bornes géolocalisées affichées correctement sur la Tunisie

---

## 9. Conclusion et perspectives

Ce projet de stage m'a permis de concevoir et développer de A à Z une plateforme industrielle complète, en maîtrisant un protocole métier (OCPP), des technologies modernes (React, Laravel, Node.js, PostgreSQL), et des concepts avancés (RBAC dynamique, JWT, WebSocket, architecture microservices).

### 9.1 Bilan

L'ensemble du pipeline de bout en bout a été validé : une borne simulée communique via OCPP avec le serveur Node.js, qui transmet les événements au backend Laravel, qui les persiste en PostgreSQL, et le frontend React les affiche en temps quasi réel.

Les principaux défis techniques surmontés ont été :
- L'implémentation fidèle du protocole OCPP 1.6J (format CALL/CALLRESULT/CALLERROR)
- La sécurisation de la communication inter-services par token partagé
- La conception d'un RBAC entièrement dynamique sans enum fixe
- Le calcul automatique des paiements à partir des données de session et du tarif de la borne

### 9.2 Perspectives d'évolution

- **Laravel Reverb / WebSocket** — remplacer le polling par du vrai temps réel pour les mises à jour d'état
- **Module paiement TPE** — intégration Monétique Tunisie pour le paiement par carte bancaire directement sur la borne
- **Application mobile** — extension React Native pour les clients finaux
- **Support OCPP 2.0.1** — migration vers la version plus récente du protocole
- **Intelligence artificielle** — prédiction des pannes et optimisation de la tarification dynamique
- **Roaming OCPI** — interconnexion avec d'autres réseaux de recharge en Tunisie et en Europe

---

*Rapport rédigé dans le cadre du stage de fin d'études — ESPRIT 2026*
