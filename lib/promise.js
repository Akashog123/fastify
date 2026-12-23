'use strict'

const { kTestInternals } = require('./symbols')

function withResolvers () {
  let resolve
  let reject
  const promise = new Promise((_resolve, _reject) => {
    resolve = _resolve
    reject = _reject
  })
  return { promise, resolve, reject }
}

module.exports = {
  withResolvers: typeof Promise.withResolvers === 'function'
    ? Promise.withResolvers.bind(Promise)
    : withResolvers
}
module.exports[kTestInternals] = { withResolvers }
