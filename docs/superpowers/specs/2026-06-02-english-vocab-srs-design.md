# English Vocabulary SRS Memory Tool — Design Spec

**Date:** 2026-06-02
**Status:** Approved

## Overview

A PWA-based English vocabulary learning tool for daily use while living abroad. Uses spaced repetition (SM-2 algorithm) to schedule reviews. All data stored locally in the browser via IndexedDB (Dexie.js).

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite + vite-plugin-pwa |
| Styling | TailwindCSS |
| Storage | Dexie.js (IndexedDB wrapper) |
| SRS Engine | SM-2, pure TypeScript |
| Platform | PWA, responsive (mobile + desktop) |

## Pages

### 1. Home — Deck List
- Shows all decks grouped by real-life scenario (dining, transport, housing, banking, social)
- Each deck card shows: icon, name, card count, due review count
- Fully-mastered decks appear dimmed
- "New Deck" button at bottom
- Bottom nav: Decks, Review, Stats, Settings

### 2. Review — SRS Flow
- **Bidirectional cards:** Each word is tested in two directions independently:
  - 📖 EN→ZH: see English word, recall Chinese meaning (reading skill)
  - 🗣️ ZH→EN: see Chinese meaning, produce English word (speaking skill)
- Three-step flow per card:
  1. Show question side (word or meaning depending on direction)
  2. Tap card to flip → reveals full card (word + meaning + example)
  3. Self-rate on 4 levels: forgot / recall with effort / recalled / too easy
- SM-2 algorithm calculates next review date based on rating
- Progress bar for current session

### 3. Card Editor
- **Single entry form:** word (required), phonetic, part of speech (noun/verb/adj/adv/phrase), difficulty (basic/common/advanced), meaning (required), image URL, example sentence, example translation
- **Batch import:** paste tab/comma-separated data, preview parsed cards, import all at once
- Edit and delete existing cards

### 4. Statistics
- Overview cards: total cards, mastered count, streak days
- Daily review volume bar chart (review vs new)
- Per-deck mastery progress bars
- Time filter: this week / this month / all time

## Data Model

```
Card {
  id: string (uuid)
  deckId: string
  word: string
  phonetic?: string
  partOfSpeech?: 'noun' | 'verb' | 'adjective' | 'adverb' | 'phrase'
  difficulty?: 'basic' | 'common' | 'advanced'
  meaning: string
  image?: string
  example?: string
  exampleTranslation?: string
  createdAt: number (timestamp)
}

Deck {
  id: string (uuid)
  name: string
  icon: string (emoji)
  createdAt: number (timestamp)
}

Review {
  id: string (uuid)
  cardId: string
  direction: 'en-zh' | 'zh-en'
  rating: 0 | 1 | 2 | 3  (forgot / effort / recalled / easy)
  reviewedAt: number (timestamp)
  nextReviewAt: number (timestamp)
  interval: number (days)
  easeFactor: number
  repetitions: number
}
```

## SM-2 Algorithm

- Rating 0 (forgot): reset interval to 1 day, reset repetitions
- Rating 1 (effort): interval = prior interval × 1.3
- Rating 2 (recalled): interval = prior interval × easeFactor (min 2.5)
- Rating 3 (easy): interval = prior interval × easeFactor × 1.3
- Ease factor adjusts by -0.2 to +0.1 based on rating
- Two review records per card (one for each direction), tracked independently

## Storage Strategy

- All data in IndexedDB via Dexie.js
- No server, no account, no sync — pure local
- Optional future: export/import JSON file for manual backup/transfer
