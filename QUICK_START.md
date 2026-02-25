# 🚀 Démarrage Rapide - Assistant IA

## Méthode Rapide (Backend Local)

### 1. Installer les dépendances

```bash
npm install express openai cors dotenv
```

### 2. Configurer la clé API

Créez un fichier `.env` à la racine :

```bash
OPENAI_API_KEY=sk-votre-cle-api-ici
PORT=3000
```

**Obtenir une clé API OpenAI :**
1. Allez sur https://platform.openai.com/api-keys
2. Créez un compte ou connectez-vous
3. Générez une nouvelle clé API
4. Copiez-la dans le fichier `.env`

### 3. Démarrer le backend

```bash
node backend-example.js
```

Le serveur démarre sur `http://localhost:3000`

### 4. Tester

Ouvrez `index.html` dans votre navigateur et cliquez sur le bouton de l'assistant IA en bas à droite.

## Méthode Alternative (Appel Direct - Développement uniquement)

⚠️ **Ne pas utiliser en production !**

Dans `index.html`, modifiez la section `API_CONFIG` :

```javascript
var API_CONFIG = {
  apiKey: 'sk-votre-cle-api-ici',
  endpoint: 'https://api.openai.com/v1/chat/completions',
  model: 'gpt-3.5-turbo',
  useDirectAPI: true // Changez à true
};
```

## Vérification

Une fois configuré, testez avec des questions comme :
- "Qu'est-ce que MEDIA OFFICINE ?"
- "Comment fonctionne le mediaplanning ?"
- "Quels produits sont en campagne publicitaire ?"

L'assistant devrait répondre intelligemment à toutes vos questions !

## Dépannage

**Erreur CORS :**
- Assurez-vous que votre backend autorise les requêtes depuis votre domaine
- Vérifiez la configuration CORS dans `backend-example.js`

**Erreur 401 (Unauthorized) :**
- Vérifiez que votre clé API est correcte
- Assurez-vous qu'elle n'a pas expiré

**Erreur 429 (Too Many Requests) :**
- Vous avez atteint la limite de votre compte OpenAI
- Attendez quelques minutes ou passez à un plan payant

Pour plus de détails, consultez `API_SETUP.md`
