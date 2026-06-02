import type { Rating } from '../db/database'

export interface SM2Result {
  interval: number
  easeFactor: number
  repetitions: number
  nextReviewAt: number
}

export interface SM2Input {
  rating: Rating
  previousInterval: number
  previousEaseFactor: number
  previousRepetitions: number
}

// Standard SM-2 defaults
const DEFAULT_EASE_FACTOR = 2.5
const MIN_EASE_FACTOR = 1.3

export function computeSM2(input: SM2Input): SM2Result {
  const { rating, previousInterval, previousEaseFactor, previousRepetitions } = input
  const now = Date.now()

  let interval: number
  let repetitions: number
  let easeFactor = previousEaseFactor

  switch (rating) {
    case 0: // Forgot — reset
      interval = 1
      repetitions = 1
      break
    case 1: // Recalled with effort
      if (previousRepetitions === 0) {
        interval = 1
      } else {
        interval = Math.max(1, Math.round(previousInterval * 1.3))
      }
      repetitions = previousRepetitions + 1
      break
    case 2: // Recalled
      if (previousRepetitions === 0) {
        interval = 1
      } else if (previousRepetitions === 1) {
        interval = 6
      } else {
        interval = Math.round(previousInterval * easeFactor)
      }
      repetitions = previousRepetitions + 1
      break
    case 3: // Too easy
      if (previousRepetitions === 0) {
        interval = 1
      } else if (previousRepetitions === 1) {
        interval = 6
      } else {
        interval = Math.round(previousInterval * easeFactor * 1.3)
      }
      repetitions = previousRepetitions + 1
      break
    default:
      interval = 1
      repetitions = 0
  }

  // Adjust ease factor
  switch (rating) {
    case 0: easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor - 0.20); break
    case 1: easeFactor = Math.max(MIN_EASE_FACTOR, easeFactor - 0.15); break
    case 2: break // no change
    case 3: easeFactor = easeFactor + 0.10; break
  }

  const nextReviewAt = now + interval * 24 * 60 * 60 * 1000

  return { interval, easeFactor, repetitions, nextReviewAt }
}

// Initial values for a brand-new card
export function initialSM2State() {
  return {
    interval: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    repetitions: 0,
  }
}
