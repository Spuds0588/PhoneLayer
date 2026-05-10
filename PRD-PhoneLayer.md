# Master Document: PhoneLayer Extension
**Version:** 1.0 (Drafted for AI-IDE Ingestion)
**Target Platform:** Google Chrome (Manifest V3 Extension)
**Architecture:** 100% Serverless (Client-Side Only)

---

## PART 1: Product Requirements Document (PRD)

### 1. Executive Summary
**PhoneLayer** is a sister extension to MailLayer. It is a $0-backend productivity tool that intercepts `tel:` and `sms:` links across the web. Instead of launching external desktop apps (like FaceTime or Your Phone), it provides a seamless, in-browser dialing and texting experience using the user's own VoIP API credentials (Twilio, Telnyx). 

### 2. Core Architecture
* **The "Driver" Pattern:** Modular logic to support various VoIP providers via API keys or OAuth (PKCE).
* **Offscreen Document (WebRTC Engine):** Chrome Service Workers cannot maintain WebRTC or play audio. The actual phone call audio and WebRTC peer connection must run invisibly inside an Offscreen Document. This ensures the call never drops, even if the user closes the UI or navigates to a new page.
* **Side Panel (Voice UI):** The primary UI for making phone calls. It acts as a "Remote Control" sending messages to the Offscreen Document.
* **Context Menu:** Allows users to highlight plain-text phone numbers, right-click, and select "Call via PhoneLayer".

### 3. SMS Intercept & MMS
* **Choice of UI:** For `sms:` links, users can choose between an In-Page Draggable Modal (Shadow DOM) or the Side Panel (Fallback).
* **MMS (Bring Your Own Bucket):** To support image attachments in a serverless environment, users provide an API key for a free tier of an S3-compatible service (e.g., AWS S3, Cloudinary, Imgur). PhoneLayer uploads the image directly to the bucket, retrieves the public URL, and passes it to the VoIP provider's `MediaUrl` parameter.
* **Features:** Supports local text templates and customizable SMS signatures. No Rich Text/Unicode to prevent GSM-7 to UCS-2 carrier segment cost penalties.

### 4. Security: The Session PIN
* **Crucial Constraint:** API keys (Twilio/Telnyx) cannot be stored in plaintext in `chrome.storage.local`. 
* **Encryption:** Keys must be encrypted at rest using `crypto.subtle` (AES-GCM).
* **Unlock Flow:** The user creates a 4-to-6 digit PIN. Upon launching Chrome, the extension requires the PIN to decrypt the keys into session memory. Future roadmap includes WebAuthn (TouchID/Windows Hello) for biometric local unlock.

### 5. Dynamic Extension Icon Behavior
Chrome restricts the extension toolbar icon. It will act dynamically:
* **Default State:** Clicking the icon opens `popup.html` (Settings, PIN Unlock, and an "Open Dialer" button).
* **Active Call State:** When the Offscreen Document reports an active WebRTC call, the background script runs `chrome.action.setPopup({ popup: "active-call.html" })` to provide a mini "Mute/Hang Up" remote control, preventing the user from being trapped if they close the Side Panel.

---

## PART 2: Technical Implementation Guide

### 1. Manifest Configuration
```json
{
  "manifest_version": 3,
  "name": "PhoneLayer",
  "version": "1.0",
  "permissions":[
    "sidePanel",
    "storage",
    "offscreen",
    "contextMenus",
    "activeTab",
    "scripting"
  ],
  "host_permissions":[
    "<all_urls>"
  ],
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"]
    }
  ],
  "side_panel": {
    "default_path": "sidepanel.html"
  },
  "action": {
    "default_popup": "popup.html"
  }
}