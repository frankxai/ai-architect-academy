import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readJsonObject } from './body.ts'

const post = (body: string) => new Request('http://localhost/api/waitlist', { method: 'POST', body })

test('a body that is not a JSON object reads as an empty object, so the route answers 404 instead of 500', async () => {
  for (const body of ['null', '[]', '1', '"text"', '{broken', '']) {
    assert.deepEqual(await readJsonObject(post(body)), {}, body)
  }
})

test('a JSON object passes through unchanged', async () => {
  assert.deepEqual(await readJsonObject(post('{"productId":"x"}')), { productId: 'x' })
})
