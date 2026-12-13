// BigInt fields (matchId, steamAccountId) must serialize as strings over JSON.
// Imported for its side effect by app.ts and worker.ts so every entry point
// (API, workers, tests) gets the patch.
;(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString()
}

export {}
