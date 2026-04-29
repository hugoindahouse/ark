# Feature Specification: Questionnaire d'entrée — Génération de plan d'entraînement

**Feature Branch**: `001-intake-training-plan`
**Created**: 2026-04-27
**Updated**: 2026-04-29
**Status**: Revised
**Input**: User description: "Questionnaire d'entrée utilisateur en 5 étapes (wizard), sans section santé, disciplines restreintes à voie et bloc, équipements mis à jour. À partir des réponses, un agent IA génère un plan d'entraînement personnalisé sur plusieurs semaines."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compléter le wizard et recevoir un plan (Priority: P1)

Un grimpeur authentifié progresse écran par écran à travers 5 étapes : disponibilité, niveau, profil, objectifs, équipements. À chaque étape, un bouton « Continuer » valide les champs de cette étape uniquement avant de passer à la suivante. Après la dernière étape, il soumet et reçoit un plan d'entraînement structuré sur plusieurs semaines.

**Why this priority**: C'est le cœur de la feature. Sans ce parcours complet, aucune valeur n'est délivrée.

**Independent Test**: Peut être testé de bout en bout en remplissant toutes les étapes avec des données réalistes et en vérifiant que le plan généré respecte les paramètres saisis (disponibilité, durée, objectif).

**Acceptance Scenarios**:

1. **Given** un grimpeur sur l'étape 1 (Disponibilité), **When** il clique « Continuer », **Then** il passe à l'étape 2 sans validation bloquante (0 séance est une valeur valide).
2. **Given** un grimpeur sur l'étape 2 (Niveau) avec des sélecteurs de cotation vides, **When** il clique « Continuer », **Then** les champs manquants sont signalés et la progression est bloquée.
3. **Given** toutes les étapes remplies correctement, **When** l'utilisateur clique « Générer mon plan », **Then** un indicateur de chargement s'affiche puis le plan structuré apparaît.
4. **Given** un formulaire soumis avec 2 séances salle et 1 séance maison par semaine sur 8 semaines, **When** le plan est généré, **Then** chaque semaine contient 2 séances en salle et 1 séance à la maison.

---

### User Story 2 - Naviguer librement entre les étapes du wizard (Priority: P1)

Depuis n'importe quelle étape après la première, l'utilisateur peut revenir à l'étape précédente via un bouton « Retour » pour corriger ses réponses, sans perdre ce qu'il a déjà saisi.

**Why this priority**: La navigation retour est indispensable à la fluidité du wizard ; une erreur à l'étape 2 ne doit pas forcer l'utilisateur à tout recommencer.

**Independent Test**: Peut être testé en allant jusqu'à l'étape 3, en cliquant « Retour » deux fois, et en vérifiant que les données de chaque étape sont conservées.

**Acceptance Scenarios**:

1. **Given** l'utilisateur est sur l'étape 3 (Profil), **When** il clique « Retour », **Then** l'étape 2 (Niveau) s'affiche avec ses valeurs précédemment saisies.
2. **Given** l'utilisateur est sur l'étape 1 (Disponibilité), **When** l'interface s'affiche, **Then** aucun bouton « Retour » n'est visible.

---

### User Story 3 - Visualiser et naviguer dans le plan généré (Priority: P2)

Après génération, l'utilisateur consulte son plan semaine par semaine, avec le détail de chaque séance : type d'exercice, focus, durée indicative. L'interface est utilisable sur mobile.

**Why this priority**: Un plan généré mais illisible n'est d'aucune utilité. Cette histoire garantit que la valeur générée est accessible.

**Independent Test**: Peut être testé avec un plan pré-chargé (données statiques) en vérifiant que le découpage par semaine et l'affichage des détails de séance fonctionnent sur mobile.

**Acceptance Scenarios**:

1. **Given** un plan généré, **When** l'utilisateur le consulte, **Then** il voit toutes les semaines listées avec leur thème principal.
2. **Given** la vue d'ensemble, **When** l'utilisateur consulte une semaine, **Then** il voit le détail de chaque séance (objectif, type, durée, contexte salle/maison).
3. **Given** l'affichage sur un smartphone à 320px, **When** l'utilisateur navigue, **Then** tous les éléments sont lisibles sans zoom.

---

### User Story 4 - Modifier ses réponses et régénérer le plan (Priority: P3)

L'utilisateur peut relancer le wizard pré-rempli avec ses réponses précédentes pour régénérer un nouveau plan.

**Why this priority**: Permet d'ajuster le plan si la situation évolue. Valeur complémentaire, non bloquante pour le MVP.

**Independent Test**: Peut être testé en modifiant un paramètre (ex : passer de 2 à 4 séances/semaine) et en vérifiant que le nouveau plan reflète ce changement.

**Acceptance Scenarios**:

1. **Given** un plan déjà généré, **When** l'utilisateur clique « Modifier mes réponses », **Then** le wizard s'ouvre à l'étape 1 pré-rempli avec les réponses précédentes.
2. **Given** le wizard modifié et re-soumis, **When** la génération est terminée, **Then** le nouveau plan remplace l'ancien.

---

### Edge Cases

- Que se passe-t-il si l'IA est indisponible au moment de la génération ?
- Que se passe-t-il si la génération dépasse 60 secondes (timeout) ?
- Que se passe-t-il si l'utilisateur quitte la page pendant la génération ?
- Que se passe-t-il si l'utilisateur soumet plusieurs fois rapidement (double-soumission) ?
- Que se passe-t-il si l'IA échoue à recommander une durée dans l'étape intermédiaire "laisser l'IA décider" ?
- Que se passe-t-il si les cotations à vue et en projet sont inversées (projet < à vue) ?

## Requirements *(mandatory)*

### Functional Requirements

**Structure du wizard**
- **FR-001**: Le questionnaire DOIT être présenté sous forme de wizard 5 étapes, une étape par écran, avec un indicateur de progression visible (stepper)
- **FR-002**: Chaque étape DOIT afficher un bouton « Continuer » qui valide uniquement les champs de cette étape avant de passer à la suivante ; les champs invalides sont signalés clairement
- **FR-003**: Les étapes 2, 3 et 4 DOIVENT afficher un bouton « Retour » permettant de revenir à l'étape précédente sans perte de données
- **FR-004**: Les étapes 1 (Disponibilité) et 5 (Équipements) n'ont aucun champ obligatoire ; le bouton « Continuer » y est toujours actif

**Étape 1 — Disponibilité**
- **FR-005**: Le wizard DOIT collecter la fréquence de grimpe en salle par semaine (valeur entière, 0 à 7)
- **FR-006**: Le wizard DOIT collecter la fréquence d'entraînement à la maison par semaine (valeur entière, 0 à 7)

**Étape 2 — Niveau**
- **FR-007**: Le wizard DOIT collecter le niveau en voie via deux sélecteurs (grade à vue et grade en projet) parmi la liste des cotations françaises (4 à 9c) — champs obligatoires
- **FR-008**: Le wizard DOIT collecter le niveau en bloc via deux sélecteurs (grade à vue et grade en projet) ; l'utilisateur choisit d'abord son système de cotation (V-scale : V0–V17, ou Fontainebleau : 3–9A) — champs obligatoires

**Étape 3 — Profil**
- **FR-009**: Le wizard DOIT collecter l'ancienneté en escalade parmi quatre tranches : moins d'un an, 1–3 ans, 3–5 ans, plus de 5 ans — champ obligatoire
- **FR-010**: Le wizard DOIT permettre de classer les disciplines par ordre de préférence parmi : **voie** et **bloc** uniquement

**Étape 4 — Objectifs**
- **FR-011**: Le wizard DOIT permettre de choisir un objectif principal parmi : progresser en cotation, préparer une sortie extérieure, gagner en endurance, reprendre après blessure, découvrir l'entraînement structuré — champ obligatoire
- **FR-012**: Le wizard DOIT permettre de sélectionner un ou plusieurs axes de travail parmi : résistance, continuité, doigts, force, gainage, mental (au moins un requis)
- **FR-013**: Le wizard DOIT permettre de choisir la durée souhaitée du plan parmi : 4 semaines, 8 semaines, 12 semaines, ou "laisser l'IA décider"
- **FR-013b**: Lorsque l'utilisateur choisit "laisser l'IA décider", le système DOIT afficher la durée recommandée par l'IA avec une justification avant la génération complète ; l'utilisateur DOIT pouvoir confirmer ou remplacer cette durée (4, 8 ou 12 semaines) avant de lancer la génération

**Étape 5 — Équipements**
- **FR-014**: Le wizard DOIT collecter les équipements disponibles à la maison via un choix multiple parmi : hangboard, élastiques, poids, anneaux, pan maison, système, aucun

**Génération du plan**
- **FR-015**: Le système DOIT afficher un indicateur de progression visible pendant toute la durée de la génération
- **FR-016**: Le système DOIT transmettre l'intégralité des réponses à un agent IA et attendre sa réponse avant d'afficher le plan
- **FR-017**: L'agent IA DOIT produire un plan respectant la durée confirmée et la disponibilité déclarée (nombre de séances/semaine = fréquence indiquée)
- **FR-018**: Chaque séance DOIT contenir au minimum : contexte (salle ou maison), type d'exercice, durée indicative, objectif de la séance
- **FR-019**: Le système DOIT sauvegarder le plan généré dans le profil de l'utilisateur authentifié
- **FR-020**: Le système DOIT permettre à l'utilisateur de relancer le wizard depuis ses réponses précédentes (pré-remplissage)
- **FR-021**: Le système DOIT afficher un message d'erreur explicite et proposer de réessayer si la génération échoue ou dépasse 60 secondes
- **FR-022**: Le système DOIT prévenir les soumissions multiples simultanées
- **FR-023**: L'interface DOIT être utilisable sur tout écran de largeur ≥ 320px

### Key Entities

- **QuestionnaireResponse**: ensemble structuré des réponses, lié à un utilisateur et horodaté — contient : fréquence salle, fréquence maison, niveaux voie et bloc (à vue et en projet, système de cotation), ancienneté, disciplines préférées (classement voie/bloc), objectif principal, axes de travail, durée souhaitée, équipements disponibles à la maison
- **TrainingPlan**: plan global associé à un utilisateur et à une QuestionnaireResponse, couvrant N semaines — statut : `actif` dès l'affichage, `archivé` dès la régénération
- **TrainingWeek**: semaine numérotée au sein d'un TrainingPlan, avec un thème ou focus global
- **TrainingSession**: séance individuelle au sein d'une TrainingWeek — contexte (salle ou maison), type d'exercice, durée indicative, objectif principal

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un utilisateur typique complète le wizard en moins de 4 minutes
- **SC-002**: Le plan d'entraînement est affiché dans les 30 secondes suivant la soumission en conditions réseau normales
- **SC-003**: 100% des plans générés respectent la disponibilité déclarée (nombre de séances/semaine)
- **SC-004**: 90% des utilisateurs atteignent l'affichage du plan sans abandon ni aide externe
- **SC-005**: En cas d'indisponibilité de l'IA, un message d'erreur explicite est affiché dans les 10 secondes
- **SC-006**: Si la génération dépasse 60 secondes, le message d'erreur avec l'option de réessayer s'affiche automatiquement

## Clarifications

### Session 2026-04-27 (initiale)

- Q: Quel est le délai maximum avant timeout ? → A: 60 secondes (timeout fixe)
- Q: Comment saisir le niveau ? → A: Sélecteurs déroulants avec listes de cotations prédéfinies
- Q: Transitions de statut du TrainingPlan ? → A: Automatique — `actif` dès l'affichage, `archivé` dès la régénération
- Q: Quand l'IA choisit la durée ? → A: L'IA propose une durée avec justification ; l'utilisateur valide ou modifie avant la génération complète

### Session 2026-04-29 (révision)

- Santé supprimée : les champs blessures, fragilités et le consentement RGPD ont été retirés du scope. La feature est recentrée sur les paramètres d'entraînement purs.
- Disciplines restreintes à voie et bloc : SAE et extérieur sont hors-scope pour simplifier le profil et la personnalisation IA.
- Wizard 5 étapes : le formulaire unique scrollable est remplacé par une navigation écran par écran avec validation par étape pour réduire la charge cognitive.
- Équipements mis à jour : hangboard, élastiques, poids, anneaux, pan maison, système, aucun (liste enrichie vs. l'ancienne).

## Assumptions

- L'utilisateur est authentifié avant d'accéder au wizard ; la gestion de l'authentification est hors-scope
- Un utilisateur n'a qu'un seul plan actif à la fois ; régénérer un plan remplace le plan existant (pas d'historique multi-plans)
- Les grades de voie sont en cotation française (ex : 6a, 7b+) ; les grades de bloc sont au choix : V-scale ou Fontainebleau
- L'agent IA dispose d'un prompt système intégrant les connaissances nécessaires sur la méthodologie d'entraînement escalade
- Le plan généré n'est pas modifiable manuellement ; les ajustements relèveront d'une feature "Chat IA" distincte
- L'affichage du plan est en lecture seule ; le suivi des séances relèvera du Dashboard
- Cette feature ne gère pas le mode offline ; une connexion est requise pour la génération
