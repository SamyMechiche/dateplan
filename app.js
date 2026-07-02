// app.js
// ════════════════════════════════════════
// 1. EMAILJS CONFIGURATION
// ════════════════════════════════════════

// Détecter l'environnement
const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// ⚠️ Configuration selon l'environnement
// En dev : on utilise les valeurs en dur
// En prod : on essaie de récupérer depuis les variables Vercel (via l'API ou un fichier)
const EMAILJS_CONFIG = {
    // En développement (localhost)
    userID: isDev ? 'OTjHq_JQWbK-GO8ad' : null,
    serviceID: isDev ? 'service_unqif7p' : null,
    templateID: isDev ? 'template_44wgy04' : null,
};

// ════════════════════════════════════════
// 2. CHARGER LA CONFIG DEPUIS VERCEL (si en prod)
// ════════════════════════════════════════

async function loadConfig() {
    if (isDev) {
        // En dev, on utilise la config locale
        console.log('📝 Mode développement : utilisation des clés locales');
        emailjs.init(EMAILJS_CONFIG.userID);
        return;
    }

    // En production, on récupère la config depuis l'API Vercel
    try {
        console.log('🌐 Mode production : chargement de la configuration...');
        
        // Appel à une API interne (que tu vas créer)
        const response = await fetch('/api/config');
        const config = await response.json();
        
        EMAILJS_CONFIG.userID = config.EMAILJS_USER_ID;
        EMAILJS_CONFIG.serviceID = config.EMAILJS_SERVICE_ID;
        EMAILJS_CONFIG.templateID = config.EMAILJS_TEMPLATE_ID;
        
        console.log('✅ Configuration chargée depuis Vercel');
        emailjs.init(EMAILJS_CONFIG.userID);
    } catch (error) {
        console.error('❌ Erreur lors du chargement de la config :', error);
        // Fallback : essayer les variables d'environnement (si disponibles)
        try {
            EMAILJS_CONFIG.userID = process.env.EMAILJS_USER_ID;
            EMAILJS_CONFIG.serviceID = process.env.EMAILJS_SERVICE_ID;
            EMAILJS_CONFIG.templateID = process.env.EMAILJS_TEMPLATE_ID;
            emailjs.init(EMAILJS_CONFIG.userID);
        } catch (e) {
            console.error('❌ Aucune configuration disponible');
            document.getElementById('status').textContent = '❌ Erreur de configuration';
            document.getElementById('status').style.display = 'block';
        }
    }
}

// ════════════════════════════════════════
// 3. FONCTIONS
// ════════════════════════════════════════

// Ajouter une activité
function addActivity() {
    const input = document.getElementById('newActivity');
    const text = input.value.trim();
    if (!text) return;

    const container = document.querySelector('.activities-section');
    const addDiv = container.querySelector('.add-activity');

    const div = document.createElement('div');
    div.className = 'activity-item';

    const id = 'act_' + Date.now();
    div.innerHTML = `
        <input type="checkbox" id="${id}" />
        <label for="${id}">${text}</label>
    `;

    container.insertBefore(div, addDiv);
    input.value = '';
}

// Press Enter pour ajouter une activité
document.getElementById('newActivity').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addActivity();
});

// Envoyer le plan
function sendPlan() {
    const btn = document.getElementById('sendBtn');
    const status = document.getElementById('status');

    // Vérifier que la config est chargée
    if (!EMAILJS_CONFIG.userID || !EMAILJS_CONFIG.serviceID || !EMAILJS_CONFIG.templateID) {
        status.className = 'error';
        status.textContent = '❌ Configuration non chargée. Recharge la page.';
        status.style.display = 'block';
        return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ Sending...';
    status.style.display = 'none';

    // 1. Récupérer les activités cochées
    const checkboxes = document.querySelectorAll('.activity-item input[type="checkbox"]');
    const selected = [];
    checkboxes.forEach(cb => {
        if (cb.checked) {
            const label = cb.nextElementSibling;
            selected.push(label.textContent.trim());
        }
    });

    // 2. Récupérer la date
    const date = document.getElementById('datePicker').value;
    const formattedDate = date ? new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    }) : 'Not set';

    // 3. Récupérer la note
    const note = document.getElementById('note').value.trim() || 'No note';

    // 4. Construire le message
    const activitiesList = selected.length > 0
        ? selected.map(a => `• ${a}`).join('\n')
        : '⚠️ No activities selected';

    const message = `
📅 DATE PLANNER
─────────────────────────

📆 Date : ${formattedDate}

🎯 Selected activities :
${activitiesList}

📝 Note :
${note}

─────────────────────────
Sent from Date Planner ✨
    `;

    // 5. Paramètres du template
    const templateParams = {
        to_name: 'You',
        from_name: 'Date Planner',
        message: message,
        date: formattedDate,
        activities: selected.join(', ') || 'None',
        note: note,
    };

    // DEBUG
    console.log('📤 Envoi des paramètres :', templateParams);
    console.log('🔑 Config utilisée :', {
        userID: EMAILJS_CONFIG.userID ? '✅' : '❌',
        serviceID: EMAILJS_CONFIG.serviceID ? '✅' : '❌',
        templateID: EMAILJS_CONFIG.templateID ? '✅' : '❌'
    });

    // 6. Envoyer via EmailJS
    emailjs.send(
        EMAILJS_CONFIG.serviceID,
        EMAILJS_CONFIG.templateID,
        templateParams
    )
    .then((response) => {
        console.log('✅ Succès !', response);
        status.className = 'success';
        status.textContent = '✅ Proposal sent successfully! 📨';
        status.style.display = 'block';
        btn.disabled = false;
        btn.textContent = '✉️ Send Proposal';
    })
    .catch((err) => {
        console.error('❌ Erreur :', err);
        console.error('Status :', err.status);
        console.error('Texte :', err.text);
        
        status.className = 'error';
        status.textContent = `❌ Error ${err.status}: ${err.text || err.message}`;
        status.style.display = 'block';
        btn.disabled = false;
        btn.textContent = '✉️ Send Proposal';
    });
}

// ════════════════════════════════════════
// 4. DATE PAR DÉFAUT
// ════════════════════════════════════════
(function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    document.getElementById('datePicker').value = `${year}-${month}-${day}`;
})();

// ════════════════════════════════════════
// 5. INITIALISATION AU CHARGEMENT
// ════════════════════════════════════════
console.log('🚀 Chargement de l\'application...');

// Charger la configuration
loadConfig().then(() => {
    console.log('✅ App prête !');
    console.log('📌 Environnement :', isDev ? 'Développement' : 'Production');
}).catch((err) => {
    console.error('❌ Erreur d\'initialisation :', err);
});