# Ark Constitution

## Vision
Ark est une web app compagnon pour l'entraînement en escalade.
Elle permet à un grimpeur de gérer son entraînement, tracker sa progression 
et organiser ses séances — avec un assistant IA comme fil conducteur.

## Core Principles

### I. Component-First
Chaque feature est un composant autonome, indépendamment testable et documenté.
Aucune feature ne crée de dépendance implicite avec une autre.
Les composants partagés vivent dans /shared et ont une interface claire.

### II. AI-Augmented, Human-Controlled
L'IA (Claude API) génère et adapte les plans d'entraînement, mais l'utilisateur
garde le contrôle final sur toutes les décisions. Les suggestions IA sont 
toujours explicables et modifiables.

### III. Test-First (NON-NÉGOCIABLE)
TDD obligatoire : tests écrits → approuvés → échouent → puis implémentation.
Cycle Red-Green-Refactor strictement appliqué.
Aucune feature ne peut être mergée sans couverture de tests.

### IV. Mobile-Friendly Web
L'app est une web app React (Vite) responsive, optimisée pour une utilisation
sur mobile en salle d'escalade. PWA envisagée en phase 2.

### V. Simplicité et YAGNI
Partir du cas le plus simple. Ne pas sur-ingéniérer.
Chaque ajout de complexité doit être justifié par un besoin utilisateur réel.

## Stack Technique

- **Frontend** : React + Vite + TypeScript + Tailwind CSS
- **Backend / BDD** : Supabase (auth, base de données PostgreSQL, storage)
- **IA** : Claude API (Anthropic) via edge functions Supabase
- **Tests** : Vitest + React Testing Library
- **Déploiement** : Vercel

## Fonctionnalités Cibles (vision globale)

1. Questionnaire d'entrée → génération plan d'entraînement via IA
2. Chat IA pour faire évoluer le plan
3. Fiches exercices (débutant / intermédiaire / avancé) avec vidéos
4. Constructeur de séances depuis les fiches
5. Chronomètre avec gestion des cycles, lançable depuis les fiches
6. Dashboard interactif + planning des séances
7. Historique et progression
8. Réservation de sessions avec coach en ligne
9. Topo interactif (voies en extérieur)
10. Intégration API Kilter Board
11. Volet communauté et événements

## Contraintes

- Aucune donnée utilisateur partagée sans consentement explicite
- L'app doit fonctionner en offline partiel (séances en cours, chronomètre)
- Les appels IA doivent avoir un fallback si l'API est indisponible
- Accessibilité : WCAG AA minimum

## Workflow de Développement

- Une spec par feature, validée avant tout développement
- Chaque PR respecte la constitution et les tests passent
- Les specs évoluent avec le code — jamais figées

## Governance

La constitution prime sur toutes les autres pratiques.
Tout amendement requiert une justification documentée et une mise à jour de version.
Utiliser CLAUDE.md pour les directives de développement en cours.

**Version**: 1.0.0 | **Ratified**: 2026-04-27 | **Last Amended**: 2026-04-27