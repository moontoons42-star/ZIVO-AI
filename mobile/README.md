# ZIVO AI Mobile (Expo)

This folder contains the Android/iOS companion app starter for the existing ZIVO AI project.

## Cost

- Expo Go can be used to preview the app on a personal Android or iPhone without paying an app-builder subscription.
- The app source and development workflow are free.
- A live AI response still requires a reachable ZIVO backend and an AI provider key configured on that backend. Provider usage may have free quotas or charges.
- Publishing to app stores can require developer account fees. This project does not promise free store publication.

## Run on a computer

1. Install Node.js (LTS).
2. Open a terminal in the `mobile` folder.
3. Run `npm install`.
4. Run `npx expo start`.
5. Install Expo Go on your phone and scan the QR code shown by Expo.

## Connect the existing backend

1. Deploy the repository's FastAPI backend (`server.py`) to a Python-capable host.
2. Configure the AI provider key as a server environment variable. Never put it in this mobile app.
3. In ZIVO AI mobile, open Settings and enter the backend HTTPS URL.
4. Send a test message.

The app uses the existing `POST /api/chat` endpoint. This is an initial chat-focused mobile starter; file uploads, dashboard editing, accounts and cloud sync are not implemented in this mobile app yet.