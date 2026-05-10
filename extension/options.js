// options.js
document.addEventListener('DOMContentLoaded', () => {
    const saveBtn = document.getElementById('save-btn');
    const statusMsg = document.getElementById('status-msg');

    let selectedProvider = 'twilio';
    const providerButtons = document.querySelectorAll('#provider-buttons .btn-option');

    providerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            providerButtons.forEach(b => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            selectedProvider = btn.dataset.value;
        });
    });

    const callerIdSelect = document.getElementById('caller-id-select');
    const fetchBtn = document.getElementById('btn-fetch-numbers');

    const fetchTwilioNumbers = async () => {
        const sid = document.getElementById('account-sid').value.trim();
        const token = document.getElementById('auth-token').value.trim();
        
        if (!sid || !token) {
            alert('Please enter your Account SID and Auth Token first.');
            return;
        }

        fetchBtn.classList.add('is-loading');
        callerIdSelect.innerHTML = '<option>Loading numbers...</option>';

        try {
            const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/IncomingPhoneNumbers.json`;
            const auth = btoa(`${sid}:${token}`);
            
            const response = await fetch(url, {
                headers: { 'Authorization': `Basic ${auth}` }
            });
            const data = await response.json();

            if (response.ok && data.incoming_phone_numbers) {
                callerIdSelect.innerHTML = '';
                if (data.incoming_phone_numbers.length === 0) {
                    callerIdSelect.innerHTML = '<option value="">No numbers found</option>';
                } else {
                    data.incoming_phone_numbers.forEach(num => {
                        const opt = document.createElement('option');
                        opt.value = num.phone_number;
                        opt.textContent = num.friendly_name || num.phone_number;
                        callerIdSelect.appendChild(opt);
                    });
                }
            } else {
                alert(`Error: ${data.message || 'Failed to fetch numbers'}`);
                callerIdSelect.innerHTML = '<option value="">Fetch failed</option>';
            }
        } catch (error) {
            console.error('Fetch failed:', error);
            alert('Network error while fetching numbers.');
            callerIdSelect.innerHTML = '<option value="">Error</option>';
        } finally {
            fetchBtn.classList.remove('is-loading');
        }
    };

    fetchBtn.addEventListener('click', fetchTwilioNumbers);

    // Load saved settings
    chrome.storage.local.get(['settings'], (result) => {
        if (result.settings) {
            const s = result.settings;
            selectedProvider = s.provider || 'twilio';
            providerButtons.forEach(b => {
                if (b.dataset.value === selectedProvider) {
                    b.click();
                }
            });
            document.getElementById('account-sid').value = s.accountSid || '';
            document.getElementById('auth-token').value = s.authToken || '';
            document.getElementById('personal-phone').value = s.personalPhone || '';
            
            // If we have a saved callerId, add it as a temporary option so it shows up
            if (s.callerId) {
                const opt = document.createElement('option');
                opt.value = s.callerId;
                opt.textContent = s.callerId;
                opt.selected = true;
                callerIdSelect.appendChild(opt);
            }

            document.getElementById('s3-endpoint').value = s.s3Endpoint || '';
            document.getElementById('s3-bucket').value = s.s3Bucket || '';
        }
    });

    saveBtn.addEventListener('click', () => {
        const settings = {
            provider: selectedProvider,
            accountSid: document.getElementById('account-sid').value,
            authToken: document.getElementById('auth-token').value,
            callerId: document.getElementById('caller-id-select').value,
            personalPhone: document.getElementById('personal-phone').value,
            s3Endpoint: document.getElementById('s3-endpoint').value,
            s3Bucket: document.getElementById('s3-bucket').value,
        };

        chrome.storage.local.set({ settings }, () => {
            statusMsg.style.display = 'block';
            setTimeout(() => {
                statusMsg.style.display = 'none';
            }, 3000);
        });
    });
});
