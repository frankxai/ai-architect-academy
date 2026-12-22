import { test } from 'node:test'
import assert from 'node:assert/strict'
import { publicState } from './handler.ts'
import type { ProductConfig } from './handler.ts'

const mockProduct: ProductConfig = {
  id: 'test-product',
  stage: 'concept',
  waitlist: { enabled: true, publicCountThreshold: 100, foundingCohort: 50 }
}

// Seats only show once the count does, so the seat arithmetic needs a threshold below the cohort.
const openProduct: ProductConfig = {
  ...mockProduct,
  waitlist: { enabled: true, publicCountThreshold: 10, foundingCohort: 50 }
}

test('publicState withholds the count, the raw count and the seats if below threshold', () => {
  const state = publicState(mockProduct, 99)
  assert.equal(state.publicCount, null)
  assert.equal(state.count, null)
  assert.equal(state.foundingSeatsLeft, null)
})

test('publicState exposes publicCount if at threshold', () => {
  const state = publicState(mockProduct, 100)
  assert.equal(state.publicCount, 100)
})

test('publicState exposes publicCount if above threshold', () => {
  const state = publicState(mockProduct, 150)
  assert.equal(state.publicCount, 150)
})

test('publicState calculates foundingSeatsLeft correctly when below cohort limit', () => {
  const state = publicState(openProduct, 30)
  assert.equal(state.foundingSeatsLeft, 20)
})

test('publicState calculates foundingSeatsLeft correctly when at cohort limit', () => {
  const state = publicState(openProduct, 50)
  assert.equal(state.foundingSeatsLeft, 0)
})

test('publicState calculates foundingSeatsLeft correctly when above cohort limit', () => {
  const state = publicState(openProduct, 70)
  assert.equal(state.foundingSeatsLeft, 0)
})
