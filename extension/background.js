// PhoneLayer Background Script

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "call-phonelayer",
        title: "Call via PhoneLayer",
        contexts: ["selection"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "call-phonelayer" && info.selectionText) {
        const number = info.selectionText.replace(/\D/g, '');
        chrome.storage.local.set({ pendingNumber: number }, () => {
            chrome.sidePanel.open({ windowId: tab.windowId });
        });
    }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'oauth_callback') {
        chrome.storage.local.get('settings', (result) => {
            const settings = result.settings || {};
            // Merge the new OAuth data (e.g. AccountSid) into settings
            Object.assign(settings, message.data);
            chrome.storage.local.set({ settings }, () => {
                console.log('OAuth settings updated:', settings);
                sendResponse({ success: true });
            });
        });
        return true; // Keep channel open for async
    }

    if (message.action === 'intercept_tel') {
        chrome.storage.local.set({ pendingNumber: message.data.to }, () => {
            chrome.sidePanel.open({ windowId: sender.tab.windowId });
        });
    } else if (message.action === 'intercept_sms') {
        chrome.tabs.sendMessage(sender.tab.id, { action: 'open_sms_modal', data: message.data });
    } else if (message.action === 'call_started') {
        // Dynamically change popup to active-call
        chrome.action.setPopup({ popup: "active-call.html" });
    } else if (message.action === 'call_ended') {
        chrome.action.setPopup({ popup: "popup.html" });
    }
});

// Setup offscreen document for WebRTC
async function setupOffscreenDocument(path) {
    const existingContexts = await chrome.runtime.getContexts({});
    const offscreenDocument = existingContexts.find(
        (c) => c.contextType === 'OFFSCREEN_DOCUMENT'
    );

    if (!offscreenDocument) {
        await chrome.offscreen.createDocument({
            url: path,
            reasons: ['WEB_RTC', 'AUDIO_PLAYBACK'],
            justification: 'Manage WebRTC connection and audio for phone calls in background',
        });
    }
}
