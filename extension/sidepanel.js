document.addEventListener('DOMContentLoaded', () => {
    const btnCallTab = document.getElementById('btn-tab-call');
    const btnSmsTab = document.getElementById('btn-tab-sms');
    const tabCall = document.getElementById('tab-call');
    const tabSms = document.getElementById('tab-sms');
    const recipientInput = document.getElementById('pl-to');

    const dialpadWrapper = document.getElementById('dialpad-wrapper');
    const showDialpadBtn = document.getElementById('show-dialpad-btn');
    const statusOverlay = document.getElementById('status-overlay');
    const statusText = document.getElementById('status-text');

    const showStatus = (text, autoClose = false) => {
        statusText.textContent = text;
        statusOverlay.style.display = 'flex';
        if (autoClose) {
            setTimeout(() => {
                window.close(); // Closes the sidepanel
            }, 2500);
        }
    };

    const cleanNumber = (num) => {
        if (!num) return '';
        return num.replace(/^tel:/i, '').replace(/\D/g, '');
    };

    // Check for pending numbers from tel: links or context menu
    const checkPending = () => {
        chrome.storage.local.get(['pendingNumber'], (result) => {
            if (result.pendingNumber) {
                recipientInput.value = cleanNumber(result.pendingNumber);
                dialpadWrapper.style.display = 'none';
                showDialpadBtn.style.display = 'block';
                chrome.storage.local.remove('pendingNumber');
            }
        });
    };

    setTimeout(checkPending, 50);
    
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.pendingNumber && changes.pendingNumber.newValue) {
            recipientInput.value = cleanNumber(changes.pendingNumber.newValue);
            dialpadWrapper.style.display = 'none';
            showDialpadBtn.style.display = 'block';
        }
    });

    showDialpadBtn.addEventListener('click', () => {
        dialpadWrapper.style.display = 'block';
        showDialpadBtn.style.display = 'none';
    });
    
    // Tab switching
    btnCallTab.addEventListener('click', () => {
        btnCallTab.classList.add('active');
        btnSmsTab.classList.remove('active');
        tabCall.style.display = 'flex';
        tabSms.style.display = 'none';
    });

    btnSmsTab.addEventListener('click', () => {
        btnSmsTab.classList.add('active');
        btnCallTab.classList.remove('active');
        tabSms.style.display = 'flex';
        tabCall.style.display = 'none';
    });

    // Dialpad logic
    document.querySelectorAll('.dial-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            recipientInput.value += btn.textContent.trim();
        });
    });

    // Real Call Functionality (Option B & Native Handoff)
    document.getElementById('call-btn').addEventListener('click', async () => {
        const recipient = cleanNumber(recipientInput.value);
        if (!recipient) return;

        const { settings } = await chrome.storage.local.get('settings');
        if (!settings) {
            alert('Please configure your settings first.');
            return;
        }

        const btn = document.getElementById('call-btn');

        // Handle Native Handoff Providers
        if (settings.provider === 'msteams') {
            window.open(`msteams:/l/call/0/0?users=${recipient}`, '_self');
            showStatus('Opening MS Teams...', true);
            return;
        }

        if (settings.provider === 'facetime') {
            window.open(`facetime://${recipient}`, '_self');
            showStatus('Opening FaceTime...', true);
            return;
        }

        // Handle API Providers (Twilio, RingCentral, etc.)
        if (!settings.authToken) {
            alert('Please configure your API settings first.');
            return;
        }

        btn.disabled = true;
        showStatus('Dialing your phone...');

        try {
            const url = `https://api.twilio.com/2010-04-01/Accounts/${settings.accountSid}/Calls.json`;
            const authHeader = `Basic ${btoa(`${settings.accountSid}:${settings.authToken}`)}`;

            // Formatting the recipient with '+' if needed
            const formattedRecipient = recipient.startsWith('+') ? recipient : `+${recipient}`;
            const formattedPersonal = settings.personalPhone.startsWith('+') ? settings.personalPhone : `+${settings.personalPhone}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    'To': formattedPersonal,
                    'From': settings.callerId,
                    'Twiml': `<Response><Dial callerId="${settings.callerId}">${formattedRecipient}</Dial></Response>`
                })
            });

            const result = await response.json();
            
            if (response.ok) {
                const code = result.validation_code || result.verification_code || result.ValidationCode || result.VerificationCode;
                
                if (code) {
                    showStatus(`Validation Code: ${code}`, false);
                    statusText.classList.add('has-text-warning');
                    const p = statusOverlay.querySelector('p');
                    p.textContent = "Enter this code on your phone when prompted.";
                    p.classList.add('has-text-white', 'is-size-4', 'has-text-weight-bold');
                } else {
                    showStatus(`Success! Ringing your phone...`, true);
                }
            } else {
                statusOverlay.style.display = 'none';
                alert(`Provider Error: ${result.message || 'Unknown error'}`);
                btn.disabled = false;
            }
        } catch (error) {
            console.error('Call failed:', error);
            statusOverlay.style.display = 'none';
            alert('Failed to initiate call.');
            btn.disabled = false;
        }
    });

    document.getElementById('send-sms-btn').addEventListener('click', async () => {
        const recipient = cleanNumber(recipientInput.value);
        if (!recipient) return;
        const msg = document.getElementById('pl-message').value;
        if (!msg) return;

        const { settings } = await chrome.storage.local.get('settings');
        if (!settings || settings.provider === 'msteams' || settings.provider === 'facetime') {
            alert('This provider does not support browser-based SMS.');
            return;
        }

        if (!settings.authToken) {
            alert('Please configure your settings first.');
            return;
        }

        const btn = document.getElementById('send-sms-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        try {
            const url = `https://api.twilio.com/2010-04-01/Accounts/${settings.accountSid}/Messages.json`;
            const authHeader = `Basic ${btoa(`${settings.accountSid}:${settings.authToken}`)}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    'To': recipient.startsWith('+') ? recipient : `+${recipient}`,
                    'From': settings.callerId,
                    'Body': msg
                })
            });

            const result = await response.json();
            
            if (response.ok) {
                alert('SMS sent successfully!');
                document.getElementById('pl-message').value = '';
            } else {
                alert(`Provider Error: ${result.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('SMS failed:', error);
            alert('Failed to send SMS.');
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });

    document.getElementById('clear-sms-btn').addEventListener('click', () => {
        document.getElementById('pl-message').value = '';
    });
});
