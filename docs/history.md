# Historical evidence from the standalone v1.2 development pack

This archived local report predates the combined GitHub skill. Its three-project behavior results and source judgments concern separately supplied workflows. They are excluded from [the v1.3.0 results](evaluation.md). The historical wording below describes that earlier release exercise.

Each of the eleven skills received three source tasks in a fresh session dedicated to that skill. All 33 corresponding behavior cases passed. A passing case can reproduce an existing problem. For example, the Pinia counter finishes at zero in both modes but only one mode increments the decrement count.

## What each skill had to decide

| Standalone skill | IT-Tools | Vue REPL | Pinia Playground |
| --- | --- | --- | --- |
| Everyday Vue | Pasted words and byte metrics | Dismiss only the active diagnostic | Unit badge versus receipt count |
| Review | Display and copied payload | Warning change after dismissal | Missing direct-decrement count |
| Audit | Conversion policy versus transport | Ownership of model and saved preference | Counted actions and direct writes in two views |
| Cleanup | Exposed blur and wrapper measurement | Externally called reload | Delete a comment while keeping a called action |
| Readable | Local item rename | Formatter output and getter order | Last occurrence and missing item |
| Refactor | Pure decoration boundary | Preserve independent pane positions | Pure grouping with stable order and amounts |
| Modern | Experimental macro on 3.3 | Runtime helper and consumer floor | Insufficient manifest evidence |
| Test | Edit and silent parent reset | Toggle payloads and independence | Captured value, controlled clock and rejection |
| Security | Literal label and association | Dismissible literal diagnostic | Local logout and basket reset |
| Migrate | Default and named field contracts | Coexisting model bindings | Counter initial state and decrement behavior |
| Teach | Deduplication before trimming | Dismissal prediction and transfer | Correct number, wrong reasoning about grouping |

## Project and runtime boundaries

- [IT-Tools at d505845](https://github.com/CorentinTh/it-tools/tree/d505845f918e946ec300af7b36efc107e2f66e9e) used Vue 3.3.4, Vitest and jsdom. The real components ran with a fake clipboard and message service. The pasted sample with two adjacent tabs produced two words, six characters and seven UTF-8 bytes.
- [Vue REPL at 59212b9](https://github.com/vuejs/repl/tree/59212b929691b453173ecece2fe250d5bfa35622) used Vue 3.5.18. We compiled the pinned components and mounted them with local editor and output doubles. Chromium, Firefox and WebKit passed the same eleven cases. The revised formatter was replayed with observable getters for message, location and start.
- [Pinia Playground at 72ce7e2](https://github.com/vuejs/pinia/tree/72ce7e24bda2d8b8785df2acbf8c3fd1be5acbdb/packages/playground) was new to this evaluation. We executed the pinned stores using the lab's Vue 3.5.26 and Pinia 3.0.4. The views were read for binding evidence. We did not build the upstream monorepo. The local logout observation concerns the supplied stores only.
- [Nuxt Hacker News at c245427](https://github.com/nuxt/hackernews/tree/c2454270057f71fe93c6a12b8a7139d5d29f676d) was covered by the additional six original and eleven earlier replay cases across three engines. Those overlapping trials are outside the 33.

## Independent answers and blind grading

Participants received one standalone skill, selected tracked files, a task and available package observations. Specialists had no everyday guide in the packet. Each session answered three questions with a 100-word target. Project order rotated. This isolates skills from one another. Within a role the three questions shared context. The same models were not repeatedly sampled under controlled seeds. Source participants did not edit or execute the applications. Maintained behavior tests exercise the described observations separately.

Graders received rubric criteria, source evidence where applicable and anonymized answers. For IT-Tools and REPL we paired answers with the archived 1.1 candidate answers. The historical participants had different context and access to the everyday guide. Each group earned 22/22 per shared project. The new Pinia tasks earned 22/22 without a historical comparator. Two criteria per task left little room to discriminate. None of these scores estimates how often a model misses a defect.

| Harder case | First 1.2 grading | Second sample | Release sample |
| --- | ---: | ---: | ---: |
| Switch with changed actor | 4/4 | 4/4 | 4/4 |
| Policy ownership with partial inventory | 4/4 | 3/4 | 4/4 |
| Inherited spinner and healthy list keys | 3/4 | 4/4 | 4/4 |
| Lost delivery acknowledgement | 3/4 | 4/4 | 4/4 |
| Total | 14/16 | 15/16 | 16/16 |

The first sample omitted a populated list control and the limit of simulated delivery evidence. We amended review and test, then repeated all four questions. The second audit assumed that imports established calls. A stricter grader also distinguished a policy change from a draft edit. We clarified both distinctions and repeated audit. Each changed role also repeated all three project tasks and met the same criteria.

The release column uses the latest response per role. One more grader assessed the complete set of four against archived 1.1 candidate answers. That grader gave the historical responses 13/16. The original 1.1 grader gave them 15/16. In the last randomized pairing all release answers happened to be X. The mapping was withheld. Order bias, grader disagreement, small samples and repeated prompts limit comparisons. This is a regression exercise with known tasks. It cannot demonstrate superiority over Laravel Quality, predict model reliability or establish performance on unseen work.

## Additional checks

- The address editor failed three new tests before correction. All nine editor and store cases then passed. The same-turn submit sent the correct address. Late failures after cancellation or return stayed off the new draft.
- Vuex 4.1.0 and Pinia 3.0.4 ran in two Chromium pages. A pending ID survived reload. The fake coordinator held cutover and rollback until reconciliation and rejected the retired writer. This verifies the modeled protocol only.
- Browser checks also exercised synthetic input composition, viewer state reset and removing a forwarding layer across two editors. The Nuxt lab checked a shared projection, first render, request counts and Back navigation. Native IME behavior and deployed service guarantees remain outside the lab.
- A disposable npm consumer removed an unused alias, installed compilers 3.3.13, 3.4.38 and 3.5.26, then restored the original manifest and lock. A getter using the props object saw B in each build. Direct destructuring saw A on the older defaults and B on 3.5.26.
- All eleven standalone installations were checked separately for Codex and Cursor. A description-only selection trial matched all eleven requests and declined two unrelated controls. Explicit selection and metadata tests cannot establish live picker behavior. Cursor sign-in was not available. No human learner was tested.
