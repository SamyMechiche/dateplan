// api/config.js
export default function handler(req, res) {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    // Renvoyer les variables d'environnement (sans les exposer en clair)
    // → Elles seront récupérées depuis les Vercel Environment Variables
    res.status(200).json({
        EMAILJS_USER_ID: process.env.EMAILJS_USER_ID || null,
        EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID || null,
        EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID || null,
    });
}