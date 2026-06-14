## Objectif

Transformer KAIROS (app web React/Vite) en application native iOS et Android via Capacitor, prête à être soumise sur l'App Store et Google Play.

---

## Ce que je peux faire dans Lovable

L'environnement Lovable ne peut **pas** compiler de binaires iOS (.ipa) ou Android (.aab) — cela nécessite Xcode (Mac obligatoire) et Android Studio sur ta machine. Je vais donc préparer **tout le code et la configuration** côté projet, puis te donner les commandes exactes à exécuter localement.

---

## Étape 1 — Intégration Capacitor dans le projet

1. Installer les dépendances Capacitor :
   - `@capacitor/core`, `@capacitor/ios`, `@capacitor/android`
   - `@capacitor/cli` (dev)
   - `@capacitor/splash-screen`, `@capacitor/status-bar`, `@capacitor/app` (UX native de base)

2. Créer `capacitor.config.ts` à la racine avec :
   - `appId`: `app.lovable.51bd3c9782354d8882591d9935b5897c`
   - `appName`: `KAIROS`
   - `webDir`: `dist`
   - Bloc `server.url` pointant vers le sandbox Lovable pour le **hot reload pendant le dev**
   - Configuration `SplashScreen` (fond noir cohérent avec le dark theme + accent vert KAIROS)
   - `StatusBar` en style dark

3. Ajuster `index.html` :
   - Meta `viewport-fit=cover` pour gérer le notch iOS (safe-area)
   - Theme color vert KAIROS

4. Ajouter du CSS safe-area (`env(safe-area-inset-*)`) sur la navbar inférieure pour qu'elle ne soit pas masquée par la home bar iPhone.

---

## Étape 2 — Assets natifs

Préparer les assets requis par les stores :
- **Icône app** 1024×1024 (logo KAIROS sur fond noir, accent vert)
- **Splash screen** 2732×2732 (logo centré sur fond noir)
- Placer dans `resources/` pour génération via `@capacitor/assets`

---

## Étape 3 — Auth native (important)

L'auth Lovable Cloud utilise des redirections OAuth. Sur mobile natif il faut :
- Configurer le **deep link scheme** (`app.lovable.51bd3c97...://`) dans iOS (`Info.plist`) et Android (`AndroidManifest.xml`)
- S'assurer que les redirects OAuth (Google, Apple) reviennent dans l'app native via `@capacitor/browser` ou App Links
- Apple exige **Sign In with Apple** si tu proposes Google login → je vais ajouter le bouton Apple sur la version iOS

---

## Étape 4 — Commandes à exécuter en local (après export GitHub)

```bash
git pull
npm install
npx cap add ios
npx cap add android
npm run build
npx cap sync
npx cap open ios       # ouvre Xcode
npx cap open android   # ouvre Android Studio
```

Pour tester sur appareil/émulateur :
```bash
npx cap run ios
npx cap run android
```

---

## Étape 5 — Préparation soumission stores

Je te fournirai une checklist détaillée (pas du code, juste un guide à suivre côté Apple/Google) :

**Apple App Store**
- Compte Apple Developer (99 $/an)
- Bundle ID, signing certificate, provisioning profile dans Xcode
- App Store Connect : créer la fiche, screenshots (6.7" + 6.5"), description, mots-clés, politique de confidentialité (URL requise)
- Archive Xcode → upload → soumission review

**Google Play Store**
- Compte Google Play Console (25 $ une fois)
- Générer un keystore de signature, build `.aab` via Android Studio
- Play Console : fiche, screenshots, classification, politique de confidentialité
- Upload `.aab` → release interne → production

---

## Détails techniques

- Tu garderas **le même backend Lovable Cloud** — pas de duplication base de données entre web et mobile.
- Le `server.url` du `capacitor.config.ts` sera **retiré pour les builds de production** (sinon l'app charge le sandbox au lieu du bundle local). Je documenterai ce switch.
- Le PWA n'est pas nécessaire si tu pars sur du natif — je ne touche pas à un éventuel manifest existant.

---

## Ce que je ne fais PAS

- Je ne compile pas de `.ipa` / `.aab` (impossible dans Lovable)
- Je ne crée pas tes comptes Apple / Google
- Je ne génère pas les screenshots marketing des stores

---

## Question avant de lancer

Veux-tu que j'inclue dès maintenant :
1. Le bouton **Sign In with Apple** (obligatoire iOS si Google login présent)
2. Les **push notifications** natives (`@capacitor/push-notifications` + Firebase pour Android)

Ou on garde un premier build minimal (auth email + Google web view) et on ajoute ça plus tard ?
