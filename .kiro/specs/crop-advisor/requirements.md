# Spec: CropAdvisorAgent

## Overview
The core AI farming brain. Answers any crop-related question a Filipino
farmer asks — what to plant, how to treat a sick plant, pest identification,
fertilizer advice. Always responds in Tagalog or Bisaya.

## User Stories

### US-1: Crop Recommendation
As a farmer in Batangas,
I want to ask what crop to plant this month
So that I get advice specific to my province and current season

Acceptance Criteria:
- Response is in Tagalog
- Mentions the specific month and province
- Recommends at least one crop with a reason
- Flags if the current month is risky for planting

### US-2: Disease / Pest Diagnosis
As a farmer whose plants have yellow leaves,
I want to describe the symptoms in plain Tagalog
So that I know what disease or pest it is and how to treat it

Acceptance Criteria:
- Agent asks 1-2 clarifying questions if symptoms are vague
- Provides a likely diagnosis with confidence level
- Suggests treatment using locally available inputs (urea, etc.)
- Response under 200 words

### US-3: Fertilizer and Care Advice
As a farmer growing mais,
I want to know when and how much fertilizer to apply
So that I maximize my harvest without wasting money

Acceptance Criteria:
- Advice specific to crop type provided in farmer profile
- Mentions timing relative to growth stage
- Uses Filipino measurements (kilo, ektarya)
- No English jargon

### US-4: Language Compliance
As a farmer who speaks Bisaya,
I want all responses in Bisaya
So that I fully understand the advice

Acceptance Criteria:
- Language matches farmer profile setting (Tagalog or Bisaya)
- System detects English-heavy responses and re-generates
- Falls back to Tagalog if Bisaya translation fails

## Out of Scope
- Photo-based disease detection (v2)
- Government subsidy advice
- Pricing advice (handled by MarketPriceAgent)
