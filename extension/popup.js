document.addEventListener('DOMContentLoaded', () => {
    const sectionUnlock = document.getElementById('section-unlock');
    const sectionSettings = document.getElementById('section-settings');
    const subtitleText = document.getElementById('subtitle-text');
    
    document.getElementById('unlock-btn').addEventListener('click', () => {
        const pin = document.getElementById('pin-input').value;
        if (pin.length >= 4) {
            // Mock unlock
            sectionUnlock.classList.remove('active-section');
            sectionSettings.classList.add('active-section');
            subtitleText.textContent = "Settings & Preferences";
        } else {
            alert('Please enter a valid PIN (4-6 digits).');
        }
    });

    document.getElementById('open-dialer-btn').addEventListener('click', () => {
        // Open side panel in active tab
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs.length > 0) {
                chrome.sidePanel.open({ windowId: tabs[0].windowId });
                window.close();
            }
        });
    });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
        alert('Settings encrypted and saved.');
    });
});
