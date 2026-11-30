# Many Tongues Emergency Bridge

Build a responsive web application called **Emergency Bridge**.

### Purpose
Emergency Bridge is a voice-first multilingual communication tool for emergency situations. It helps patients or bystanders communicate with doctors and ambulance responders when they do not speak the same language.

This is a communication and translation prototype, NOT a medical diagnosis system.

### Target users
1. Patients and bystanders
2. Ambulance responders
3. Doctors and emergency healthcare staff

### Main user flow

Patient/Bystander
→ Select or detect language
→ Speak an emergency message
→ Speech is converted to text
→ Message is translated into the responder's language
→ Responder sees the translated message
→ Responder replies
→ Reply is translated back
→ Patient/bystander can hear the response

### Build these screens

#### 1. Welcome screen
- Emergency Bridge logo/icon
- Title: "Emergency Bridge"
- Subtitle: "Breaking language barriers when every second matters."
- Short explanation
- Primary button: "Start Emergency Session"
- Secondary button: "Try Demo Mode"

#### 2. Language setup
Show:
- Patient/Bystander Language
- Responder Language
- Auto Detect option
- Continue button

Include these languages:
English, Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia and Urdu.

#### 3. Emergency communication screen
Create the main application screen with:

Patient/Bystander panel:
- Selected language
- Large microphone button
- "Tap to Speak"
- Recognized speech area

AI Translation panel:
- Original message
- Translation status
- Translated message

Responder panel:
- Responder language
- Translated message
- Play Audio button
- Response input
- Respond button

#### 4. Conversation history
Display messages chronologically.

Each message should show:
- Speaker
- Language
- Original message
- Translation
- Timestamp

#### 5. Demo Mode
Create a clearly visible label:

"DEMO MODE — Simulated translation"

Add selectable emergency scenarios:
- Breathing difficulty
- Road accident
- Chest pain
- Unconscious patient

When a scenario is selected, show a realistic example conversation between a Telugu-speaking patient/bystander and an English-speaking responder.

### Design requirements

Use a professional emergency/healthcare design.

- Clean interface
- Large accessible buttons
- Clear typography
- Mobile responsive
- Simple navigation
- Strong visual hierarchy
- Avoid unnecessary animations
- Make the microphone action visually prominent
- Clearly distinguish patient messages from responder messages

The main communication flow should visually communicate:

PATIENT/BYSTANDER
↓
VOICE
↓
AI TRANSLATION
↓
DOCTOR/AMBULANCE RESPONDER
↓
RESPONSE
↓
TRANSLATION
↓
VOICE

### Important
For this first version, focus on creating the complete polished UI and working Demo Mode.

Do NOT claim that real emergency medical diagnosis is being performed.

Keep the application architecture ready for connecting real speech-to-text, translation and text-to-speech APIs later.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c895699f-0836-4293-85b6-4c14ea2f2331).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Run with Docker

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose v2 (`docker compose version` should work)
- Git

### Start the app
```sh
git clone <this-repository-url>
cd <repository-name>
docker compose up
```
The first run builds the image (a few minutes). Add `--build` to rebuild after code changes, `-d` to run in the background, and use `docker compose down` to stop.

### Open the app locally
Go to **http://localhost:3000** in your browser. Demo Mode is at **http://localhost:3000/demo**.

To use a different port, set `APP_PORT` (e.g. `APP_PORT=8080 docker compose up`, then open http://localhost:8080).

### Environment variables
**The current Demo Mode does not require any external API keys.** It runs entirely on pre-written sample translations, so `docker compose up` works with no `.env` file at all.

| Variable | Required | Purpose |
|---|---|---|
| `APP_PORT` | No (default `3000`) | Local port the app is exposed on |
| `SPEECH_TO_TEXT_API_KEY` | No (not used yet) | Placeholder for a future speech-to-text service |
| `TRANSLATION_API_KEY` | No (not used yet) | Placeholder for a future translation service |
| `TEXT_TO_SPEECH_API_KEY` | No (not used yet) | Placeholder for a future text-to-speech service |

### API key configuration
1. Copy the template: `cp .env.example .env`
2. Fill in your own values in `.env`. Docker Compose loads it automatically if present.
3. Never commit `.env` — it is listed in `.gitignore` and `.dockerignore`. Only `.env.example` (placeholder names, no values) belongs in the repository.

Real services plug in through the provider interfaces in the bridge services file (`src/lib/bridge/`); keys must be read only in server-side code, never in browser code.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
