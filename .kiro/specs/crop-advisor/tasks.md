# Tasks: CropAdvisorAgent

## Wave 1 — Foundation (run concurrently)
- [ ] 1. Create crop knowledge base JSON (5 crops: mais, palay, kamatis, ampalaya, sibuyas)
- [ ] 2. Create pest calendar JSON (month → pest list)
- [ ] 3. Create province-to-region mapping JSON
- [ ] 4. Set up Claude API client in /src/lib/claude.ts

## Wave 2 — Agent Core (depends on Wave 1)
- [ ] 5. Build CropAdvisorAgent class in /src/agents/cropAdvisor.ts
  - Accepts farmer message + profile
  - Builds system prompt with province/crop/language context
  - Calls Claude API
  - Returns structured response

## Wave 3 — Validation & Formatting (depends on Wave 2)
- [ ] 6. Build LanguageValidator — detects if response is in correct language
- [ ] 7. Build ResponseFormatter — trims to 200 words, creates SMS version
- [ ] 8. Add retry logic — if English detected, re-call with stricter prompt

## Wave 4 — API Route (depends on Wave 3)
- [ ] 9. Create POST /api/agents/crop-advisor route in Next.js
- [ ] 10. Add input validation and error handling
- [ ] 11. Write unit tests for CropAdvisorAgent with 3 sample queries
