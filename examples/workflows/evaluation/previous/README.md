# Archived run · ca81ac2b

The previous local v1.3.0 candidate is preserved here for comparison. [Its record](record.json) uses the paths as they existed at commit `d8ceb0c8944564bbd589add6ba999660c758858e`. The current checkout contains different runner and skill files. The [file list](skill-files.json) identifies the older package to the installer for rollback. It is never accepted as current by the replay runner.

Use the [current procedure](../current/) for new work. To verify the original run in a clone containing its commit, use a separate directory.

```sh
(
  set -eu
  original=d8ceb0c8944564bbd589add6ba999660c758858e
  base_dir="$(mktemp -d)"
  git archive --format=tar --output="$base_dir/base.tar" "$original"
  tar -xf "$base_dir/base.tar" -C "$base_dir"
  cd "$base_dir"
  python3 scripts/verify_current.py
)
```

The previous run scored 88/88 on the [four-project replay](replay.json) and 42/44 on [the comparison](challenge.json). The two missing assertions concerned an empty value set by a parent and the scroll call's exact options. The new guidance targets those known cases, so improvements on those questions are regression evidence only.
