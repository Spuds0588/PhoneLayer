// PhoneLayer Content Script

console.log('[PhoneLayer Content] Active.');

// Event Delegation for tel: and sms: links
document.documentElement.addEventListener('click', (event) => {
  const telLink = event.target.closest('a[href^="tel:"]');
  const smsLink = event.target.closest('a[href^="sms:"]');
  
  if (telLink) {
    event.preventDefault();
    event.stopPropagation();
    const number = telLink.href.replace(/^tel:/i, '');
    chrome.runtime.sendMessage({ action: 'intercept_tel', data: { to: number } });
  } else if (smsLink) {
    event.preventDefault();
    event.stopPropagation();
    const parsedData = parseSmsUrl(smsLink.href);
    chrome.runtime.sendMessage({ action: 'intercept_sms', data: parsedData });
  }
}, true);

function parseSmsUrl(url) {
  const cleanUrl = url.replace(/^sms:/i, '');
  const [toPart, queryPart] = cleanUrl.split('?');
  
  const result = {
    to: decodeURIComponent(toPart || ''),
    body: ''
  };

  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    result.body = params.get('body') || '';
  }
  return result;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'open_sms_modal') {
    openModal(message.data);
    sendResponse({ status: 'modal_opening' });
  }
});

function openModal(data) {
  if (document.getElementById('phonelayer-modal-root')) return;

  const modalStyle = document.createElement('link');
  modalStyle.id = 'phonelayer-styles';
  modalStyle.rel = 'stylesheet';
  modalStyle.href = chrome.runtime.getURL('modal.css');
  document.head.appendChild(modalStyle);

  const container = document.createElement('div');
  container.id = 'phonelayer-modal-root';
  document.body.appendChild(container);

  container.innerHTML = `
    <div class="phonelayer-modal-overlay">
      <div class="phonelayer-modal-container">
        <div class="phonelayer-header" id="phonelayer-drag-handle">
          <div style="display:flex; align-items:center;">
            <img src="${chrome.runtime.getURL('Icons/icon32.png')}" width="24" height="24" style="margin-right:10px; filter: brightness(0) invert(1);" alt="Logo">
            <h2>PhoneLayer SMS</h2>
          </div>
          <button class="phonelayer-close-btn">&times;</button>
        </div>
        <div class="phonelayer-body">
            <div class="phonelayer-row">
                <div class="phonelayer-label-cell">To</div>
                <div class="phonelayer-input-cell">
                    <input type="text" id="pl-to" value="${data.to || ''}">
                </div>
            </div>
            <div class="phonelayer-row" style="flex:1; border:none; margin-top: 1rem; align-items:flex-start;">
                <div class="phonelayer-input-cell" style="width:100%; height:100%;">
                    <textarea id="pl-body" placeholder="Type your message...">${data.body || ''}</textarea>
                </div>
            </div>
        </div>
        <div class="phonelayer-footer">
            <button class="phonelayer-btn phonelayer-btn-secondary close-action">Discard</button>
            <button class="phonelayer-btn phonelayer-btn-primary" id="pl-send-btn">Send SMS</button>
        </div>
      </div>
    </div>
  `;

  const closeModal = () => container.remove();
  container.querySelector('.phonelayer-close-btn').onclick = closeModal;
  container.querySelector('.close-action').onclick = closeModal;

  container.querySelector('#pl-send-btn').onclick = async () => {
      const recipient = container.querySelector('#pl-to').value.replace(/\D/g, '');
      const body = container.querySelector('#pl-body').value;
      
      if (!recipient || !body) return;

      const { settings } = await chrome.storage.local.get('settings');
      if (!settings || !settings.accountSid || !settings.authToken) {
          alert('Please configure your Twilio settings in the extension options first.');
          return;
      }

      const sendBtn = container.querySelector('#pl-send-btn');
      const originalText = sendBtn.textContent;
      sendBtn.textContent = 'Sending...';
      sendBtn.disabled = true;

      try {
          const url = `https://api.twilio.com/2010-04-01/Accounts/${settings.accountSid}/Messages.json`;
          const auth = btoa(`${settings.accountSid}:${settings.authToken}`);
          
          const formData = new URLSearchParams();
          formData.append('To', recipient);
          formData.append('From', settings.callerId);
          formData.append('Body', body);

          const response = await fetch(url, {
              method: 'POST',
              headers: {
                  'Authorization': `Basic ${auth}`,
                  'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: formData
          });

          const result = await response.json();
          
          if (response.ok) {
              alert('SMS sent successfully!');
              closeModal();
          } else {
              alert(`Twilio Error: ${result.message || 'Unknown error'}`);
              sendBtn.textContent = originalText;
              sendBtn.disabled = false;
          }
      } catch (error) {
          console.error('SMS failed:', error);
          alert('Failed to send SMS. Check your network or settings.');
          sendBtn.textContent = originalText;
          sendBtn.disabled = false;
      }
  };
}
