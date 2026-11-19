// ============================================
// BACKEND PORTFOLIO - ALI ECHLOUCHI
// Minimal - Contact par Email uniquement
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
require('dotenv').config();
const AnthropicModule = require('@anthropic-ai/sdk');
const { SYSTEM_PROMPT } = require('./profile');

const Anthropic = AnthropicModule.default || AnthropicModule;
// Le SDK lit ANTHROPIC_API_KEY dans l'environnement.
const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;
const CHAT_MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

const app = express();

// Derrière un proxy (Render, Railway, Netlify functions…), nécessaire pour le rate-limit par IP
app.set('trust proxy', 1);

// ============================================
// SÉCURITÉ
// ============================================

// En-têtes de sécurité HTTP
app.use(helmet());

// CORS : n'autoriser que les origines connues (définies dans .env, séparées par des virgules)
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Autorise les requêtes sans origine (curl, apps mobiles) et les origines whitelistées.
    // Si aucune origine n'est configurée, on reste permissif (utile en développement).
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origine non autorisée par la politique CORS'));
  },
  methods: ['POST', 'GET'],
}));

// Limite la taille du corps des requêtes
app.use(express.json({ limit: '10kb' }));

// Anti-spam : max 5 envois par IP toutes les 15 minutes
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de messages envoyés. Réessayez dans quelques minutes.'
  }
});

// ============================================
// UTILITAIRES
// ============================================

// Échappe le HTML pour éviter toute injection dans l'email
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================
// CONFIGURER NODEMAILER (Gmail)
// ============================================
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS  // Mot de passe d'application Gmail
  }
});

// ============================================
// ROUTES
// ============================================

// Santé du serveur
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: '🚀 Backend Portfolio Ali - En ligne' });
});

// POST /api/contact → Envoie un email
app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    let { name, email, subject, message } = req.body;

    // Validation présence
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont obligatoires.'
      });
    }

    // Normalisation + limites de longueur
    name = String(name).trim().slice(0, 100);
    email = String(email).trim().slice(0, 150);
    subject = String(subject).trim().slice(0, 150);
    message = String(message).trim().slice(0, 5000);

    // Validation email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Adresse email invalide.'
      });
    }

    // Email envoyé à Ali (toutes les valeurs utilisateur sont échappées)
    const mailOptions = {
      from: `"Portfolio Contact" <${process.env.GMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      replyTo: email,
      subject: `📧 Portfolio - ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
          <h2 style="color: #6366f1; border-bottom: 2px solid #6366f1; padding-bottom: 10px;">
            📬 Nouveau message depuis ton Portfolio
          </h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px; font-weight: bold; color: #555; width: 100px;">Nom :</td>
              <td style="padding: 8px; color: #333;">${escapeHtml(name)}</td>
            </tr>
            <tr style="background: #f9f9f9;">
              <td style="padding: 8px; font-weight: bold; color: #555;">Email :</td>
              <td style="padding: 8px;"><a href="mailto:${escapeHtml(email)}" style="color: #6366f1;">${escapeHtml(email)}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold; color: #555;">Sujet :</td>
              <td style="padding: 8px; color: #333;">${escapeHtml(subject)}</td>
            </tr>
          </table>
          <div style="margin-top: 20px; padding: 15px; background: #f5f3ff; border-left: 4px solid #6366f1; border-radius: 4px;">
            <p style="font-weight: bold; color: #555; margin: 0 0 8px 0;">Message :</p>
            <p style="color: #333; margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #999; text-align: center;">
            Message reçu via le formulaire de contact de ton portfolio.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    console.log(`✅ Email envoyé de ${name} (${email})`);

    res.json({
      success: true,
      message: 'Message envoyé avec succès !'
    });

  } catch (error) {
    console.error('❌ Erreur envoi email:', error.message);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi. Veuillez réessayer.'
    });
  }
});

// ============================================
// POST /api/chat → Assistant IA du portfolio (Claude)
// ============================================
const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de questions en peu de temps. Réessayez dans quelques minutes.' }
});

const MAX_TURNS = 12;
const MAX_CHARS = 1000;

// Ne garde qu'un historique propre : rôles user/assistant, texte court, premier message = user.
function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return null;
  const messages = raw
    .slice(-MAX_TURNS)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
    .filter(m => m.content.length > 0);
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') return null;
  return messages;
}

app.post('/api/chat', chatLimiter, async (req, res) => {
  if (!anthropic) {
    return res.status(503).json({ success: false, message: 'Assistant IA non configuré.' });
  }

  const messages = sanitizeHistory(req.body && req.body.messages);
  if (!messages) {
    return res.status(400).json({ success: false, message: 'Conversation invalide.' });
  }

  try {
    const response = await anthropic.beta.messages.create({
      model: CHAT_MODEL,
      max_tokens: 2048,                       // plafond de coût : réponses courtes attendues
      output_config: { effort: 'low' },       // conversation simple : effort bas
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',                   // relance automatique sur un autre modèle en cas de refus
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages
    });

    if (response.stop_reason === 'refusal') {
      return res.json({ success: true, reply: "Je ne peux pas répondre à cette question. N'hésitez pas à écrire directement à Ali : chlouchiali3@gmail.com" });
    }

    const reply = response.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n')
      .trim();

    res.json({ success: true, reply: reply || "Je n'ai pas de réponse pour le moment." });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ success: false, message: 'Assistant très sollicité, réessayez dans un instant.' });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`❌ Erreur API Claude ${error.status}:`, error.message);
    } else {
      console.error('❌ Erreur assistant IA:', error.message);
    }
    res.status(502).json({ success: false, message: "L'assistant est indisponible pour le moment." });
  }
});

// ============================================
// DÉMARRER LE SERVEUR
// ============================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
  console.log(`📧 Email destination : ${process.env.EMAIL_TO}`);
});
