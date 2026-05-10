// options.js
document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('save-settings');
    const statusMsg = document.getElementById('status-msg');
    const providerCards = document.querySelectorAll('.provider-card');
    const flowOAuth = document.getElementById('flow-oauth');
    const flowApiKey = document.getElementById('flow-apikey');
    const flowNative = document.getElementById('flow-native');
    const commonSettings = document.getElementById('common-settings');

    let selectedProvider = 'twilio';

    const updateFlowUI = (provider) => {
        // Reset displays
        [flowOAuth, flowApiKey, flowNative].forEach(el => el.style.display = 'none');
        commonSettings.style.display = 'block';

        if (provider === 'twilio' || provider === 'ringcentral' || provider === 'zoom') {
            flowOAuth.style.display = 'block';
        } else if (provider === 'msteams' || provider === 'facetime') {
            flowNative.style.display = 'block';
            commonSettings.style.display = 'none'; // No common settings needed for native
        }
    };

    providerCards.forEach(card => {
        card.addEventListener('click', () => {
            providerCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            selectedProvider = card.dataset.value;
            updateFlowUI(selectedProvider);
        });
    });

    // Connect Account Button (OAuth Flow)
    document.getElementById('btn-connect-oauth').addEventListener('click', () => {
        if (selectedProvider === 'twilio') {
            // Placeholder: This would be the ConnectAppSid you generate in Twilio Console
            const connectAppSid = 'CNxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'; 
            const authUrl = `https://www.twilio.com/authorize/${connectAppSid}`;
            window.open(authUrl, '_blank');
        } else {
            alert(`${selectedProvider.toUpperCase()} OAuth integration coming soon!`);
        }
    });

    const callerIdSelect = document.getElementById('caller-id-select');
    const fetchBtn = document.getElementById('btn-fetch-numbers');

    const fetchNumbers = async () => {
        const sid = document.getElementById('account-sid').value.trim();
        const token = document.getElementById('auth-token').value.trim();
        
        fetchBtn.classList.add('is-loading');
        callerIdSelect.innerHTML = '<option>Loading numbers...</option>';

        try {
            // For now, Twilio still uses the SID/Token until the Connect flow callback is fully implemented
            const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json`;
            const headers = { 'Authorization': `Basic ${btoa(`${sid}:${token}`)}` };
            
            const response = await fetch(url, { headers });
            const data = await response.json();

            if (response.ok) {
                callerIdSelect.innerHTML = '';
                const numbers = data.incoming_phone_numbers;
                
                if (!numbers || numbers.length === 0) {
                    callerIdSelect.innerHTML = '<option value="">No numbers found</option>';
                } else {
                    numbers.forEach(num => {
                        const opt = document.createElement('option');
                        opt.value = num.phone_number;
                        opt.textContent = num.phone_number;
                        callerIdSelect.appendChild(opt);
                    });
                }
            } else {
                alert(`Error: ${data.message || 'Failed to fetch numbers'}`);
                callerIdSelect.innerHTML = '<option value="">Fetch failed</option>';
            }
        } catch (error) {
            console.error('Fetch failed:', error);
            alert('Network error.');
            callerIdSelect.innerHTML = '<option value="">Error</option>';
        } finally {
            fetchBtn.classList.remove('is-loading');
        }
    };

    fetchBtn.addEventListener('click', fetchNumbers);

    // Load saved settings
    chrome.storage.local.get(['settings'], (result) => {
        if (result.settings) {
            const s = result.settings;
            selectedProvider = s.provider || 'twilio';
            
            providerCards.forEach(c => {
                if (c.dataset.value === selectedProvider) {
                    c.click();
                }
            });

            document.getElementById('account-sid').value = s.accountSid || '';
            document.getElementById('auth-token').value = s.authToken || '';
            document.getElementById('personal-phone').value = s.personalPhone || '';
            
            if (s.callerId) {
                const opt = document.createElement('option');
                opt.value = s.callerId;
                opt.textContent = s.callerId;
                opt.selected = true;
                callerIdSelect.appendChild(opt);
            }
        }
    });

    saveBtn.addEventListener('click', () => {
        const settings = {
            provider: selectedProvider,
            accountSid: document.getElementById('account-sid').value,
            authToken: document.getElementById('auth-token').value,
            callerId: document.getElementById('caller-id-select').value,
            personalPhone: document.getElementById('personal-phone').value,
        };

        chrome.storage.local.set({ settings }, () => {
            alert('Configuration Saved!');
        });
    });
});
