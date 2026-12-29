import { naiveSearch, useSearch } from './search.js'
import { replay, spinner } from './scenario.js'

for (const overlap of [false, true]) {
  const label = overlap ? 'A then B, A finishes last' : 'A only'
  console.log(`${label} | naive: ${await replay(naiveSearch, overlap)} | guarded: ${await replay(useSearch, overlap)}`)
}
console.log(`B still pending | naive spinner: ${await spinner(naiveSearch)} | guarded spinner: ${await spinner(useSearch)}`)
