document.addEventListener('DOMContentLoaded', () => {
    const btnCallTab = document.getElementById('btn-tab-call');
    const btnSmsTab = document.getElementById('btn-tab-sms');
    const tabCall = document.getElementById('tab-call');
    const tabSms = document.getElementById('tab-sms');
    const recipientInput = document.getElementById('pl-to');

    const dialpadWrapper = document.getElementById('dialpad-wrapper');
    const showDialpadBtn = document.getElementById('show-dialpad-btn');

    // Check for pending numbers from tel: links or context menu
    const checkPending = () => {
        chrome.storage.local.get(['pendingNumber'], (result) => {
            if (result.pendingNumber) {
                recipientInput.value = result.pendingNumber;
                // Hide dialpad for less clutter when a number is already selected
                dialpadWrapper.style.display = 'none';
                showDialpadBtn.style.display = 'block';
                // Clear it so it doesn't persist on next manual open
                chrome.storage.local.remove('pendingNumber');
            }
        });
    };

    // Delay check slightly to ensure storage sync is complete
    setTimeout(checkPending, 100);
    
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.pendingNumber) {
            recipientInput.value = changes.pendingNumber.newValue;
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
            recipientInput.value += btn.textContent;
        });
    });

    // Real Call Functionality (Option B)
    document.getElementById('call-btn').addEventListener('click', async () => {
        const recipient = recipientInput.value.replace(/\D/g, '');
        if (!recipient) return;

        const { settings } = await chrome.storage.local.get('settings');
        if (!settings || !settings.accountSid || !settings.authToken) {
            alert('Please configure your Twilio settings first.');
            return;
        }

        const btn = document.getElementById('call-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Dialing...';
        btn.disabled = true;

        try {
            const url = `https://api.twilio.com/2010-04-01/Accounts/${settings.accountSid}/Calls.json`;
            const auth = btoa(`${settings.accountSid}:${settings.authToken}`);
            
            // Inline TwiML: Dial the recipient as soon as the user answers their personal phone
            const twiml = `<Response><Dial callerId="${settings.callerId}">${recipient}</Dial></Response>`;
            
            const body = new URLSearchParams();
            body.append('To', settings.personalPhone);
            body.append('From', settings.callerId);
            body.append('Twiml', twiml);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: body
            });

            const result = await response.json();
            
            if (response.ok) {
                alert(`Call started! Your phone (${settings.personalPhone}) should ring now.`);
                // We could transition to an "Active Call" UI here if we wanted to support 'Hang Up' from browser
            } else {
                alert(`Twilio Error: ${result.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Call failed:', error);
            alert('Failed to initiate call. Check your network or settings.');
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });

    document.getElementById('send-sms-btn').addEventListener('click', async () => {
        const recipient = recipientInput.value.replace(/\D/g, '');
        if (!recipient) return;
        const msg = document.getElementById('pl-message').value;
        if (!msg) return;

        const { settings } = await chrome.storage.local.get('settings');
        if (!settings || !settings.accountSid || !settings.authToken) {
            alert('Please configure your Twilio settings first.');
            return;
        }

        const btn = document.getElementById('send-sms-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        try {
            const url = `https://api.twilio.com/2010-04-01/Accounts/${settings.accountSid}/Messages.json`;
            const auth = btoa(`${settings.accountSid}:${settings.authToken}`);
            
            const body = new URLSearchParams();
            body.append('To', recipient);
            body.append('From', settings.callerId);
            body.append('Body', msg);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: body
            });

            const result = await response.json();
            
            if (response.ok) {
                alert('SMS sent successfully!');
                document.getElementById('pl-message').value = '';
            } else {
                alert(`Twilio Error: ${result.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('SMS failed:', error);
            alert('Failed to send SMS. Check your network or settings.');
        } finally {
            btn.textContent = originalText;
            btn.disabled = false;
        }
    });

    document.getElementById('clear-sms-btn').addEventListener('click', () => {
        document.getElementById('pl-message').value = '';
    });
});
