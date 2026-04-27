# Feature Specification: Questionnaire d'entrée — Génération de plan d'entraînement

**Feature Branch**: `001-intake-training-plan`
**Created**: 2026-04-27
**Status**: Draft
**Input**: User description: "Questionnaire d'entrée utilisateur : l'utilisateur répond à une série de questions sur son niveau en escalade, ses objectifs et sa disponibilité. À partir de ses réponses, un agent IA génère un plan d'entraînement personnalisé sur plusieurs semaines."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Remplir le questionnaire et recevoir un plan (Priority: P1)

Un grimpeur authentifié remplit le questionnaire d'entrée couvrant son profil complet : disponibilité (salle et maison), niveau en voie et en bloc, ancienneté, discipline favorite, objectif principal, axes de travail prioritaires, blessures connues, équipements disponibles à la maison et durée souhaitée du plan. Il soumet le formulaire et reçoit un plan d'entraînement structuré, personnalisé sur plusieurs semaines.

**Why this priority**: C'est le cœur de la feature. Sans ce parcours complet, aucune valeur n'est délivrée à l'utilisateur.

**Independent Test**: Peut être testé de bout en bout en remplissant le questionnaire avec des données réalistes et en vérifiant que le plan généré respecte les paramètres saisis (disponibilité, durée, objectif).

**Acceptance Scenarios**:

1. **Given** un grimpeur authentifié sur la page du questionnaire, **When** il répond à toutes les questions obligatoires et soumet, **Then** un indicateur de chargement s'affiche pendant la génération, puis le plan structuré apparaît à l'écran.
2. **Given** le formulaire soumis avec 2 séances salle et 1 séance maison par semaine sur 8 semaines, **When** le plan est généré, **Then** chaque semaine du plan contient 2 séances en salle et 1 séance à la maison.
3. **Given** un formulaire avec des champs obligatoires non remplis, **When** l'utilisateur tente de soumettre, **Then** les champs manquants sont mis en évidence et la soumission est bloquée avec un message explicatif.

---

### User Story 2 - Visualiser et naviguer dans le plan généré (Priority: P2)

Après génération, l'utilisateur consulte son plan semaine par semaine, avec le détail de chaque séance : type d'exercice, focus, durée indicative. L'interface est utilisable sur mobile.

**Why this priority**: Un plan généré mais illisible ou non navigable n'est d'aucune utilité. Cette histoire garantit que la valeur générée est accessible.

**Independent Test**: Peut être testé avec un plan pré-chargé (données statiques) en vérifiant que la navigation, le découpage par semaine et l'affichage des détails de séance fonctionnent correctement sur mobile et desktop.

**Acceptance Scenarios**:

1. **Given** un plan généré, **When** l'utilisateur le consulte, **Then** il voit une vue d'ensemble avec toutes les semaines listées et leur thème principal.
2. **Given** la vue d'ensemble du plan, **When** l'utilisateur sélectionne une semaine, **Then** il voit le détail de chaque séance de la semaine (objectif, type d'exercices, durée indicative).
3. **Given** l'affichage du plan sur un smartphone, **When** l'utilisateur navigue entre les semaines, **Then** l'interface est lisible et tous les éléments interactifs sont accessibles sans zoom.

---

### User Story 3 - Modifier ses réponses et régénérer le plan (Priority: P3)

L'utilisateur peut revenir sur le questionnaire pré-rempli avec ses réponses précédentes, les modifier, et régénérer un nouveau plan qui remplace l'ancien.

**Why this priority**: Permet d'ajuster le plan si les premières réponses étaient imprécises ou si la situation de l'utilisateur a évolué. Valeur complémentaire, non bloquante pour le MVP.

**Independent Test**: Peut être testé en modifiant un seul paramètre (ex: passer de 2 à 4 séances/semaine) et en vérifiant que le nouveau plan reflète exactement ce changement.

**Acceptance Scenarios**:

1. **Given** un plan déjà généré et sauvegardé, **When** l'utilisateur clique sur "Modifier mes réponses", **Then** le questionnaire s'ouvre pré-rempli avec les réponses précédentes.
2. **Given** le questionnaire modifié et re-soumis, **When** la génération est terminée, **Then** le nouveau plan remplace l'ancien et le plan précédent n'est plus accessible.

---

### Edge Cases

- Que se passe-t-il si l'IA est indisponible au moment de la génération ?
- Que se passe-t-il si l'utilisateur saisit des réponses contradictoires (ex : niveau débutant avec un objectif de compétition nationale) ?
- Que se passe-t-il si la génération dépasse 60 secondes (timeout) ?
- Que se passe-t-il si l'utilisateur quitte la page pendant la génération ?
- Que se passe-t-il si l'utilisateur soumet plusieurs fois rapidement (double-soumission) ?
- Que se passe-t-il si l'IA échoue à recommander une durée dans l'étape intermédiaire "laisser l'IA décider" ?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le système DOIT présenter un questionnaire dont tous les champs listés ci-dessous sont obligatoires, avec validation avant soumission et signalement clair des champs manquants

**Disponibilité**
- **FR-002**: Le questionnaire DOIT collecter la fréquence de grimpe en salle par semaine (valeur entière, 0 à 7)
- **FR-003**: Le questionnaire DOIT collecter la fréquence d'entraînement à la maison par semaine (valeur entière, 0 à 7)

**Niveau**
- **FR-004**: Le questionnaire DOIT collecter le niveau en voie via deux sélecteurs déroulants (grade à vue et grade en projet) proposant la liste ordonnée des cotations françaises (de 4 à 9c)
- **FR-005**: Le questionnaire DOIT collecter le niveau en bloc via deux sélecteurs déroulants (grade à vue et grade en projet) ; l'utilisateur choisit d'abord son système de cotation (V-scale : V0–V17, ou Fontainebleau : 3 à 9A), puis sélectionne son grade dans la liste correspondante

**Profil**
- **FR-006**: Le questionnaire DOIT collecter l'ancienneté en escalade parmi quatre tranches : moins d'un an, 1–3 ans, 3–5 ans, plus de 5 ans
- **FR-007**: Le questionnaire DOIT collecter la discipline favorite sous forme d'un classement par ordre de préférence parmi : voie, bloc, SAE, extérieur

**Objectifs**
- **FR-008**: Le questionnaire DOIT permettre de choisir un objectif principal parmi une liste prédéfinie : passer un grade cible, préparer une sortie extérieure, gagner en endurance, reprendre après blessure, découvrir l'entraînement structuré
- **FR-009**: Le questionnaire DOIT permettre de sélectionner un ou plusieurs axes de travail prioritaires parmi : résistance, continuité, doigts, force, gainage, mental (choix multiple, au moins un requis)
- **FR-010**: Le questionnaire DOIT permettre de choisir la durée souhaitée du plan parmi : 4 semaines, 8 semaines, 12 semaines, ou "laisser l'IA décider"
- **FR-010b**: Lorsque l'utilisateur choisit "laisser l'IA décider", le système DOIT afficher, avant la génération complète du plan, la durée recommandée par l'IA accompagnée d'une courte justification ; l'utilisateur DOIT pouvoir confirmer cette durée ou la remplacer par une valeur fixe (4, 8 ou 12 semaines) avant de lancer la génération

**Santé et contraintes**
- **FR-011**: Le questionnaire DOIT collecter les blessures ou fragilités connues via des cases à cocher (poulie, coude, épaule, genou) complétées par un champ libre pour toute autre indication ; la sélection "aucune" doit être disponible
- **FR-011b**: Le système DOIT afficher un avis de consentement explicite avant la soumission informant l'utilisateur que ses données de santé (blessures/fragilités) seront transmises à un service d'IA externe pour personnaliser le plan ; l'utilisateur DOIT confirmer ce consentement pour pouvoir soumettre le questionnaire

**Équipements**
- **FR-012**: Le questionnaire DOIT collecter les équipements disponibles à la maison via un choix multiple parmi : pan, système, hangboard, anneaux, aucun

**Génération du plan**
- **FR-013**: Le système DOIT afficher un indicateur de progression visible pendant toute la durée de la génération
- **FR-014**: Le système DOIT transmettre l'intégralité des réponses à un agent IA et attendre sa réponse avant d'afficher le plan
- **FR-015**: L'agent IA DOIT produire un plan respectant la durée confirmée par l'utilisateur (fixe ou validée après proposition de l'IA), avec des séances en salle et à la maison en proportion de la disponibilité déclarée
- **FR-016**: Chaque séance du plan DOIT contenir au minimum : le contexte (salle ou maison), le type d'exercice (ex : endurance de force, bloc technique), la durée indicative, et l'objectif principal de la séance
- **FR-017**: Le système DOIT sauvegarder le plan généré dans le profil de l'utilisateur authentifié
- **FR-018**: Le système DOIT permettre à l'utilisateur de relancer la génération depuis ses réponses précédentes, en pré-remplissant le questionnaire
- **FR-019**: Le système DOIT afficher un message d'erreur explicite et proposer une action de reprise (réessayer) si la génération IA échoue ou dépasse 60 secondes
- **FR-020**: Le système DOIT prévenir les soumissions multiples simultanées
- **FR-021**: L'interface DOIT être utilisable sur tout écran de largeur supérieure ou égale à 320px

### Key Entities

- **QuestionnaireResponse**: ensemble structuré des réponses, lié à un utilisateur et horodaté — contient : fréquence salle, fréquence maison, niveaux voie et bloc (à vue et en projet), ancienneté, discipline favorite (classement), objectif principal, axes de travail (liste), durée souhaitée, blessures/fragilités, équipements disponibles
- **TrainingPlan**: plan global associé à un utilisateur et à une QuestionnaireResponse, couvrant N semaines, avec un statut géré automatiquement : `généré` → `actif` dès l'affichage à l'utilisateur ; `actif` → `archivé` dès qu'un nouveau plan est généré
- **TrainingWeek**: semaine numérotée au sein d'un TrainingPlan, avec un thème ou focus global
- **TrainingSession**: séance individuelle au sein d'une TrainingWeek — contient : contexte (salle ou maison), type d'exercice, durée indicative, objectif principal de la séance

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un utilisateur typique complète le questionnaire en moins de 5 minutes
- **SC-002**: Le plan d'entraînement est affiché dans les 30 secondes suivant la soumission dans des conditions réseau normales
- **SC-003**: 100% des plans générés respectent la disponibilité déclarée (nombre de séances/semaine = disponibilité indiquée)
- **SC-004**: 90% des utilisateurs atteignent l'affichage du plan sans abandon ni aide externe (taux de complétion du questionnaire)
- **SC-005**: En cas d'indisponibilité de l'IA, un message d'erreur explicite est affiché dans les 10 secondes
- **SC-006**: Si la génération dépasse 60 secondes, le système affiche automatiquement le message d'erreur avec l'option de réessayer

## Clarifications

### Session 2026-04-27

- Q: Les données de blessures sont-elles envoyées à l'IA ? → A: Oui, envoyées à l'IA avec consentement explicite de l'utilisateur avant soumission (RGPD — données de santé catégorie spéciale)
- Q: Quel est le délai maximum avant timeout de la génération IA ? → A: 60 secondes (timeout fixe)
- Q: Comment l'utilisateur saisit-il son niveau en voie et en bloc ? → A: Sélecteur déroulant avec liste prédéfinie des cotations (voie : 4–9c, bloc : V0–V17 ou Fontainebleau 3–9A)
- Q: Qu'est-ce qui déclenche les transitions de statut du TrainingPlan ? → A: Automatique — `actif` dès l'affichage, `archivé` dès la régénération
- Q: Quand l'IA choisit la durée, que voit l'utilisateur ? → A: L'IA propose une durée avec justification ; l'utilisateur valide ou modifie avant la génération complète

## Assumptions

- L'utilisateur est authentifié avant d'accéder au questionnaire ; la gestion de l'authentification est hors-scope de cette feature
- Un utilisateur n'a qu'un seul plan actif à la fois ; régénérer un plan remplace le plan existant (pas d'historique multi-plans dans cette feature)
- Les grades de voie sont exprimés en cotation française (ex : 6a, 7b+) ; les grades de bloc sont au choix de l'utilisateur : cotation V-scale (ex : V4, V8) ou Fontainebleau (ex : 6A, 7B)
- L'agent IA dispose d'un prompt système intégrant les connaissances nécessaires sur la méthodologie d'entraînement en escalade
- Le plan généré n'est pas modifiable manuellement dans cette feature ; les ajustements au fil du temps relèveront d'une feature "Chat IA" distincte
- L'affichage du plan est en lecture seule dans cette feature ; les interactions avec les séances (suivi, validation) relèveront du "Dashboard" et de l'"Historique"
- Cette feature ne gère pas le mode offline ; une connexion est requise pour la génération du plan
