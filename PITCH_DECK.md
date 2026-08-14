# 🌾 AnluwagiFarm — Pitch Deck

## Ang AI na Kapitbahay ng Magsasaka
*AI Farming Companion for Filipino Smallholder Farmers*

---

## 🎯 Slide 1: The Problem

**53% of Filipinos depend on agriculture — yet small farmers are left behind.**

- **10.9 million Filipino farmers** lack access to timely, localized farming information
- Pest outbreaks (like Fall Armyworm) destroy 20-40% of crops before farmers know what's happening
- Farmers sell crops at **30-50% below fair market price** due to lack of price transparency
- Weather-related crop loss costs Filipino agriculture **₱15-20 billion annually**
- Extension workers are overstretched: **1 agriculturist per 1,000+ farmers**
- Information exists — but it's in English, buried in government websites, and not actionable

**The result:** Filipino farmers make critical decisions (when to spray, when to sell, what to plant) based on guesswork.

---

## 💡 Slide 2: The Solution — AnluwagiFarm

**An AI-powered farming companion that speaks to farmers like a knowledgeable neighbor (kapitbahay).**

AnluwagiFarm gives every Filipino farmer a personal agricultural advisor via:
- 📱 **Mobile chat app** — rich, visual interface with weather, prices, and pest alerts
- 📩 **SMS** — works on basic phones with no internet (160-character compressed AI advice)

**In their own language:** Tagalog, Bisaya/Cebuano, Ilokano, or English.

---

## ⚙️ Slide 3: How It Works — Multi-Agent AI Architecture

```
Farmer's Question
       ↓
┌──────────────────────────────────────┐
│         🧠 CropAdvisor Agent         │  ← Main brain: coordinates all agents
│         (Gemini 3.7 Flash)           │
├──────────────────────────────────────┤
│  ⛅ Weather    │  🏷️ Market Price    │  ← Real-time data agents
│  Agent         │  Agent              │
│  (Open-Meteo)  │  (DA Bantay Presyo) │
├──────────────────────────────────────┤
│  🛡️ Pest/Disease  │  📩 SMS Relay   │  ← Specialist agents
│  Agent (Vision AI) │  Agent (160chr) │
└──────────────────────────────────────┘
       ↓
Personalized, localized farming advice
in Tagalog/Bisaya — under 200 words
```

**One question activates all agents simultaneously:**
> "Magsasaka ako sa Batangas. Mais ang pananim ko. Ano ang dapat kong gawin ngayong Agosto?"

**Returns:**
- 🌱 Crop-specific fertilizer schedule (Urea side-dressing at 25-30 DAP)
- ⛅ Live weather + spray safety advisory for their province
- 🛡️ Fall Armyworm alert with organic remedies
- 🏷️ DA farmgate price (₱18.20/kg) + sell/hold recommendation
- 📩 SMS-ready 156-character summary

---

## 📸 Slide 4: Key Features

| Feature | Description |
|---------|-------------|
| **AI Chat Advisor** | Multi-agent crop advice in Filipino languages |
| **Crop Scanner** | Take a photo → AI diagnoses pest/disease with remedies |
| **Weather Widget** | 7-day forecast with farming-specific alerts per province |
| **Bantay Presyo** | Real-time DA market prices + profit projection calculator |
| **Farm Logbook** | Track planting, expenses, harvests, and income |
| **Crop Calendar** | Month-by-month planting guide with pest risk levels |
| **SMS Mode** | Full AI advice via text message for basic phone users |
| **Voice/TTS** | AI reads advice aloud for farmers with limited literacy |

---

## 🌍 Slide 5: Market Opportunity

| Metric | Value |
|--------|-------|
| Total Filipino farmers | **10.9 million** |
| Smartphone penetration (rural PH) | **67%** (growing) |
| Basic phone / SMS-only users | **~3 million farmers** |
| Average farm size | **1.3 hectares** |
| Annual crop loss to pests/weather | **₱15-20 billion** |
| Addressable market (precision ag tools) | **$2.3B in SEA by 2028** |

**Our edge:** We reach the 33% on basic phones via SMS — no competitor does this.

---

## 🏆 Slide 6: Competitive Advantage

| Feature | AnluwagiFarm | Generic AI (ChatGPT) | DA Extension | Existing Agri Apps |
|---------|:---:|:---:|:---:|:---:|
| Filipino language native | ✅ | ❌ (English-first) | ✅ | Partial |
| SMS support (no internet) | ✅ | ❌ | ❌ | ❌ |
| Real-time PH weather | ✅ | ❌ | ❌ | Some |
| DA Bantay Presyo integrated | ✅ | ❌ | Manual | ❌ |
| Pest diagnosis via photo | ✅ | ❌ | In-person only | ❌ |
| Philippine crop knowledge base | ✅ Deep (7 crops, pest calendar) | Generic | ✅ | Shallow |
| Free for farmers | ✅ | ❌ ($20/mo) | ✅ | Freemium |

---

## 📊 Slide 7: Traction & Validation

- ✅ **Working prototype** deployed and live
- ✅ **7 Philippine crops** with deep knowledge base (palay, mais, talong, kamatis, sibuyas, sili, ampalaya)
- ✅ **20 provinces** covered with geo-located weather data
- ✅ **Real DA market prices** with sell/hold AI recommendations
- ✅ **Multi-language support** — Tagalog, Cebuano, Ilokano
- ✅ **SMS pipeline** tested with Semaphore PH API

---

## 💰 Slide 8: Business Model

**Phase 1 (Now): Free for farmers — build user base**
- Revenue: Partnerships with fertilizer/seed companies for targeted recommendations
- DA/LGU partnerships for extension service augmentation

**Phase 2: Value-added services**
- Crop insurance data (weather + farm log = risk scoring)
- Premium market alerts (real-time price notifications)
- Bulk SMS packages for farmer cooperatives
- Agri-input marketplace (seed, fertilizer, tools)

**Phase 3: Data platform**
- Anonymized agricultural intelligence for government planning
- Supply chain optimization for traders and processors
- Climate-smart agriculture analytics

---

## 🛠️ Slide 9: Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Engine | Google Gemini 3.7 Flash (fast, multilingual, vision) |
| Frontend | React + Tailwind CSS (mobile-first PWA) |
| Backend | Node.js + Express + TypeScript |
| Weather API | Open-Meteo (free, reliable, no key required) |
| Market Data | DA-AMAS Bantay Presyo database |
| SMS Gateway | Semaphore PH (local, reliable, affordable) |
| Hosting | Railway (scalable Node.js) |
| Vision AI | Gemini multimodal (crop photo diagnosis) |
| TTS | Gemini TTS + Web Speech API fallback |

**Built in 8 hours** using Kiro AI IDE with specs-driven development.

---

## 🗺️ Slide 10: Roadmap

| Timeline | Milestone |
|----------|-----------|
| **Q3 2026** | Launch beta in Batangas & Nueva Ecija (rice + corn provinces) |
| **Q4 2026** | Add 10 more crops, expand to Visayas (Cebuano) |
| **Q1 2027** | Farmer cooperative partnerships (100+ groups) |
| **Q2 2027** | Crop insurance integration pilot |
| **Q3 2027** | 100,000 active farmers |
| **2028** | Expand to other SEA markets (Vietnam, Indonesia, Myanmar) |

---

## 👥 Slide 11: Team

| Member | Role |
|--------|------|
| **Xandrei Xhou** | Lead Developer / AI Architecture |
| **Ernica Castronero** | Backend & Agent Development |
| **Shan Reyes** | Frontend & UX Design |

*Built with deep understanding of Filipino farming context, local market dynamics, and agricultural technology needs.*

---

## 🙏 Slide 12: The Ask

**Seeking: ₱2.5M seed funding / grant**

| Use of Funds | Allocation |
|--------------|-----------|
| AI compute & infrastructure | 30% |
| Field testing with real farmers | 25% |
| Crop knowledge base expansion | 20% |
| SMS credits for pilot provinces | 15% |
| Operations | 10% |

**Or:** Partnership with DA, DOST, or agricultural LGUs for pilot deployment.

---

## 🌾 Slide 13: Closing

> *"AnluwagiFarm. Ang AI na kapitbahay ng magsasaka."*

Every Filipino farmer deserves a knowledgeable neighbor who:
- Knows when to plant, spray, and sell
- Speaks their language
- Works even without internet
- Is available 24/7, for free

**We're building that neighbor.**

---

**Live Demo:** https://anluwagi-farm-production.up.railway.app

**Contact:** xandreixhou@gmail.com

**GitHub:** github.com/xandreixhou/aluwagi2
