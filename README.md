# 🌾 AnluwagiFarm

**Ang AI na kapitbahay ng magsasaka.** — A multi-agent AI farming companion for Filipino farmers.

AnluwagiFarm provides personalized crop advice in Tagalog, Cebuano, and Ilokano via a mobile-first web app or SMS for basic phones. One question activates multiple AI agents working together to give farmers actionable guidance.

## Features

- **Chat Advisor** — Ask farming questions in Filipino languages; get answers from coordinated AI agents (crop, weather, market, pest)
- **Crop Scanner** — Upload a photo to diagnose pests/diseases with AI-powered image analysis
- **Bantay Presyo** — Real-time DA market prices with trend charts and sell/hold advice
- **Weather Advisory** — 7-day province-level forecasts with farming-specific spray safety alerts
- **Crop Calendar** — Planting schedules and task reminders for 7 Philippine crops
- **Farm Logbook** — Track farming activities and decisions over time
- **SMS Simulator** — Same AI compressed to 160 characters for farmers on basic phones

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Recharts, Motion
- **Backend:** Express.js, TypeScript (tsx)
- **AI:** Google Gemini 2.0 Flash (via @google/genai)
- **Weather:** Open-Meteo API
- **Build:** Vite + esbuild
- **Deployment:** Railway

## Multi-Agent Architecture

| Agent | Role |
|-------|------|
| `cropAdvisor` | Personalized planting, fertilizer, and harvest advice |
| `weatherAgent` | Province-level weather data with farming advisories |
| `marketPriceAgent` | DA Bantay Presyo prices, trends, and profit projections |
| `pestDiagnosisAgent` | AI image analysis for pest/disease identification |
| `smsRelayAgent` | Compresses AI responses to SMS-friendly format |
| `authAgent` | User registration and login |

## Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Google Gemini API key

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## Supported Crops

Rice (Palay), Corn (Mais), Coconut (Niyog), Sugarcane (Tubo), Banana (Saging), Vegetables (Gulay), Coffee (Kape)

## Supported Provinces

20 Philippine provinces with geo-located weather data across Luzon, Visayas, and Mindanao.

## Languages

- 🇵🇭 Tagalog (Filipino)
- 🇵🇭 Cebuano (Bisaya)
- 🇵🇭 Ilokano

## Team

- **Xandrei Xhou** — Lead Dev / AI Architecture
- **Ernica Castronero** — Backend & Agents
- **Shan Reyes** — Frontend & UX

## Live Demo

https://anluwagi-farm-production.up.railway.app

## License

All rights reserved.
