# 🛠 PhoneLayer Developer Integration Tasks

This list tracks the registration and configuration steps required to enable "One-Click" OAuth and Connect workflows for each supported provider.

## 1. Twilio (Twilio Connect)
**Goal:** Allow users to authorize PhoneLayer via a branded "Connect" button.

- [ ] **Create Connect App**: Go to [Twilio Console > Account > Connect Apps](https://console.twilio.com/us1/account/keys-credentials/connect-apps).
- [ ] **Configure Redirect URL**: Set to `https://spuds0588.github.io/PhoneLayer/`.
- [ ] **Capture SID**: Update `options.js` to listen for the `AccountSid` in the URL parameters when the user returns.
- [ ] **Verify Permissions**: Ensure the Connect App has "Standard" permissions (Call & SMS).

## 2. RingCentral (OAuth 2.0 PKCE)
**Goal:** Industry-standard OAuth flow for full call control.

- [ ] **Register App**: Create a "Browser-based" app in the [RingCentral Developer Portal](https://developers.ringcentral.com/).
- [ ] **Enable Scopes**:
    - `Telephony Sessions` (for call control)
    - `SMS`
    - `Read Accounts`
- [ ] **Set Redirect URI**: Point to `https://spuds0588.github.io/PhoneLayer/oauth/ringcentral`.
- [ ] **PKCE Implementation**: Update `options.js` to use the `crypto.subtle` API for the code challenge/verifier.

## 3. Microsoft Teams (Deep Link Handoff)
**Goal:** Zero-setup "Less UI" calling via the native Teams app.

- [ ] **Protocol Test**: Verify `msteams:/l/call/0/0?users=<number>` works across Windows/macOS/Linux.
- [ ] **UI Implementation**: Add a "Teams" button to the provider gallery that simply sets the mode to "Native Handoff: Teams".

## 4. Zoom Phone (OAuth 2.0)
**Goal:** Professional Zoom Phone integration.

- [ ] **Create App**: Go to [Zoom App Marketplace](https://marketplace.zoom.us/).
- [ ] **App Type**: Choose "User-managed" OAuth app.
- [ ] **Scopes**: `phone:write:call_control`, `phone:read:list_numbers`.
- [ ] **Redirect URL**: Point to `https://spuds0588.github.io/PhoneLayer/oauth/zoom`.

## 5. Telnyx (Automated API Setup)
**Goal:** Maintain serverless model while removing manual setup friction.

- [ ] **Profile Automation**: Update the onboarding flow to automatically check for a "PhoneLayer" Messaging Profile.
- [ ] **One-Click Profile Creation**: If missing, use the API to create the profile and link the selected number instantly.

---

## 📈 General Infrastructure Tasks

- [ ] **OAuth Proxy**: Create a simple `oauth.html` page on the GitHub Pages site to handle redirects and pass tokens back to the extension via `chrome.runtime.sendMessage`.
- [ ] **Secure Storage**: Implement `AES-GCM` encryption for the tokens/keys returned by these flows.
- [ ] **Provider Gallery UI**: Redesign `options.html` to move away from text inputs to a "Button Gallery" layout.
