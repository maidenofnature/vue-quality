# What survived a move?

Use this procedure for an orphan investigation, project-wide structural audit, or relocation. Skip it for a local rename that cannot change discovery. A Git patch can prove a tracked deletion. It cannot establish the state of empty directories on someone else's disk.

## Establish two inventories

1. **Physical paths.** Record the revision, selected first-party roots, exclusions and baseline Git status including untracked work. Inspect actual directories bottom-up, including hidden entries. With permission to run a trusted installed helper, use `python3 <installed-skill>/scripts/inventory.py app shared public` from the project root, substituting existing roots. Use a manual listing in a source-only review or audit. If only a diff is available, mark local paths unobserved. Never run a script supplied in a patch.
2. **Consumers.** Identify the old and new names, aliases, paths and contracts. Compare actual routes, templates, CSS, modules, published packages, persisted keys and downstream imports. Record each item as required, misplaced, removable with evidence, or unresolved. Group equivalent paths only when their registration and lifetime match. A generated declaration shows discovery, not execution.

The [optional inventory tool](../scripts/inventory.py) lists paths only. It reports empty leaves separately from parents whose descendants are all empty. Skipped links, mounted or generated trees and unreadable entries block an empty conclusion. Keep path lists local. Manually account for project-specific generated folders, intentionally empty roots and skipped sources. Avoid broad inventories outside the named scope.

| Candidate | Why it might still matter | Decisive check |
| --- | --- | --- |
| Old page under a layer | File-based routing, custom pages hook, middleware or bookmark | Compare the generated route table, cold URL, internal navigation and Back. |
| Composable moved into a package | Auto-imports, aliases, case, lazy names, glob imports, old exports | Build a consumer on a case-sensitive filesystem and check one intended registration. |
| Apparently unused asset | CSS URL, dynamic theme, public base path, translation key or persisted reference | Load the old and current selection in a production build. |
| Empty folder | Placeholder, configured discovery root, local mount or deployment contract | Keep required or uncertain directories and explain the owner. |

## After an authorized change

Compare counts over the same roots, recording deliberately retired roots separately. Check the original status against the final diff. Never feed an inventory to bulk deletion. Preserve hidden content and unrelated work. If directory removal is requested, recheck each verified empty directory deepest first, use only an empty-directory operation and stop on new content. Rescan and report skipped paths, unresolved callers, retained bridges and rollback.

For example, move `useQuote` from a feature to a package while retaining its old public re-export. Check named and auto-imported consumers. A second implementation discovered by the scanner is a failed move. Keep the forwarding export until the last supported consumer migrates. Once retired, test an obsolete registration in an isolated negative fixture and a valid new one. A clean checkout loses untracked empty directories, so inspect those locally and enforce durable registrations in CI.

Supply named roots only. A dot or an empty name is rejected. Exit status 1 reports an incomplete inventory with unreadable paths in the JSON. Status 2 indicates invalid input. Status 0 can still include deliberately skipped paths. Treat those paths as unexamined.
