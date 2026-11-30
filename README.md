# Repas servis à la cantine

Une école suit chaque mois le nombre de repas servis par classe : petits-déjeuners, déjeuners et goûters.
Application **Next.js 16** (front) et **ASP.NET Core / .NET 10** (API) sur **MySQL 8.4**, construite à partir du
template [next-dotnet-template](https://github.com/Fotsykely/next-dotnet-template).

Prix unitaires (en Ariary) : petit-déjeuner 800, déjeuner 2 500, goûter 500. Classes : 6e A, 6e B, 5e A, 5e B, 4e, 3e.

## Lancer le projet

Prérequis : .NET SDK 10 (voir `global.json`), Node.js 20.9 ou plus, Docker. Trois terminaux.

**1. Base de données** (à la racine) :

```bash
cp .env.example .env        # ajustez les mots de passe et le port si besoin
docker compose up -d        # MySQL sur le port 3308
```

**2. API** :

```bash
cd backend/Api
dotnet user-secrets set "ConnectionStrings:Default" "Server=localhost;Port=3308;Database=canteen;User=app;Password=change-me"
dotnet run                  # http://localhost:5080
```

Au démarrage, l'API applique les migrations. Elles créent les tables et insèrent les six classes. La chaîne de connexion
n'est jamais dans le code : elle vient des *user secrets* en développement, ou de `ConnectionStrings__Default` ailleurs.
Le port et le mot de passe doivent correspondre à votre `.env`.

**3. Front** :

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

Documentation interactive de l'API (en développement) : <http://localhost:5080/scalar>.

## Utilisation

| Page | Rôle |
|---|---|
| **Classes** (`/`) | Choix du mois et de l'année, puis de la classe à saisir. |
| **Saisie** (`/entries/new`) | Les trois nombres de repas (entiers positifs ou nuls). Si la classe a déjà une saisie pour ce mois et cette année, l'application demande confirmation puis la **remplace**. |
| **Saisies** (`/entries`) | Liste des saisies, avec modification des quatre nombres et suppression (avec confirmation). |
| **Résultat** (`/results`) | Filtre par année seulement. Par classe : les trois totaux et le montant en Ariary, avec une ligne de totaux en bas du tableau. |

## API

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/classes` | les six classes |
| GET | `/api/meal-entries` | liste des saisies, les plus récentes d'abord |
| GET | `/api/meal-entries/{id}` | détail (404 si inconnu) |
| POST | `/api/meal-entries` | création. **409** si la classe, le mois et l'année existent déjà ; avec `?replace=true`, les trois nombres sont remplacés. 400 si la classe est inconnue ou si une valeur est invalide |
| PUT | `/api/meal-entries/{id}` | modification des quatre nombres (la classe, le mois et l'année ne changent pas) |
| POST | `/api/meal-entries/{id}/duplicate` | copie une saisie vers un autre mois (`{ "month": 6, "year": 2026 }`) : 201, 400, 404, ou 409 si la période est déjà saisie |
| PATCH | `/api/meal-entries/{id}/period` | déplace une saisie vers un autre mois (`{ "month": 6, "year": 2026 }`) : 200, 400, 404, ou 409 si une autre saisie de la classe occupe la période |
| DELETE | `/api/meal-entries/{id}` | suppression (204, ou 404) |
| GET | `/api/meal-entries/summary?year=2026` | résultat de l'année : une ligne par classe (les six, même à zéro), le montant total, et la ligne de totaux |
| GET | `/health` | santé de l'API et de la base |

Règles de validation : mois de 1 à 12, année de 2000 à 2050, nombres de repas entiers positifs ou nuls. Un index unique
`(ClassId, Month, Year)` garantit une seule saisie par classe et par période. Les montants sont calculés par l'API avec
les prix unitaires de `MealEntry` (`BreakfastPrice`, `LunchPrice`, `SnackPrice`, `EveningSnackPrice`).

## Tests

```bash
cd frontend && npm run lint && npm test    # ESLint, puis Vitest (client d'API, formats, période, nombres)
cd frontend && npm run build               # API_BASE_URL doit être définie (voir .env.local) et l'API lancée
```

## Architecture

```
Navigateur ──► Next.js (:3000) ──► API ASP.NET Core (:5080) ──► MySQL (:3308)
```

Seul le serveur Next.js parle à l'API : pas de CORS, et `API_BASE_URL` n'arrive jamais dans le navigateur.

```
backend/Api/
  Entities/             Class, MealEntry (colonnes BreakfastCount, LunchCount, SnackCount, EveningSnackCount)
  Dtos/                 requêtes (POST, PUT) et réponses
  Controllers/          MealEntriesController, ClassesController
  Data/AppDbContext.cs  tables, index unique, six classes (HasData)
  Migrations/           schéma MySQL
frontend/
  lib/api-client/       client HTTP (server-only) : un fichier par ressource, types des DTOs
  lib/                  formats (Ariary, mois), lecture du mois et de l'année, helpers de formulaires
  components/           formulaire de saisie, filtre mois et année, boutons, champs
  app/                  pages (classes, saisies, résultat) et Server Actions
```

Le client d'API traduit les statuts HTTP en erreurs typées : 404 → `ApiNotFoundError`, 409 → `ApiConflictError`
(le formulaire demande alors confirmation), 400 → `ApiValidationError` (messages sous les champs).

## Choix techniques

- **MySQL avec `MySql.EntityFrameworkCore`** : Pomelo n'a pas de version pour EF Core 10.
- **Une colonne par type de repas** : l'énoncé fixe trois types, et une saisie reste une seule ligne. Ajouter un type
  demande une propriété, une migration et un champ de formulaire.
- **Le formulaire de saisie est clé sur `bfcacheId`** : avec Cache Components, Next.js garde les pages visitées pour
  conserver leur état. Un ancien message de conflit ne doit pas réapparaître quand on revient saisir une classe.
- **Toute lecture de l'API est sous `<Suspense>`**, y compris le menu (`usePathname`), sinon `next build` échoue.
- Conventions : identifiants et commentaires en anglais, textes affichés en français, commits en
  [Conventional Commits](https://www.conventionalcommits.org/).
