// Exemple de backend pour l'assistant IA
// Installation: npm install express openai cors dotenv
// Usage: node backend-example.js

const express = require('express');
const OpenAI = require('openai');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Configuration CORS pour autoriser les requêtes depuis votre site
app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'https://votre-domaine.com'],
  credentials: true
}));

app.use(express.json());

// Initialiser OpenAI avec la clé API depuis les variables d'environnement
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Endpoint pour le chat
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message requis' });
    }

    // Construire les messages pour OpenAI
    const messages = [
      {
        role: 'system',
        content: 'Tu es un assistant IA pour MEDIA OFFICINE, une plateforme BtoB qui connecte les laboratoires pharmaceutiques aux pharmacies. Tu aides les utilisateurs à comprendre le mediaplanning, les produits en campagne publicitaire, et les fonctionnalités de la plateforme. Sois professionnel, concis et utile. Réponds toujours en français.'
      },
      // Ajouter l'historique de conversation (limité aux 5 derniers messages)
      ...(history || []).slice(-5),
      {
        role: 'user',
        content: message
      }
    ];

    // Appeler l'API OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500
    });

    const aiMessage = completion.choices[0].message.content;

    res.json({
      message: aiMessage
    });
  } catch (error) {
    console.error('Erreur OpenAI:', error);
    
    // Gérer les erreurs spécifiques
    if (error.response) {
      res.status(error.response.status).json({ 
        error: 'Erreur API OpenAI: ' + error.response.statusText 
      });
    } else {
      res.status(500).json({ 
        error: 'Erreur lors de la génération de la réponse' 
      });
    }
  }
});

// Endpoint de santé
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend assistant IA opérationnel' });
});

app.listen(port, () => {
  console.log(`🚀 Serveur backend démarré sur http://localhost:${port}`);
  console.log(`📡 Endpoint chat: http://localhost:${port}/api/chat`);
  console.log(`💚 Endpoint santé: http://localhost:${port}/api/health`);
});
