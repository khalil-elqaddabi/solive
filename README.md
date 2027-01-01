# Solive — Backend NestJS (Suivi de chantiers BTP)

API backend de suivi de chantiers de construction : un **conducteur de travaux**
crée des chantiers, les divise en **lots techniques**, affecte un **chef de
chantier** qui dépose chaque jour un **rapport journalier** et déclare les
**non-conformités** (incidents). Seul le conducteur (ou l'admin) peut clôturer
une non-conformité. L'avancement global d'un chantier est calculé à partir de
l'avancement de ses lots.

Projet fil rouge — Partie 1/3 (backend). Parties suivantes : frontend Next.js,
puis Docker / CI-CD.

## Stack

- **NestJS 12** + **TypeScript strict** (ESM, `nodenext`)
- **MongoDB** + **Mongoose**
- **JWT** + guards `@Roles()` (ADMIN / CONDUCTEUR / CHEF_CHANTIER)
- `class-validator` / `class-transformer` (DTO), pipe personnalisé
  `ParseObjectIdPipe`, intercepteurs logging + transform
  (`{ success: true, data, timestamp }`)
- **Swagger/OpenAPI**, CORS
- **Jest** (tests unitaires) + **Supertest** (tests e2e, MongoDB en mémoire)

## Installation

Prérequis : Node.js 24, Docker (pour MongoDB).

```bash
# 1. MongoDB
docker run -d --name solive-mongo -p 27017:27017 -v solive-data:/data/db mongo:7
# (ensuite : docker start solive-mongo)

# 2. Dépendances + environnement
npm install
cp .env.example .env   # ajuster JWT_SECRET

# 3. Données de démonstration (idempotent)
npm run seed

# 4. Lancer l'API
npm run start:dev      # http://localhost:3000/api
# production : npm run build && npm run start:prod
```

Documentation Swagger : **http://localhost:3000/api/docs**
(bouton *Authorize* : coller le token JWT obtenu au login).

## Comptes de démonstration

Mot de passe commun : `Solive123!`

| Email | Rôle |
|---|---|
| `admin@solive.ma` | ADMIN |
| `conducteur@solive.ma` | CONDUCTEUR |
| `chef@solive.ma` | CHEF_CHANTIER |

Pas d'inscription publique : les comptes sont créés par l'admin (seed).
JWT stateless : la déconnexion se fait côté client (suppression du token).

Le seed crée aussi un chantier démo « Résidence Les Orangers » (EN_COURS),
3 lots (Terrassement 100 %, Gros œuvre 80 %, Électricité 0 % → avancement
global 60 %), un rapport journalier et une non-conformité ouverte.

## Routes

Préfixe global : `/api`. Toutes les routes sauf `/health` et `/auth/login`
exigent `Authorization: Bearer <token>`.

| Méthode | Route | Rôles | Description |
|---|---|---|---|
| GET | `/health` | public | État de l'API |
| POST | `/auth/login` | public | Connexion, retourne le JWT |
| GET | `/auth/me` | tous | Profil du token |
| GET | `/chantiers?page&limit&status` | tous (chef : les siens) | Liste paginée + filtre statut |
| POST | `/chantiers` | CONDUCTEUR, ADMIN | Créer un chantier (conducteur = token) |
| GET | `/chantiers/:id` | tous (chef : affecté) | Détail d'un chantier |
| PATCH | `/chantiers/:id` | CONDUCTEUR, ADMIN | Modifier un chantier |
| POST | `/chantiers/:id/lots` | CONDUCTEUR, ADMIN | Ajouter un lot |
| GET | `/chantiers/:id/lots` | tous (chef : affecté) | Lots + `globalProgress` |
| PATCH | `/lots/:id` | CONDUCTEUR, ADMIN | Modifier un lot (avancement 0–100) |
| POST | `/chantiers/:id/rapports` | tous (chef : affecté) | Rapport journalier |
| GET | `/chantiers/:id/rapports` | tous (chef : affecté) | Rapports du chantier |
| POST | `/chantiers/:id/incidents` | tous (chef : affecté) | Déclarer une non-conformité |
| GET | `/chantiers/:id/incidents` | tous (chef : affecté) | Non-conformités du chantier |
| PATCH | `/incidents/:id/cloturer` | CONDUCTEUR, ADMIN | Clôturer (commentaire obligatoire) |

> Cadrage : le tableau de routes du brief ne contient ni routes lots ni DELETE.
> Les routes lots ont été ajoutées car les lots sont exigés par les règles
> métier ; elles sont documentées dans Swagger. Aucune route DELETE n'est
> exposée (choix de conception).

## Règles métier

- Un chef ne voit que ses chantiers affectés (liste et détail) — sinon `403`.
- Création/modification d'un chantier : conducteur/admin uniquement.
- Avancement global = moyenne arrondie de l'avancement des lots, calculée à
  la lecture, jamais stockée.
- Pas de rapport sur un chantier `TERMINE` — `400`.
- Non-conformité déclarée par le conducteur ou le chef affecté ; clôture
  réservée au conducteur/admin, avec commentaire — chef : `403`.
- L'auteur (rapport, incident) et le conducteur viennent du JWT, jamais du
  body. Id mal formé : `400` (pipe) ; id valide mais absent : `404`.

## Tests

```bash
npm test           # Jest — tests unitaires (auth, lots, rapports, incidents)
npm run lint       # oxlint
npm run build      # compilation TypeScript
```

Tests e2e (Supertest — API complète) : utiliser le MongoDB Docker, avec une
base dédiée `solive-e2e` (la base réelle `solive` n'est jamais touchée) :

```bash
docker start solive-mongo
MONGO_URI=mongodb://localhost:27017/solive-e2e npm run test:e2e
```

Sans `MONGO_URI`, les tests e2e retombent sur un MongoDB en mémoire
(`mongodb-memory-server`), qui peut exiger des bibliothèques système
(ex. `libcrypto.so.3`) absentes sur certaines machines — d'où la voie Docker
ci-dessus, recommandée.

## Variables d'environnement

Voir `.env.example` : `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`,
`CORS_ORIGIN`.
