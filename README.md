# TP 16 : Projet React avec GraphQL et Apollo Client (`gestion-comptes`)

Application web React consommant une API GraphQL via **Apollo Client** et stylisée avec **Tailwind CSS** pour la gestion des comptes bancaires et de leurs transactions financières (dépôts et retraits).

## Fonctionnalités

- **Gestion des comptes bancaires**
  - Création d'un compte (`COURANT` ou `EPARGNE`) avec solde initial (`SAVE_COMPTE`).
  - Affichage de la liste des comptes avec badges de type, date formatée, filtrage par type et suppression (`GET_ALL_COMPTES`, `DELETE_COMPTE`).
  - Tableau de bord des statistiques de soldes : nombre total de comptes, solde cumulé et solde moyen (`GET_TOTAL_SOLDE`).
- **Gestion des transactions**
  - Ajout d'un dépôt (`DEPOT`) ou d'un retrait (`RETRAIT`) sur un compte existant avec validation du solde (`ADD_TRANSACTION`).
  - Historique des transactions avec filtres (Toutes / Dépôts / Retraits), détails du compte associé et mise à jour automatique des soldes (`GET_ALL_TRANSACTIONS`).
  - Statistiques des transactions : nombre total, cumul des dépôts et cumul des retraits (`GET_TRANSACTION_STATS`).
- **Interface responsive et gestion des erreurs**
  - Mise en page à deux colonnes adaptative avec Tailwind CSS (`grid-cols-1 lg:grid-cols-2`).
  - États de chargement, gestion des erreurs réseau/GraphQL avec bouton de réessai et messages de confirmation utilisateur.

## Prérequis

- **Node.js** (version 16 ou supérieure) et **npm**
- Une API GraphQL exposant le schéma des comptes et transactions sur `/graphql` (par exemple le backend Spring Boot GraphQL sur `http://localhost:8082`, ou le serveur GraphQL local inclus pour les tests).

## Structure du projet

```text
gestion-comptes/
├── mock-server/
│   └── server.js              # Serveur GraphQL local optionnel pour tester sans backend Spring Boot
├── public/
│   └── index.html
├── src/
│   ├── apollo/
│   │   └── client.js          # Configuration Apollo Client (/graphql, InMemoryCache, network-only)
│   ├── components/
│   │   ├── CompteList.js      # Liste des comptes, statistiques et suppression
│   │   ├── CreateCompte.js    # Formulaire de création d'un compte
│   │   ├── TransactionForm.js # Formulaire d'ajout d'une transaction (dépôt/retrait)
│   │   └── TransactionList.js # Historique et statistiques des transactions
│   ├── graphql/
│   │   ├── interfaces.js      # Définitions de types JSDoc (Compte, Transaction, Stats, Requests)
│   │   ├── mutations.js       # SAVE_COMPTE, DELETE_COMPTE, ADD_TRANSACTION
│   │   ├── queries.js         # GET_ALL_COMPTES, GET_TOTAL_SOLDE, GET_ALL_TRANSACTIONS, etc.
│   │   └── types.js           # Énumérations TypeCompte et TypeTransaction
│   ├── App.css
│   ├── App.js                 # Intégration ApolloProvider + grille responsive 2 colonnes
│   ├── App.test.js            # Test unitaire de rendu principal
│   └── index.css              # Directives Tailwind CSS (@tailwind base/components/utilities)
├── package.json               # Inclut "proxy": "http://localhost:8082"
└── tailwind.config.js
```

## Dépendances principales

- `react` & `react-dom` — Bibliothèque d'interface utilisateur
- `@apollo/client` (v3) — Client GraphQL et gestion d'état/cache
- `graphql` — Moteur de requêtes et schéma GraphQL
- `tailwindcss` (v3), `postcss`, `autoprefixer` — Framework CSS utilitaire

## Captures

![p1](image/p1.png)