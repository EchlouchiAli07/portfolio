# 🚀 Portfolio Ali Echlouchi

Portfolio moderne et intelligent d'Ali Echlouchi, étudiant en Master IS2IA (Ingénierie des Systèmes d'Information et Intelligence Artificielle).

## ✨ Fonctionnalités

- 🎬 **Animations pro** : préchargement, révélation lettre par lettre, phrase révélée mot à mot au défilement, parallaxe, défilement fluide (Lenis)
- 🧠 **Champ neuronal** interactif en fond du hero (canvas, réagit à la souris)
- ↔️ **Projets en défilement horizontal** épinglé (desktop), grille sur mobile
- ⌨️ **Palette de commandes** (`Ctrl/⌘ + K`) à la place d'une navbar : sections, thème, langue, CV, email
- 🤖 **Assistant IA** (Claude) qui répond aux questions sur le parcours, avec réponses intégrées hors ligne
- 🌍 **4 langues** : FR, EN, ES, AR (mise en page RTL)
- 🌗 Thème sombre / clair, curseur et boutons magnétiques, accessibilité (`prefers-reduced-motion`, clavier)
- 📧 Formulaire de contact : backend Gmail, repli automatique sur Formspree

## 🛠️ Technologies Utilisées

- **HTML / CSS / JavaScript** sans framework ni build
- **GSAP 3 + ScrollTrigger** (animations), **Lenis** (défilement fluide)
- **Fonts** : Geist, Geist Mono, Instrument Serif, IBM Plex Sans Arabic
- **Backend** (`backend/`) : Express, Nodemailer, Helmet, rate-limit, SDK Anthropic

## 🤖 Activer l'assistant IA

1. Créer une clé API sur [platform.claude.com](https://platform.claude.com)
2. Dans `backend/.env` (voir `.env.example`) : `ANTHROPIC_API_KEY=...`
3. Optionnel : `ANTHROPIC_MODEL=claude-haiku-5-5` pour un coût bien plus faible (défaut : `claude-opus-5-5`)
4. Le contenu que l'assistant connaît est dans `backend/profile.js` — à mettre à jour avec le site

Sans clé, le widget fonctionne quand même avec des réponses courtes intégrées.

## 📂 Structure du projet

```
portfolio_orig/
├── frontend/                     # Site statique publié par Netlify
│   ├── index.html                # Page unique
│   ├── robots.txt
│   └── assets/
│       ├── css/style.css         # Design system (tokens, thèmes, responsive)
│       ├── js/main.js            # Animations, palette ⌘K, assistant IA, formulaire
│       ├── js/translations.js    # Textes FR / EN / ES / AR
│       ├── img/                  # Portrait (WebP + JPEG), image de partage, logos/
│       └── docs/                 # CV + certifications/ (PDF)
├── backend/                      # API Node.js (contact + assistant IA)
│   ├── server.js                 # Routes /api/contact et /api/chat
│   ├── profile.js                # Ce que l'assistant IA sait du parcours
│   ├── .env.example              # Variables à copier dans .env
│   └── package.json
├── netlify.toml                  # Publication de frontend/ + en-têtes
└── README.md
```

## 💻 Lancer en local

```bash
# Site (http://localhost:8080)
cd frontend
python -m http.server 8080

# API (http://localhost:3001) — dans un second terminal
cd backend
cp .env.example .env   # puis remplir les valeurs
npm install
npm start
```

Le site appelle automatiquement `http://localhost:3001` en local et l'API Render en production
(constante `API_URL` dans `frontend/assets/js/main.js`).

## 🚀 Déploiement

- **Site — Netlify** : connecter le dépôt GitHub ; `netlify.toml` publie le dossier `frontend/`, sans build.
- **API — Render** (ou équivalent) : *Root Directory* = `backend`, *Build* = `npm install`, *Start* = `npm start`,
  puis définir les variables de `.env.example` dans le tableau de bord.

## ✏️ Modifier le contenu

- Textes : `frontend/assets/js/translations.js` (chaque clé existe dans les 4 langues) et `frontend/index.html`.
- Couleurs et typographies : variables en haut de `frontend/assets/css/style.css` (`--accent`, `--bg`, …).
- Nouveau CV ou certificat : déposer le PDF dans `frontend/assets/docs/` et mettre le lien à jour dans `index.html`.
- Assistant IA : mettre `backend/profile.js` à jour en même temps que le site.

## 📄 Licence

Ce projet est sous licence MIT. Vous êtes libre de l'utiliser comme template pour votre propre portfolio.

## 👨‍💻 Auteur

**Ali Echlouchi**
- 📧 Email: chlouchiali3@gmail.com
- 💼 LinkedIn: [echlouchi-ali](https://linkedin.com/in/echlouchi-ali/)
- 🐙 GitHub: [EchlouchiAli07](https://github.com/EchlouchiAli07)

---

Made with ❤️ by Ali Echlouchi
