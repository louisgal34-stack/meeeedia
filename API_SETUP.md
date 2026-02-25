# Configuration de l'Assistant IA

L'assistant IA utilise l'API OpenAI (ChatGPT) pour répondre aux questions des utilisateurs. Voici comment le configurer.

## Option 1 : Backend Proxy (Recommandé pour la production)

C'est la méthode la plus sécurisée car elle garde votre clé API côté serveur.

### Étape 1 : Créer un endpoint backend

Créez un fichier `api/chat.js` (ou équivalent selon votre stack) :

```javascript
// Exemple avec Node.js/Express
const express = require('express');
const OpenAI = require('openai');
const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY // Stockez votre clé dans les variables d'environnement
});

router.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    
    const messages = [
      {
        role: 'system',
        content: 'Tu es un assistant IA pour MEDIA OFFICINE, une plateforme BtoB qui connecte les laboratoires pharmaceutiques aux pharmacies. Tu aides les utilisateurs à comprendre le mediaplanning, les produits en campagne publicitaire, et les fonctionnalités de la plateforme. Sois professionnel, concis et utile. Réponds toujours en français.'
      },
      ...history,
      {
        role: 'user',
        content: message
      }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500
    });

    res.json({
      message: completion.choices[0].message.content
    });
  } catch (error) {
    console.error('Erreur OpenAI:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de la réponse' });
  }
});

module.exports = router;
```

### Étape 2 : Configurer la variable d'environnement

```bash
export OPENAI_API_KEY='sk-votre-cle-api-ici'
```

### Étape 3 : Mettre à jour le JavaScript

Dans `index.html`, la configuration est déjà prête :
```javascript
endpoint: '/api/chat', // Votre endpoint backend
useDirectAPI: false
```

## Option 2 : Appel direct à OpenAI (Pour test uniquement)

⚠️ **Attention** : Cette méthode expose votre clé API côté client. Ne l'utilisez qu'en développement.

### Étape 1 : Obtenir une clé API OpenAI

1. Allez sur https://platform.openai.com/api-keys
2. Créez un compte ou connectez-vous
3. Générez une nouvelle clé API
4. Copiez la clé (elle commence par `sk-`)

### Étape 2 : Configurer dans le code

Dans `index.html`, modifiez la section `API_CONFIG` :

```javascript
var API_CONFIG = {
  apiKey: 'sk-votre-cle-api-ici', // ⚠️ Ne partagez jamais cette clé publiquement !
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-3.5-turbo',
  useDirectAPI: true // Changez à true
};
```

## Option 3 : Utiliser un service proxy public

Vous pouvez utiliser des services comme :
- https://api.openai-proxy.com
- Ou créer votre propre proxy

## Modèles disponibles

- `gpt-3.5-turbo` : Rapide et économique (recommandé)
- `gpt-4` : Plus intelligent mais plus cher
- `gpt-4-turbo` : Meilleur équilibre

## Coûts

- GPT-3.5-turbo : ~$0.002 par 1000 tokens
- GPT-4 : ~$0.03 par 1000 tokens

## Sécurité

1. **Ne commitez jamais votre clé API** dans Git
2. Utilisez des variables d'environnement
3. Limitez les requêtes par IP/utilisateur
4. Utilisez un backend proxy en production

## Test

Une fois configuré, testez l'assistant en posant des questions comme :
- "Qu'est-ce que MEDIA OFFICINE ?"
- "Comment fonctionne le mediaplanning ?"
- "Quels produits sont en campagne publicitaire ?"
