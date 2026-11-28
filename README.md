# Paytm VoiceOS

The Conversational Voice Suite for Bharat, designed for the TALK-N-OPS Buildathon by Srinivasa Kamath B.

## Overview
Paytm VoiceOS is a dual-sided voice application linking customer grocery planning with merchant store operations:
1. **Customer Interface (`/customer`)**: An interactive voice assistant (Aanya) helping users plan recipes, balance budgets, deduct kitchen pantry items, and auto-save spare change with Paytm Voice Gullak.
2. **Merchant Terminal (`/merchant`)**: A simulated Paytm Soundbox 3.0 terminal featuring dynamic LED ring animations, instant payment alerts, hands-free billing, and a spoken ledger (AwazKhata) with WhatsApp reminder links.

## Dual-User Role Links & Access

Paytm VoiceOS features dedicated URLs tailored for each user role:

| Role | Target Device | Direct Link | Experience Highlights |
| :--- | :--- | :--- | :--- |
| **Customer (Shopper)** | Mobile Phone | `/customer` (or `?role=customer`) | **Aanya Voice Companion**, Dynamic Recipe & Budget Scaling, Pantry Memory, Chalkboard OCR, **Paytm Voice Gullak** spare change vault, and UPI QR Checkout. |
| **Merchant (Dukandar)** | Laptop / Desktop | `/merchant` (or `?role=merchant`) | **Paytm Soundbox 3.0** with glowing circular LED ring, hands-free voice billing, acoustic noise rejection, and **AwazKhata** ledger with WhatsApp voice reminders. |

> **Smart Auto-Detection**: If a user opens the root URL (`/`), the app automatically detects the device type:
> - **Mobile screen (< 768px)** automatically loads the **Customer App**.
> - **Desktop / Laptop screen** automatically loads the **Merchant Soundbox Terminal**.
> - A toggle pill on the merchant screen also allows instant switching between views during evaluation.

## Key Features
- **Aanya Voice Assistant**: Real-time conversational voice synthesis and speech recognition.
- **Dynamic Recipe & Budget Planner**: Custom meal scaling (e.g. Biryani or Paneer for any group size and budget).
- **Paytm Voice Gullak**: Automatic spare change rounding into a personal savings vault. The merchant receives exact dues and the Soundbox announces only the merchant's total.
- **Chalkboard Slate OCR**: Camera-based rate extraction for local daily store prices.
- **Soundbox 3.0 Simulation**: Glowing ring status indicator, real-time cross-device sync via server-sent events, and hands-free voice billing.
- **AwazKhata Ledger**: Tracks customer receivables with one-tap voice message links for WhatsApp.

## Project Structure
```
├── src/
│   ├── components/       # Customer and Merchant interface components
│   ├── data/             # Mock recipes and ledger records
│   ├── services/         # Voice synthesis and conversational dialog logic
│   ├── App.jsx           # Device routing and view switcher
│   └── main.jsx          # Application entrypoint
├── public/               # UI graphics and static assets
├── .env.example          # Sample environment configuration
├── package.json          # Project dependencies
└── vite.config.js        # Local development server and event sync bridge
```

## Quick Start

### 1. Installation
```bash
git clone https://github.com/SrinivasaKamathB/Paytm.git
cd Paytm
npm install
```

### 2. Environment Setup
Create a `.env` file from the example:
```bash
cp .env.example .env
```
Add your voice API credentials in `.env`:
```
VITE_ELEVENLABS_API_KEY=your_api_key_here
VITE_ELEVENLABS_VOICE_ID=EXAVITQu4vr4xnSDxMaL
```

### 3. Running Locally
```bash
npm run dev
```
- Open `http://localhost:5173/merchant` on your desktop or laptop.
- Open `http://<your-ip>:5173/customer` on your mobile phone to experience the synchronized payment and voice flow.

## License
MIT License - Srinivasa Kamath B
