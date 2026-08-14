# 🌾 AnluwagiFarm
### Ang AI na kapitbahay ng magsasaka

AI farming companion for small Filipino farmers — crop advice, weather alerts,
pest warnings, and market prices in Tagalog or Bisaya, via app or SMS.

---

## ⚡ Quick Start (do this first!)

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# 3. Run the dev server
npm run dev

# 4. Open http://localhost:3000
```

---

## 🤖 How to use Kiro for this project

### Step 1 — Open project in Kiro IDE
```
File → Open Folder → select anluwagi-farm folder
```

### Step 2 — Load the Steering file
Kiro will auto-detect `.kiro/steering/project.md`.
This gives Kiro context about Filipino farming, Tagalog language rules,
and the agent architecture. **Don't skip this.**

### Step 3 — Run specs to generate code
In the Kiro panel, click Specs → Open existing spec:
- `.kiro/specs/crop-advisor/` — run this first
- `.kiro/specs/weather-agent/`
- `.kiro/specs/market-price/`
- `.kiro/specs/sms-relay/`

For each spec: click **Run All Tasks** to let Kiro build it.

### Step 4 — Hooks are auto-active
The hooks in `.kiro/hooks/hooks.json` fire automatically:
- **Language Compliance** — checks every agent response is in Tagalog
- **Crop Data Validator** — fires when you save any JSON in src/data/
- **Auto Test Generator** — writes tests when you save agent files
- **SMS Length Validator** — ensures SMS replies are under 160 chars

---

## 📁 Project Structure

```
anluwagi-farm/
├── .kiro/
│   ├── steering/
│   │   └── project.md          ← Kiro context: farming, language, rules
│   ├── specs/
│   │   ├── crop-advisor/       ← requirements, design, tasks
│   │   ├── weather-agent/
│   │   ├── market-price/
│   │   └── sms-relay/
│   └── hooks/
│       └── hooks.json          ← automated Kiro hooks
├── src/
│   ├── agents/
│   │   ├── cropAdvisor.ts      ← main farming AI brain
│   │   ├── weatherAgent.ts     ← weather → farming advice
│   │   ├── marketPriceAgent.ts ← DA price data + sell/hold advice
│   │   └── smsRelayAgent.ts    ← SMS compression + sending
│   ├── data/
│   │   ├── crops.json          ← knowledge base: 5 PH crops
│   │   └── pestCalendar.json   ← pest risk by month
│   └── pages/
│       ├── index.tsx           ← chat UI (mobile-first, Filipino)
│       └── api/
│           ├── chat.ts         ← main chat endpoint
│           └── sms-webhook.ts  ← Semaphore SMS webhook
├── .env.example                ← copy to .env.local
└── package.json
```

---

## 🌐 APIs Used

| Service | Purpose | Cost |
|---|---|---|
| Anthropic Claude API | AI brain for all agents | Free tier / paid |
| Open-Meteo | Weather data per province | **FREE** |
| DA Bantay Presyo | Crop market prices | **FREE** |
| Semaphore PH | SMS sending (PH) | Free trial credits |

---

## 🎤 Demo Script (3 minutes)

**0:00** — "53% ng Pilipino ay nakasalalay sa agrikultura. Pero ang mga maliliit na magsasaka ay walang access sa tamang impormasyon."

**0:30** — Type this live:
> "Magsasaka ako sa Batangas. Mais ang pananim ko. Ano ang dapat kong gawin ngayong Agosto?"

Show the response in Tagalog with: crop advice + weather + armyworm warning + DA price.

**1:30** — Show SMS demo: same question via text message, same AI answer.

**2:00** — Show Kiro IDE: "Ganito namin ito binuo sa 8 oras gamit ang Kiro specs at hooks."

**2:30** — "AnluwagiFarm. Ang AI na kapitbahay ng magsasaka."

---

## 🔧 Team Split (suggested)

| Member | Task |
|---|---|
| Dev 1 | CropAdvisorAgent + Claude API integration |
| Dev 2 | WeatherAgent + MarketPriceAgent |
| Dev 3 | Frontend chat UI + onboarding |
| Dev 4 | SMS webhook + deployment to Vercel |

---

## 🚀 Deploy to Vercel

```bash
npm install -g vercel
vercel
# Add ANTHROPIC_API_KEY and SEMAPHORE_API_KEY in Vercel dashboard
```

Then set your Semaphore webhook URL to:
`https://your-app.vercel.app/api/sms-webhook`
