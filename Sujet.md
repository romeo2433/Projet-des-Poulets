# Projet poulet

## Résumé
Système de gestion d'élevage de poulets par lots.

### 1) Gestion des lots de poulets
- Un lot de poulets est associé à une race.
- Un lot contient :
  - nombre de poulets,
  - date d'acquisition,
  - provenance,
  - prix d'achat (conditionnel : 0 si le lot provient d'oeufs éclos en interne, sinon prix réel d'achat).

### 2) Gestion des races
- Chaque race possède :
  - prix de la nourriture par gramme,
  - prix unitaire d'un oeuf,
  - prix unitaire par gramme (vente poulet).

### 3) Suivi de l'alimentation et du poids
- Saisie par semaine avec :
  - date,
  - variation de poids,
  - poids de nourriture,
  - poids par jour,
  - poids de nourriture consommée par jour,
  - poids du poulet sur la semaine.

### 4) Événements sur les poulets
- Un poulet peut pondre des oeufs et peut mourir.
- Données à enregistrer :
  - date,
  - lot,
  - nombre d'oeufs obtenus,
  - nombre de poulets morts.

### 5) Événements sur les oeufs
- Les oeufs peuvent éclore ou être perdus.
- Données à enregistrer :
  - date,
  - lot,
  - nombre d'oeufs éclos,
  - nombre d'oeufs perdus.

### 6) Calcul du chiffre d'affaires à une date donnée
Le chiffre d'affaires / bénéfice est calculé à partir de données réparties dans plusieurs modules (pas une table unique dédiée).

Informations utilisées :
- race,
- prix d'achat du lot,
- coût de nourriture consommée à la date,
- nombre de poulets morts,
- poids moyen à la date,
- prix de vente estimé des poulets,
- nombre d'oeufs,
- prix de vente estimé des oeufs,
- bénéfice.

## Fonctionnalités
- Saisir les informations des poulets (ponte, mortalité).
- Saisir les informations des oeufs (éclosion, pertes).
- Créer un nouveau lot à partir des oeufs éclos.
- Afficher un petit récapitulatif pour une date donnée.

## Stack technique
- Backend : Node.js
- Frontend : Angular
- Base de données : SQL Server
nnée

## Tech
* Node
* Angular
* SQLServer