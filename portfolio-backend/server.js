// ============================================
// BACKEND PORTFOLIO - ALI ECHLOUCHI
// Minimal - Contact par Email uniquement
// ============================================

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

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
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont obligatoires.'
      });
    }

    // Validation email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Adresse email invalide.'
      });
    }

    // Email envoyé à Ali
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
              <td style="padding: 8px; color: #333;">${name}</td>
            </tr>
            <tr style="background: #f9f9f9;">
              <td style="padding: 8px; font-weight: bold; color: #555;">Email :</td>
              <td style="padding: 8px;"><a href="mailto:${email}" style="color: #6366f1;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px; font-weight: bold; color: #555;">Sujet :</td>
              <td style="padding: 8px; color: #333;">${subject}</td>
            </tr>
          </table>
          <div style="margin-top: 20px; padding: 15px; background: #f5f3ff; border-left: 4px solid #6366f1; border-radius: 4px;">
            <p style="font-weight: bold; color: #555; margin: 0 0 8px 0;">Message :</p>
            <p style="color: #333; margin: 0; white-space: pre-wrap;">${message}</p>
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
// DÉMARRER LE SERVEUR
// ============================================
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
  console.log(`📧 Email destination : ${process.env.EMAIL_TO}`);
});