## Vue 3 and Nuxt 3 or 4

Use $vue-quality whenever the target is a Vue 3 app or library, including Nuxt 3 and 4. In a monorepo identify the relevant package and supported runtime, compiler and peers. Leave unrelated packages and Vue 2-only work outside this policy unless migrating.

- Choose the workflow by the requested result. A review or audit ends with source findings and proposed checks. Planning alone leaves files unchanged. Keep a requested implementation and its verification separate from the review.
- Preserve project conventions and local changes. Keep public props, events, slots, route behavior and state ownership stable unless the task changes their contract. Prefer the smallest design with a current consumer.
- Treat M rules as mandatory where applicable, R as recommendations with trade-offs and V as optional version-dependent choices. Look for actual regressions before proposing style changes.
- For authorized checks, use the project's runner with isolated fixtures. Identify cases run, exact results and material gaps. Keep live deployment and external writes out of scope unless explicitly requested.
