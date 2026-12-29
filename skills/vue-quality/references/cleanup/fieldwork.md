# Prove a removal is safe

## Identify hidden consumers

| Candidate | Check before removal | Evidence that blocks deletion |
| --- | --- | --- |
| Exposed method | Parent refs, wrappers, public types and package consumers | A call through a template ref or documented external surface |
| Unused import | Plugins, global styles, polyfills, custom element registration | Import-time behavior needed by the app |
| Unused view | Route factories, filesystem routing, import globs and CMS mappings | A matching convention or generated route |
| CSS class | Bound objects, transition names, slot markup, tests and external overrides | A dynamic class or documented selector |
| Comment | Type directives, lint exceptions, bundler annotations and license text | Tooling behavior or a non-obvious compatibility reason |
| Store property | Persistence, hydration, devtools and cross-package selectors | An old saved shape that still needs migration |

A text search is evidence about literal references in the files searched. It cannot resolve runtime strings by itself. Name what remains uncertain and retain the candidate when that uncertainty affects users.

## Remove mirrored state deliberately

Suppose a component has a watcher that assigns `fullName.value` every time either name changes. A computed replacement works when the output is always derived, never edited and has no separate refresh schedule.

```js
const fullName = computed(() =>
  [props.first, props.last].filter(Boolean).join(' ')
)
```

Preserve the previous whitespace and null policy. Test empty input, an update without remounting and a value cleared by the parent. Keep a draft if users can edit the derived name independently. A debounced watcher, a post-render DOM read and an analytics event each have observable timing. Treat them separately.

## Check cleanup against build behavior

A dynamic import can contain `/* @vite-ignore */` for a URL that is resolved at runtime. Verify who supplies the URL, whether the bundler can enumerate candidates, and whether the same module loads from the built app's base path. Preserve the directive if it explains an intentional boundary.

For comments, retain why a workaround exists and its removal condition. Remove comments restating the syntax. When a formatter, generated declaration or snapshot changes, review the output independently of the source deletion.

[Vue public exposure](https://vuejs.org/api/sfc-script-setup.html#defineexpose) · [Vite glob imports](https://vite.dev/guide/features.html#glob-import)

## Classify the comment before editing it

| Action | Decision | Example |
| --- | --- | --- |
| Remove | Obvious narration, abandoned draft or history with no active use | A comment restating a ref assignment |
| Shorten or translate | Verified reason obscured by repetition or outside the requested comment language | Keep the one sentence explaining why a quote stays frozen. |
| Keep | Non-obvious ordering, active issue, expiry condition or compatibility duty | A workaround tied to a specific consumer |
| Protect or investigate | Legal, type, compiler, style discovery, build or test consumer | JSDoc generics, lint controls, source map annotations, CSS generation hints |

Follow the project's comment language. A translation request covers the requested prose. Preserve localized templates, i18n keys, message literals, example data and notices. Inspect SFC blocks with the relevant parsers for JavaScript, TypeScript, HTML and CSS, including language preprocessors. Text search yields candidates. It cannot safely rewrite embedded strings, regular expressions or mixed-language blocks. Preserve line breaks that affect parsing and whitespace between inline elements. If class scanning depends on a comment, compare generated selectors before moving the class to a supported explicit source in a separate change.

For a broad sweep, state the file set, excluded generated and vendor trees, unparsed blocks, unit of measurement and whether the same scope was compared. For example, 12 blocks across four components before and seven after leaves five removals. Report retained directives and undecidable cases separately.

## Distinguish unused imports from removable packages

Trace local reads, template usage, side effects and any return value whose producer still writes or throws. For package removal inspect every applicable workspace manifest, scripts, Vite and Nuxt integrations, type-only consumers, CI, peer requirements, plugins and runtime registration. A dependency can have no application imports and still build every SFC. A transitive lock entry may remain after removing a direct dependency. Review the intended manifest and lock change together and verify the affected build, type checks and consumer in isolation.

| Candidate | Why it might still matter | Decision evidence |
| --- | --- | --- |
| Repeated guard | State changed during an await or another caller bypasses the first guard | Preserve the second decision when timing or input differs. |
| Forwarding wrapper | Public types, inherited attributes, telemetry or compatibility | Compare consumer imports, events and error behavior before inlining. |
| Empty-looking catch | Translation, recovery, cancellation or reporting | Force rejection and compare the user-visible fallback and diagnostic count. |
| Disabled feature flag | Staged deployment or rollback | Verify both supported paths and an agreed retirement condition. |

For each candidate record remove, simplify in place, retain, or blocked. Cite the consumer or uncertainty and the smallest confirming check. Sharing two similar business rules belongs to a separately characterized refactor.

## Decide whether to remove a package

A dependency appears only in a stylesheet plugin and a public type export. An application search for imports returns nothing. Check bundler configuration, generated routes, CSS processing, CLI scripts, peer contracts, published declarations and a downstream build before deciding. Preserve a documented public extension when consumers are unknown.

For a requested package removal in an isolated copy, use the workspace's package manager with its existing lock. Review the manifest and lock together. Compare a clean production build, a fresh downstream type check and the route or CSS effect that required the package. A hoisted copy can hide a missing direct dependency. If unrelated lock entries change or the downstream check is unavailable, separate the unverified removal from safe local cleanup and preserve a way to restore both files.

## Prove a removal in both directions

For a Nuxt helper inspect configured import directories, module hooks, template references, layers, aliases, lazy component names and registries such as resolveComponent or import.meta.glob. A generated declaration can establish discovery but cannot prove a caller. Check how a runtime string is assembled. With missing layers or public consumers, retain the symbol and name the evidence needed. Never hand-edit generated output.

For an authorized local cleanup, drop a genuinely unused private import while retaining its side-effect import if initialization is required. Check one cold route and one lazy route, type generation and the production build. For an explicitly requested package removal also inspect scripts, plugins, peer ranges, workspaces and transitive resolution. Change manifest and lock together in an isolated copy. Verify a clean install and rerun the dependent behavior. Restore both if the package was supplying an undeclared peer or initialization. Leave unrelated consolidation to a refactor.
