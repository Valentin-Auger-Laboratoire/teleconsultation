// Mode démo : outils communs aux deux salles de consultation (caméra et erreurs PeerJS).

// Caméra et micro ; si l'accès est refusé ou impossible, un flux de remplacement (image fixe)
// permet quand même d'établir l'appel et de voir l'autre participant.
async function obtenirFluxLocal(zoneMessage) {
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('getUserMedia unavailable');
        return { flux: await navigator.mediaDevices.getUserMedia({ video: true, audio: true }), reel: true };
    } catch (e) {
        console.warn('Camera unavailable:', e);
        const raison = e && e.name === 'NotAllowedError'
            ? "Camera and microphone access denied."
            : "No usable camera or microphone (missing, already in use or insecure page).";
        afficherMessageVisio(zoneMessage, raison + " The call continues without your video: you will see the other participant if they have a camera.", 'warning');
        return { flux: fluxDeRemplacement(), reel: false };
    }
}

function fluxDeRemplacement() {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    const dessiner = () => {
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#bbb';
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Camera unavailable', canvas.width / 2, canvas.height / 2);
    };
    dessiner();
    // Redessin régulier : certains navigateurs n'émettent pas d'image tant que le canvas ne change pas
    setInterval(dessiner, 1000);
    return canvas.captureStream ? canvas.captureStream(1) : null;
}

function messageErreurPeer(err) {
    switch (err && err.type) {
        case 'peer-unavailable': return "The other participant is not in the room yet. Try again once they have opened the consultation.";
        case 'unavailable-id': return "This consultation is already open in another tab (or was just left). Retrying in a few seconds...";
        case 'browser-incompatible': return "This browser does not support video calls (WebRTC).";
        case 'network':
        case 'server-error':
        case 'socket-error':
        case 'socket-closed': return "PeerJS video server unreachable: check your connection. Chat and invoice still work.";
        default: return "Video error: " + ((err && err.message) || 'inconnue') + '.';
    }
}

function afficherMessageVisio(zone, texte, niveau) {
    if (!zone) return;
    zone.textContent = texte;
    zone.style.display = 'block';
    zone.className = 'visio-message visio-' + (niveau || 'info');
}
