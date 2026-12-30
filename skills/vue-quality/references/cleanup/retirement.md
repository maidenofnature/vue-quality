# Retire an asset or package

## Trace a dynamic theme

A legacy icon has no import. A card constructs `/badges/${theme}.svg`. The current picker offers only light and dark. Persisted preferences still include sepia. Preserve sepia.svg until a migration or fallback handles the old key. Check theme CSS URLs, web manifests, service-worker precache lists, public base paths, content metadata and package exports. Compare old bookmarks and a fresh profile against a production build. An HTTP success alone may be the SPA shell. Verify the asset type and rendered icon.

## Split removal into reversible steps

1. Map logical name to generated and source paths. Record which plugin or generator owns each artifact. Regenerate in an isolated output directory when authorized. Never repair a generated declaration by hand. Compare route names and case on a case-sensitive target.
2. Remove an unused direct binding separately from a package. A plugin registering a directive, a type re-export or a CSS processor can keep the dependency live. Check every workspace, build mode and published declaration before editing manifests.
3. Example with npm workspace web — After confirming no indirect consumers, use the project's removal command such as `npm uninstall --workspace web old-formatter` only with dependency changes authorized. Inspect the manifest and lock diff. Restore unrelated churn. Reinstall from the lock in a clean fixture, build the consuming app, load a lazy page and type-check the packed library in an independent consumer.
4. Make a negative fixture retain a stale import to show the check actually fails. Then verify an intentional compatibility re-export. If a consumer fails, restore the binding, manifest and lock together and rerun the same observation. Record remaining transitive installations separately.

An incomplete scan leaves ownership undecided. A successful scan still needs consumer evidence. Report named roots, ignored generated files, inaccessible paths, removals and retained exceptions separately.

## Preserve consumers created by Vue and its plugins

A stylesheet can contain `.fade-enter-from`, `.fade-leave-active` or `.rows-move` without a literal class binding. Resolve Transition and TransitionGroup names, including computed names, custom class props, CSS modules and theme selectors. Compare entering, leaving, reversing an unfinished transition, and reordering keyed rows. Check reduced-motion behavior separately. A list stub that completes transitions immediately cannot establish the visual result. [Transition classes](https://vuejs.org/guide/built-ins/transition.html#transition-classes)

Before deleting a plugin with no direct imports, find Nuxt plugin discovery, client/server suffixes, plugin dependencies, `app.use`, global directives, component registrations, provided services and type augmentation. Compare a cold server render and a lazy client navigation using a real consumer. In a disposable variant remove the registration and expect a specific missing provider or directive, then restore it. Retain the plugin if a generated registration or external consumer is unresolved.
