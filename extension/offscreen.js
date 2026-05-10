// offscreen.js
// WebRTC Stub
console.log('Offscreen document loaded for WebRTC handling.');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'start_call') {
        console.log('Starting WebRTC connection stub...');
        // Simulate call
        chrome.runtime.sendMessage({ action: 'call_started' });
    } else if (message.action === 'end_call') {
        chrome.runtime.sendMessage({ action: 'call_ended' });
    }
});
