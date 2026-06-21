# Plan — Transformation KAIROS Premium

Objectif : passer du squelette fonctionnel à une app addictive type Whoop/Noom, en gardant le dark + vert KAIROS et la baseline « Fais simple, fais durable. ».

Stack ajoutée : `framer-motion` (animations), `canvas-confetti` (micro-succès), `react-circular-progressbar` non requis (on fait en SVG natif animé).

---

## Pilier 1 — Dashboard & Dopamine Loop

**Fichiers** : `src/pages/Dashboard.tsx`, `src/components/DailyPlan.tsx`, `src/components/DisciplineContract.tsx`, nouveau `src/components/AnimatedScoreRing.tsx`, nouveau `src/components/DailyActions.tsx`.

- **AnimatedScoreRing** : SVG circulaire, `framer-motion` anime `strokeDashoffset` de 0 → score sur 1.2s `easeOut`. Chiffre central compté via `useMotionValue` + `animate`. Glow vert pulsant quand score ≥ 80.
- **DailyActions** (remplace blocs Fuel/Recover passifs) : liste d'actions cochables (`Hydratation 2L`, `Protéines 30g petit-déj`, `10 min marche post-repas`, `Magnésium soir`, etc.) générées depuis `dailyPlanRules`. Au check :
  - Animation : cercle vert qui « explose » (scale 0 → 1.4 → 1, opacity 0), icône check qui apparaît, ligne barrée en fondu.
  - `canvas-confetti` discret (30 particules, couleurs vert KAIROS uniquement) quand toutes les actions du bloc sont cochées.
  - État persisté dans `daily_checks` (colonne JSONB `completed_actions` à ajouter).
- **DisciplineContract** : si `streak > 0`, icône flamme en SVG avec animation `framer-motion` (scale 1↔1.08, glow `drop-shadow` orange/vert clignotant, particules ascendantes légères). Si streak cassé → flamme grise statique.

## Pilier 2 — Check Quotidien Swipe Cards + logique adaptative

**Fichiers** : `src/pages/DailyCheck.tsx` (refonte), nouveau `src/components/check/SwipeCheckCards.tsx`, `src/data/dailyPlanRules.ts` (étendre).

- 3 étapes condensées au lieu de 6 sliders :
  1. **Énergie & Sommeil** (2 cartes swipe, échelle 1-5 via tap d'emoji ou drag horizontal)
  2. **Corps** (douleurs/tensions, faim) — tap rapide
  3. **Mental** (focus, motivation) — tap rapide
- UX : cartes empilées, swipe gauche/droite avec `framer-motion` `drag="x"`, snap, haptic-like animation. Barre de progression 1/3 → 3/3 en haut.
- **Algorithme adaptatif** (`dailyPlanRules.ts`) :
  - `if (sleep <= 2 || energy <= 2)` → injecte action prioritaire en tête du Daily Plan : *« Ajustement Terrain : +50g glucides complexes à midi, double magnésium ce soir »*, badge `Ajustement` vert pulsant.
  - `if (pain >= 4)` → recommande session mobilité au lieu de force.
  - `if (focus <= 2)` → suggère bloc respiration 4-7-8 + caféine timing.
- Résultat stocké dans `daily_checks`, Dashboard lit le dernier check du jour et recompose le plan.

## Pilier 3 — Assiette Virtuelle / Smart Templates

**Fichiers** : `src/pages/Calories.tsx` (ajout onglet), nouveau `src/components/nutrition/SmartPlates.tsx`, table `meal_templates`.

- Nouvelle table `meal_templates` (id, coach_id, name, slot `matin|midi|soir`, items jsonb [{food, qty}], kcal, protein, carbs, fat, is_premium).
- UI : 3 cartes horizontales (Matin / Midi / Soir). Chaque slot affiche 2-3 « assiettes » pré-configurées (visuel : icône assiette + macros résumés).
- **Validation 1 clic** : bouton « Je valide cette assiette » → crée un `meals` + `meal_items` instantanément, animation ✓ vert + barre macros qui se remplit en `framer-motion`.
- Templates verrouillés (cadenas + flou) si non premium → ouvre Paywall.

## Pilier 4 — Paywall + Nudges Coach

**Fichiers** : nouveau `src/components/Paywall.tsx`, nouveau `src/hooks/usePremium.tsx`, `src/pages/CoachAdmin.tsx` (ajout), table `coach_notes` (étendre avec `audio_url`, `kind`).

### Paywall
- Modal/route `/premium` plein écran, fond dégradé vert sombre + grain, headline « Passe à l'Optimisation Supérieure », prix **14,99€/mois**, liste bénéfices :
  - Ajustement automatique du plan
  - 120 recettes exclusives
  - Sync Coach + nudges vocaux
- CTA pulsant `framer-motion`. Bouton « Plus tard » discret.
- `usePremium()` lit `profiles.is_premium` (à ajouter). Verrous appliqués sur : algo ajustement, recettes au-delà des 10 premières, sync coach.
- **Stripe non branché ici** — bouton CTA déclenche un toast « Paiements arrivent bientôt » + flag dev pour débloquer en test. (Étape paiements réelle = plus tard, via Lovable Payments.)

### Nudge Coach (note vocale 30s)
- Dans `CoachAdmin` : sélection d'un client, enregistreur vocal `MediaRecorder` (limite 30s, compteur visuel circulaire), upload sur bucket Supabase Storage `coach-nudges`, insertion `coach_notes` (`kind='voice'`, `audio_url`, `expires_at = now()+24h`).
- Option message texte rapide (`kind='text'`, max 140 car).
- Sur Dashboard client : carte « Message de ton coach » en haut, avatar coach, player audio compact (play/pause + waveform animé), entrée animée `slide-in-right`. Marqué lu au play.

---

## Schéma DB (migration)

```sql
ALTER TABLE profiles ADD COLUMN is_premium boolean DEFAULT false;
ALTER TABLE daily_checks ADD COLUMN completed_actions jsonb DEFAULT '[]'::jsonb;
ALTER TABLE coach_notes ADD COLUMN kind text DEFAULT 'text', ADD COLUMN audio_url text, ADD COLUMN expires_at timestamptz;

CREATE TABLE meal_templates (...);  -- avec GRANT + RLS (lecture authenticated, écriture coach/admin)
-- bucket storage 'coach-nudges' privé, RLS : coach upload, client owner read.
```

## Animations transverses
- `framer-motion` : `AnimatePresence`, `layout`, `whileTap={{scale:0.96}}` sur tous les CTA.
- Tailwind : `transition-all duration-300 ease-out`, classes `hover-scale`, `animate-fade-in` existantes réutilisées.
- Respect tokens : zéro couleur hardcodée, on étend `index.css` si besoin (gradient premium, glow flamme).

## Hors scope (à confirmer ensuite)
- Intégration paiement réelle (Stripe/Paddle via Lovable Payments)
- Push notifications natives
- Sign in with Apple

---

**Question** : je code les 4 piliers d'un coup (gros patch, ~15 fichiers + migration) ou je livre pilier par pilier pour que tu valides au fur et à mesure ?
