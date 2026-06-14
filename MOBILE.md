# KAIROS — Build natif iOS & Android (Capacitor)

Capacitor est intégré au projet. La compilation des binaires (`.ipa` pour iOS, `.aab` pour Android) doit se faire en **local** sur ta machine — Lovable ne peut pas le faire dans le cloud.

## 1. Récupérer le projet en local

1. Clique sur **GitHub → Export to GitHub** dans Lovable.
2. Sur ta machine :
   ```bash
   git clone <ton-repo>
   cd <ton-repo>
   npm install
   ```

## 2. Ajouter les plateformes natives

```bash
npx cap add ios
npx cap add android
```

## 3. Builder le web + synchroniser

À chaque fois que tu fais un changement web (ou un `git pull`) :

```bash
npm run build
npx cap sync
```

## 4. Mode développement — Hot reload

Le fichier `capacitor.config.ts` pointe `server.url` vers le sandbox Lovable. Ça permet à l'app native de charger en direct ton preview Lovable pour itérer rapidement :

```bash
npx cap run ios       # nécessite Xcode (Mac)
npx cap run android   # nécessite Android Studio
```

## 5. Build de PRODUCTION (avant soumission stores)

**IMPORTANT** : pour un build store, retire le bloc `server` du `capacitor.config.ts`, sinon l'app chargera le sandbox au lieu du bundle local.

```ts
// capacitor.config.ts — pour la prod, commente ou supprime :
// server: { url: '...', cleartext: true },
```

Puis :
```bash
npm run build
npx cap sync
npx cap open ios       # archive via Xcode
npx cap open android   # build > Generate Signed Bundle (.aab) dans Android Studio
```

## 6. Soumission aux stores

### Apple App Store
- Compte Apple Developer (99 $/an)
- Dans Xcode : Signing & Capabilities → ton Team
- Product → Archive → Distribute App → App Store Connect
- Crée la fiche app dans [App Store Connect](https://appstoreconnect.apple.com) : screenshots (6.7" + 6.5"), description, mots-clés, URL politique de confidentialité (obligatoire)
- Soumets pour review

### Google Play Store
- Compte Google Play Console (25 $ une fois)
- Android Studio : Build → Generate Signed Bundle / APK → AAB → crée un keystore (garde-le en sécurité !)
- Sur [Play Console](https://play.google.com/console) : crée l'app, fiche, screenshots, classification, politique de confidentialité
- Upload le `.aab` → release interne → puis production

## Assets à préparer

- Icône 1024×1024 PNG (logo KAIROS, fond noir, accent vert)
- Splash 2732×2732 PNG (logo centré, fond noir #0a0a0a)

Place-les dans `resources/icon.png` et `resources/splash.png`, puis :
```bash
npx capacitor-assets generate
```

## Configuration actuelle

- **App ID** : `app.lovable.51bd3c9782354d8882591d9935b5897c`
- **App Name** : `KAIROS`
- **Theme** : dark (#0a0a0a) + accent vert KAIROS
- **Safe areas** : gérées (notch / home bar iPhone)
- **Status bar** : style dark
- **Splash** : fond noir, 1.5s

Plus d'infos : https://lovable.dev/blog/lovable-mobile-apps