# PhoneLayer 📞

**PhoneLayer** is a serverless, productivity-focused browser extension that intercepts `tel:` and `sms:` links to provide a seamless communication experience directly in your browser. No context switching, no bulky desktop apps—just your browser and your VoIP provider.

![PhoneLayer Landing Page](index.html)

## 🚀 Features

- **Click-to-Dial**: Automatically bridges calls between your Twilio/Telnyx account and your physical phone.
- **Contextual SMS**: Draggable, in-page SMS modals for rapid-fire messaging without leaving your tab.
- **T9 Dialer**: A beautiful side-panel dialpad for manual entry.
- **100% Serverless**: No backend servers, no middle-men. Your API keys are stored locally and encrypted in your browser.
- **Provider Agnostic**: Supports Twilio and Telnyx (with more coming soon).

## 🛠 Installation (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/Spuds0588/PhoneLayer.git
   ```
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (toggle in the top right).
4. Click **Load unpacked** and select the `extension/` folder in this project.

## ⚙️ Configuration

1. Click the PhoneLayer icon in your toolbar and select **Options**.
2. Select your provider (Twilio or Telnyx).
3. Enter your **Account SID** and **Auth Token**.
4. Use the **Auto-Fetch** feature to select your verified Twilio Number.
5. Enter **Your Personal Phone** (this is the phone that will ring when you initiate a bridge call).
6. Click **Save Configuration**.

## 🏗 Architecture

- **Manifest V3**: Uses modern Chrome Extension standards.
- **Side Panel API**: For a persistent dialer and configuration UI.
- **Offscreen Document**: For future WebRTC audio support.
- **REST API Drivers**: Direct communication with VoIP providers from the browser.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---
Built with ❤️ for the modern web.
