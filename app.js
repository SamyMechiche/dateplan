// app.js
// ════════════════════════════════════════
// 1. EMAILJS CONFIGURATION (avec variables d'environnement)
// ════════════════════════════════════════

// Détecter si on est en développement ou production
const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// Configuration selon l'environnement
const EMAILJS_CONFIG = {
    userID: isDev 
        ? 'OTjHq_JQWbK-GO8ad'  // Tes clés en local (à garder pour le dev)
        : process.env.EMAILJS_USER_ID,    // Clés de Vercel en prod
    serviceID: isDev
        ? 'service_unqif7p'
        : process.env.EMAILJS_SERVICE_ID,
    templateID: isDev
        ? 'template_44wgy04'
        : process.env.EMAILJS_TEMPLATE_ID,
};

// Initialize EmailJS
emailjs.init(EMAILJS_CONFIG.userID);

// ════════════════════════════════════════
// 2. FONCTIONS (le reste ne change pas)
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

    // DEBUG: Afficher la config dans la console
    console.log('📤 Envoi avec config :', {
        userID: EMAILJS_CONFIG.userID ? 'Définie ✅' : 'Manquante ❌',
        serviceID: EMAILJS_CONFIG.serviceID ? 'Définie ✅' : 'Manquante ❌',
        templateID: EMAILJS_CONFIG.templateID ? 'Définie ✅' : 'Manquante ❌',
        isDev: isDev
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
// 3. DATE PAR DÉFAUT
// ════════════════════════════════════════
(function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    document.getElementById('datePicker').value = `${year}-${month}-${day}`;
})();

console.log('🚀 App chargée ! Environnement :', isDev ? 'Développement (local)' : 'Production (Vercel)');