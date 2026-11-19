# Backend du portfolio

API Node.js (Express) utilisée par le site :

| Route | Rôle |
|---|---|
| `GET /` | Vérifie que le serveur répond |
| `POST /api/contact` | Envoie le message du formulaire par Gmail (Nodemailer) |
| `POST /api/chat` | Assistant IA : répond aux questions sur le parcours avec Claude (SDK Anthropic) |

Protections : en-têtes `helmet`, CORS limité à `CORS_ORIGIN`, limite de requêtes par IP,
corps de requête limité à 10 ko, contenu des emails échappé.

## Installation

```bash
cd backend
cp .env.example .env   # puis remplir les valeurs
npm install
npm start              # http://localhost:3001
```

## Variables d'environnement

Voir [`.env.example`](.env.example). Ne jamais committer le vrai `.env`.

| Variable | Obligatoire | Description |
|---|---|---|
| `GMAIL_USER` / `GMAIL_PASS` | pour le contact | Compte Gmail et mot de passe d'application |
| `EMAIL_TO` | pour le contact | Adresse qui reçoit les messages |
| `CORS_ORIGIN` | en production | URL du site (plusieurs séparées par des virgules) |
| `ANTHROPIC_API_KEY` | pour l'IA | Sans elle, `/api/chat` répond 503 et le site utilise ses réponses intégrées |
| `ANTHROPIC_MODEL` | non | Défaut `claude-opus-5-5` ; `claude-haiku-5-5` coûte beaucoup moins cher |
| `PORT` | non | Défaut `3001` |

## API chat

```http
POST /api/chat
Content-Type: application/json

{ "messages": [ { "role": "user", "content": "Quels sont ses projets ?" } ] }
```

Réponse : `{ "success": true, "reply": "..." }`. L'historique est limité aux 12 derniers messages
de 1000 caractères chacun. Les connaissances de l'assistant sont dans [`profile.js`](profile.js).
