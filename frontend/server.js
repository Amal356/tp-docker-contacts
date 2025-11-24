const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de la connexion à la base de données
const dbConfig = {
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'contacts_db',
    port: process.env.DB_PORT || 3306
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connexion à la base de données
let db;

async function connectToDatabase() {
    try {
        db = await mysql.createConnection(dbConfig);
        console.log('Connecté à la base de données MySQL');
        
        // Créer la table si elle n'existe pas
        await db.query(`
            CREATE TABLE IF NOT EXISTS contacts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Table des contacts vérifiée/créée');
    } catch (error) {
        console.error('Erreur de connexion à la base de données:', error);
        // Réessayer après un délai
        setTimeout(connectToDatabase, 5000);
    }
}

// Routes API
// Récupérer tous les contacts
app.get('/contacts', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM contacts ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error('Erreur lors de la récupération des contacts:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Ajouter un nouveau contact
app.post('/contacts', async (req, res) => {
    const { name, email } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Le nom et l\'email sont requis' });
    }
    
    try {
        const [result] = await db.query(
            'INSERT INTO contacts (name, email) VALUES (?, ?)',
            [name, email]
        );
        
        const [newContact] = await db.query('SELECT * FROM contacts WHERE id = ?', [result.insertId]);
        res.status(201).json(newContact[0]);
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Cet email est déjà utilisé' });
        }
        console.error('Erreur lors de l\'ajout du contact:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Supprimer un contact
app.delete('/contacts/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        const [result] = await db.query('DELETE FROM contacts WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Contact non trouvé' });
        }
        
        res.status(200).json({ message: 'Contact supprimé avec succès' });
    } catch (error) {
        console.error('Erreur lors de la suppression du contact:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Route pour servir l'application frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Démarrer le serveur
async function startServer() {
    await connectToDatabase();
    
    app.listen(PORT, () => {
        console.log(`Serveur démarré sur le port ${PORT}`);
    });
}

startServer().catch(console.error);

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
    console.error('Erreur non gérée:', err);
});

// Gestion de la fermeture propre
process.on('SIGTERM', () => {
    console.log('Fermeture du serveur...');
    if (db) {
        db.end();
        console.log('Connexion à la base de données fermée');
    }
    process.exit(0);
});
