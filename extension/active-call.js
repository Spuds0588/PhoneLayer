document.addEventListener('DOMContentLoaded', () => {
    const muteBtn = document.getElementById('mute-btn');
    let isMuted = false;

    muteBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        if (isMuted) {
            muteBtn.classList.add('muted');
            muteBtn.textContent = 'Unmute';
        } else {
            muteBtn.classList.remove('muted');
            muteBtn.textContent = 'Mute';
        }
    });

    document.getElementById('hangup-btn').addEventListener('click', () => {
        // Switch popup back to default
        chrome.action.setPopup({ popup: "popup.html" });
        alert('Call ended');
        window.close();
    });
});
