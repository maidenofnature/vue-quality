# Prediction exercises

Choose one exercise at a time. Ask for the prediction, reasoning and one observable assertion before supplying a hint.

1. An editor row keeps a private draft. Type in the first row, reverse two rows keyed by position, then sort back. Where does the draft appear after each step? What changes if the record is filtered out entirely?
2. A component starts request A and then B. Results check a request counter. The finally block always clears pending. What can the user see while B is still running? What if A rejects last?
3. A library supports Vue 3.3 and 3.5. Its setup block reads a destructured prop in a computed getter. Predict a second parent update under each default compiler. What changes if the getter receives a plain scalar?

## Foundation

4. A disabled submit control receives a visible translated label. Which two observations decide whether it is usable after saving ends? Change the input from pointer to keyboard.
5. The parent resets amount to zero after a child edit. Which component owns the change and how many updates should the child send? Change zero to an empty draft.

## Applied

6. Two panels destructure the same Pinia counter differently. One reads the store property directly in render and one stores the plain value at setup. Predict their text after increment. Try a ref instead.
7. A route changes from item A to B while the page instance survives. What does a mount-only fetch display? Introduce a late A response.
8. A mock checks that a Save button emitted a click. A parent says it submitted twice. Which test would settle the dispute? Change the wrapper's declared emits.
9. Two editors compute the same fee. Should they share a composable, a pure function or a store? Change the business policy for just one.

## Advanced

10. Two Nuxt readers use the same key with different projections. Which part of the evidence is missing if both are correct on first render? Refresh one and change viewer.
11. The server renders a native input. Hydration leaves identical HTML, yet the user's selection disappears. What would distinguish replacement from an update? Repeat with a changed key.
12. The product requests a payment failure exercise and the harness only simulates the transport. Which guarantees are observable? What changes if the first request commits and loses its response?

## Nuxt and advanced Vue

13. A page and sidebar read the same book with one key. The sidebar introduces a title-only transform. What can change when it refreshes? Change locale without reloading.
14. Middleware reads a next page ID through a helper using useRoute. The outgoing page is 7 and the requested page is 8. Which input belongs to the guard? Try a redirect back to 7.
15. A grid uses the first template ref to focus the first visible record. Reverse two rows and then filter one out. How would you make the intended focus observable?
16. A watcher reads an array-valued prop through a getter. Predict which callbacks run for replacement, push and an item label edit on Vue 3.5 with deep 1. Would a price total be safe with this setup?
