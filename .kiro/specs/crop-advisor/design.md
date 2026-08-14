# Design: CropAdvisorAgent

## Architecture

```
Farmer Input (chat or SMS)
        ↓
  InputRouter — detects language, intent, farmer profile
        ↓
  CropAdvisorAgent (Claude API)
        ↓  ↓  ↓
   [crop DB] [pest calendar] [province map]
        ↓
  LanguageValidator — ensures Tagalog/Bisaya compliance
        ↓
  ResponseFormatter — trims to 200 words, SMS-safe
        ↓
  Output (chat UI or SMSRelayAgent)
```

## Data Sources

### Crop Knowledge Base (hardcoded JSON for MVP)
```json
{
  "mais": {
    "plant_months": [6, 7, 8, 9],
    "harvest_days": 90,
    "common_pests": ["armyworm", "stem_borer"],
    "fertilizer": "Urea 46-0-0, 1 bag per 10 ektarya",
    "provinces": ["Isabela", "Bukidnon", "South Cotabato"]
  },
  "palay": { ... },
  "kamatis": { ... },
  "ampalaya": { ... },
  "sibuyas": { ... }
}
```

### Pest Calendar (by month)
```json
{
  "Aug": ["armyworm", "stem_borer"],
  "Sep": ["armyworm", "stem_borer", "rice_bug"],
  "Oct": ["rice_bug", "sheath_blight"]
}
```

## System Prompt for Claude API

```
Ikaw si AnluwagiFarm AI — isang matulunging kapitbahay na magsasaka.
Sumasagot ka palagi sa [LANGUAGE] (Tagalog o Bisaya).
Ang farmer ay nasa [PROVINCE], nagtatanim ng [CROP].
Buwan ngayon: [MONTH].

Rules:
- Huwag gumamit ng English technical terms
- Maximum 200 salita ang sagot
- Palaging magbigay ng isang actionable na hakbang
- Kung hindi sigurado, sabihing "Hindi ko sigurado, pero..."
```

## API Contract

POST /api/agents/crop-advisor
Request:
{
  "message": "Bakit dilaw ang dahon ng mais ko?",
  "farmerProfile": {
    "province": "Batangas",
    "crop": "mais",
    "language": "tagalog"
  },
  "conversationHistory": []
}

Response:
{
  "reply": "Malamang nitrogen deficiency ang problema...",
  "intent": "disease_diagnosis",
  "confidence": 0.85,
  "smsVersion": "Nitrogen kulang. Mag-apply ng urea..."
}

## Error Handling
- API timeout → "Pasensya na, may problema sa koneksyon. Subukan ulit mamaya."
- Unknown crop → Ask farmer to specify from supported list
- English response detected → Auto-retry with stricter language instruction
