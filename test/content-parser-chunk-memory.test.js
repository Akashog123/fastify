'use strict'

const assert = require('node:assert/strict')
const { Readable } = require('node:stream')
const { test } = require('node:test')

const Fastify = require('..')

test('body reassembled from coalesced batches of one-byte chunks', async t => {
  // Node.js may deliver several chunks of a chunked request in a single 'data'
  // event, so the number of events seen by the body reader depends on the
  // runtime. A preParsing stream emits exactly one event per chunk.
  async function send (length) {
    const app = Fastify()
    t.after(() => app.close())

    const payload = JSON.stringify({ p: 'a'.repeat(length - 8) })
    assert.equal(payload.length, length)

    app.addHook('preParsing', async (request, reply, body) => {
      body.resume()
      return Readable.from(Array.from(Buffer.from(payload), byte => Buffer.from([byte])), { objectMode: false })
    })
    app.post('/json', async req => ({ length: req.body.p.length }))

    const res = await app.inject({
      method: 'POST',
      url: '/json',
      headers: { 'content-type': 'application/json' },
      body: payload
    })
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.json(), { length: length - 8 })
  }

  // 256 chunks are coalesced into a single Buffer and nothing is left over
  // when the body ends.
  await send(256)
  // 300 chunks leave 44 of them pending after the first coalesced batch.
  await send(300)
})
