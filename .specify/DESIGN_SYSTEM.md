# ARK — Design System

> Référence visuelle extraite des maquettes UI (Prototype UI · Avril 2026).  
> Stack : React + Vite + TypeScript + **Tailwind CSS** (tokens custom via `tailwind.config.js`).

---

## 1. Palette de couleurs

| Token Tailwind      | Valeur hex   | Rôle sémantique                                              |
|---------------------|--------------|--------------------------------------------------------------|
| `ark-bg`            | `#0C0B09`    | Fond sombre global — headers, écrans de séance, splash       |
| `ark-surface`       | `#F4EFE6`    | Surface principale claire (fond des pages de contenu)        |
| `ark-card`          | `#FFFFFF`    | Fond de carte / composant imbriqué sur `ark-surface`         |
| `ark-primary`       | `#2A5C14`    | Vert forêt — CTA, boutons primaires, éléments actifs         |
| `ark-primary-hover` | `#1E4510`    | Vert foncé pour états hover/pressed                          |
| `ark-accent`        | `#4B8C2F`    | Vert moyen — barres de progression, indicateurs              |
| `ark-text`          | `#1A1A16`    | Texte principal sur fond clair                               |
| `ark-text-inverse`  | `#F4EFE6`    | Texte sur fond sombre (`ark-bg`)                             |
| `ark-muted`         | `#7A7568`    | Texte secondaire, légendes, placeholders                     |
| `ark-border`        | `#E2DBD0`    | Bordures de cartes et séparateurs                            |
| `ark-error`         | `#DC2626`    | États d'erreur, validation                                   |
| `ark-warning`       | `#D97706`    | Avertissements, consentement RGPD                            |
| `ark-badge-done`    | `#D1F2C3`    | Fond badge "Terminée" (vert clair)                           |
| `ark-badge-active`  | `#2A5C14`    | Fond badge "En cours" (vert primaire)                        |
| `ark-badge-pending` | `#E2DBD0`    | Fond badge "À venir" (gris chaud)                            |

---

## 2. Typographie

### Familles
| Usage             | CSS / Tailwind class               | Poids    | Remarque                          |
|-------------------|------------------------------------|----------|-----------------------------------|
| Display / Titre   | `font-sans` (système)              | 900      | Condensé, quasi-noir, majuscules  |
| Section heading   | `font-sans`                        | 700–800  | Uppercase + letter-spacing        |
| Body              | `font-sans`                        | 400–500  | 14–16px                           |
| Caption / label   | `font-sans`                        | 500      | 11–12px uppercase tracking        |

### Échelle (classes Tailwind)
| Role            | `text-*`    | `font-*`   | Cas d'usage                               |
|-----------------|-------------|------------|-------------------------------------------|
| App name        | `text-6xl`  | `black`    | Logo ARK                                  |
| Page title      | `text-2xl`  | `extrabold`| "PLAN 8 SEMAINES", "ENDURANCE DE FORCE"   |
| Section title   | `text-sm`   | `semibold` | Uppercase tracked labels de section       |
| Body            | `text-sm`   | `normal`   | Contenu courant                           |
| Caption         | `text-xs`   | `medium`   | Métadonnées, durées, labels secondaires   |

### Règles d'usage
- Les titres de **pages** (`h1`) sont en **majuscules + `tracking-wider`**.
- Les titres de **sections** (`h2`) sont en minuscules avec première lettre majuscule, poids `font-semibold`.
- Ne jamais mélanger plus de 2 tailles sur un même écran.

---

## 3. Spacing & Border-radius

### Espacements standard
| Token              | Valeur Tailwind | Usage                              |
|--------------------|-----------------|------------------------------------|
| Page padding       | `px-4 py-6`     | Marge latérale mobile              |
| Section gap        | `space-y-6`     | Entre sections du formulaire       |
| Card padding       | `p-4`           | Intérieur d'une carte              |
| Card gap           | `space-y-3`     | Entre items dans une carte         |
| Inline gap         | `gap-2`         | Entre éléments inline (chips etc.) |

### Border-radius
| Composant           | Tailwind class  |
|---------------------|-----------------|
| Page card / modal   | `rounded-2xl`   |
| Bouton primaire     | `rounded-full`  |
| Chip / badge / pill | `rounded-full`  |
| Input / select      | `rounded-xl`    |
| Image d'exercice    | `rounded-xl`    |

---

## 4. Composants de base

### Bouton primaire
```
bg-ark-primary text-white font-semibold uppercase tracking-wide
py-3 px-6 rounded-full w-full
hover:bg-ark-primary-hover active:scale-[0.98]
disabled:opacity-40 disabled:cursor-not-allowed
transition-all
```

### Bouton secondaire / outline
```
border border-ark-border text-ark-text bg-transparent
font-medium py-2.5 px-5 rounded-full
hover:bg-ark-surface
```

### Input / Select
```
w-full rounded-xl border border-ark-border bg-white
px-4 py-3 text-sm text-ark-text
focus:outline-none focus-visible:ring-2 focus-visible:ring-ark-primary
placeholder:text-ark-muted
[error]: border-ark-error focus-visible:ring-ark-error
```

### Stepper (progress bar du questionnaire)
```
Segments horizontaux : flex gap-1
Segment actif   : h-1 flex-1 rounded-full bg-ark-primary
Segment passé   : h-1 flex-1 rounded-full bg-ark-accent opacity-70
Segment futur   : h-1 flex-1 rounded-full bg-ark-border
```

### Chip / Pill sélectionnable
```
Non-sélectionné : border border-ark-border rounded-full px-3 py-1 text-sm text-ark-muted bg-transparent cursor-pointer
Sélectionné     : border border-ark-primary rounded-full px-3 py-1 text-sm text-white bg-ark-primary cursor-pointer
```

### Card de section (formulaire)
```
bg-ark-card rounded-2xl border border-ark-border p-4 space-y-4
```

### Badge statut
```
Terminée : bg-ark-badge-done text-ark-primary   text-xs font-semibold px-2 py-0.5 rounded-full
En cours : bg-ark-badge-active text-white        text-xs font-semibold px-2 py-0.5 rounded-full
À venir  : bg-ark-badge-pending text-ark-muted  text-xs font-medium   px-2 py-0.5 rounded-full
```

### Progress bar linéaire
```
Conteneur : h-1 rounded-full bg-ark-border w-full overflow-hidden
Remplissage: h-full rounded-full bg-ark-accent transition-all
```

### Stepper numérique (−  N  +)
```
Conteneur : flex items-center gap-0 rounded-xl border border-ark-border overflow-hidden
Bouton −/+ : w-10 h-10 flex items-center justify-center bg-ark-surface
             text-ark-primary font-bold text-lg hover:bg-ark-border active:bg-ark-border
Valeur     : min-w-[2.5rem] text-center font-semibold text-ark-text text-base
```

---

### Radio / Checkbox custom

```
Non-sélectionné : w-4 h-4 rounded-full border-2 border-ark-muted bg-transparent
Sélectionné     : w-4 h-4 rounded-full border-2 border-ark-primary bg-ark-primary
```

> ⚠️ Utiliser `border-ark-muted` (non `border-ark-border`) pour que l'indicateur vide soit visible sur fond `bg-ark-card` blanc.

---

## 5. Règles d'usage globales

1. **Mobile-first, max-width 430px** centré (`max-w-[430px] mx-auto`). La web app ne nécessite pas de layout desktop étendu.
2. **Fond principal** : `bg-ark-surface` (crème) pour les pages de contenu ; `bg-ark-bg` (noir) pour les écrans immersifs (séance, chrono).
3. **Jamais de CSS custom** sauf impossibilité démontrée avec Tailwind (ex: animation keyframe spécifique). Documenter l'exception.
4. **WCAG AA** : ratio de contraste ≥ 4.5:1 pour tout texte. `ark-primary` sur blanc ≥ 4.5:1 ✅.
5. **États d'erreur** : toujours via `border-ark-error` + texte `text-ark-error` + icône (pas uniquement par couleur).
6. **Toujours** inclure `focus-visible:ring-2 focus-visible:ring-ark-primary` sur les éléments interactifs.
7. **Identité escalade** : rugosité via contrastes forts, typographie compacte et bold, couleurs terreuses + vert forêt. Pas de pastels, pas de bleu générique.
8. **`color-scheme: light` obligatoire sur `:root`** — déclaré dans `index.css` et via la balise `<meta name="color-scheme" content="light">`. Sans cela, certains navigateurs (Chrome "auto dark mode", Windows forced colors) inversent ou éclaircissent les couleurs explicites, rendant les boutons `bg-ark-primary text-white` invisibles ("blanc sur blanc").
