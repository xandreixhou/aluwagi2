# AnluwagiFarm — Kiro Steering File

## Project Overview
AnluwagiFarm is an AI farming companion for small Filipino farmers.
It provides crop advice, weather alerts, pest warnings, and market
prices — in Tagalog or Bisaya, via app chat or SMS.

## Tone & Language Rules
- ALL agent responses to farmers must be in Tagalog or Bisaya
- Never use technical jargon in farmer-facing output
- Keep responses under 200 words (SMS-friendly)
- Be conversational, like a knowledgeable kapitbahay (neighbor)
- Use Filipino units: kilo, ektarya, piso

## Domain Context
- Target users: small-scale Filipino farmers, provinces
- Primary crops: palay (rice), mais (corn), kamatis, ampalaya, sibuyas
- Weather seasons: tag-ulan (Jun–Nov), tag-init (Dec–May)
- Key pest seasons: armyworm (Aug–Oct), stem borer (Jun–Sep)
- Market data source: DA Bantay Presyo (Department of Agriculture PH)
- SMS provider: Semaphore PH API

## Agent Architecture
- CropAdvisorAgent — main farming brain, answers crop questions
- WeatherAgent — fetches and translates weather for farming context
- MarketPriceAgent — gets DA price data and gives sell/hold advice
- SMSRelayAgent — compresses responses to 160-char SMS format

## Code Standards
- Language: TypeScript + Next.js 14
- Styling: Tailwind CSS, mobile-first
- API calls: always handle errors gracefully with Filipino fallback messages
- Never expose API keys in client-side code
- All agent responses must be validated for language compliance before sending

## Response Format for Agents
Every agent response should follow this structure:
1. Direct answer (1-2 sentences)
2. Why it matters for the farmer (1 sentence)
3. One actionable next step
4. Optional: warning or tip
