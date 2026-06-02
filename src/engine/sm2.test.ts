import { describe, it, expect } from 'vitest'
import { computeSM2, initialSM2State } from './sm2'

describe('SM-2 Algorithm', () => {
  it('rating 0 (forgot) resets interval to 1 day', () => {
    const result = computeSM2({
      rating: 0,
      previousInterval: 10,
      previousEaseFactor: 2.5,
      previousRepetitions: 5,
    })
    expect(result.interval).toBe(1)
    expect(result.repetitions).toBe(1)
  })

  it('rating 0 (forgot) decreases ease factor by 0.20', () => {
    const result = computeSM2({
      rating: 0,
      previousInterval: 10,
      previousEaseFactor: 2.5,
      previousRepetitions: 5,
    })
    expect(result.easeFactor).toBeCloseTo(2.3)
  })

  it('rating 2 (recalled) on first review returns interval 1', () => {
    const result = computeSM2({
      rating: 2,
      previousInterval: 0,
      previousEaseFactor: 2.5,
      previousRepetitions: 0,
    })
    expect(result.interval).toBe(1)
    expect(result.repetitions).toBe(1)
  })

  it('rating 2 (recalled) on second review returns interval 6', () => {
    const result = computeSM2({
      rating: 2,
      previousInterval: 1,
      previousEaseFactor: 2.5,
      previousRepetitions: 1,
    })
    expect(result.interval).toBe(6)
    expect(result.repetitions).toBe(2)
  })

  it('rating 2 on subsequent review multiplies interval by ease factor', () => {
    const result = computeSM2({
      rating: 2,
      previousInterval: 6,
      previousEaseFactor: 2.5,
      previousRepetitions: 2,
    })
    expect(result.interval).toBe(15) // 6 * 2.5 = 15
    expect(result.repetitions).toBe(3)
  })

  it('rating 3 (easy) gets 1.3x multiplier', () => {
    const result = computeSM2({
      rating: 3,
      previousInterval: 6,
      previousEaseFactor: 2.5,
      previousRepetitions: 2,
    })
    expect(result.interval).toBe(20) // 6 * 2.5 * 1.3 ≈ 19.5 → 20
  })

  it('rating 3 increases ease factor by 0.10', () => {
    const result = computeSM2({
      rating: 3,
      previousInterval: 6,
      previousEaseFactor: 2.5,
      previousRepetitions: 2,
    })
    expect(result.easeFactor).toBeCloseTo(2.6)
  })

  it('ease factor never falls below minimum of 1.3', () => {
    const result = computeSM2({
      rating: 0,
      previousInterval: 10,
      previousEaseFactor: 1.35,
      previousRepetitions: 5,
    })
    expect(result.easeFactor).toBeGreaterThanOrEqual(1.3)
  })

  it('initialSM2State returns correct defaults', () => {
    const state = initialSM2State()
    expect(state.interval).toBe(0)
    expect(state.easeFactor).toBe(2.5)
    expect(state.repetitions).toBe(0)
  })

  it('nextReviewAt is in the future', () => {
    const before = Date.now()
    const result = computeSM2({
      rating: 2,
      previousInterval: 1,
      previousEaseFactor: 2.5,
      previousRepetitions: 1,
    })
    expect(result.nextReviewAt).toBeGreaterThan(before)
  })
})
