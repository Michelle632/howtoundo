# Contributing

The most useful thing you can add is a recipe: one YAML file that says how to undo one command.

## Add a recipe

1. Pick a command from [WANTED.md](WANTED.md), or any other command you know well.
2. Create `recipes/<tool>/<name>.yaml`. You can do this on the GitHub website.
3. Try the undo yourself.
4. Open a pull request. The checks tell you if something is missing.

To run the checks on your computer, use Node.js 20 or newer. On Windows, run them in Git Bash:

```sh
npm install
npm test
node bin/howtoundo.js <your command>
```

`npm test` runs the proof scripts in `recipes/`. They work in temporary folders, but they are shell scripts, so read them before you run someone else's branch.

## Fields

| Field | Required | Meaning |
| --- | --- | --- |
| `command` | yes | The tool and its subcommands, such as `git stash drop` |
| `what` | yes | One sentence on what the command did |
| `undo` | yes | `full`, `partial` or `none` |
| `steps` | yes | A list of `run` (a command) and `why` (what it is for) |
| `source` | yes | A link to official documentation |
| `examples` | yes | Command lines that must match this recipe. These are tests |
| `caveat` | unless `full` | What is lost, or when the steps do not apply |
| `next_time` | no | A safer habit |
| `args` | no | Names for the arguments, such as `[remote, branch]`. Add `...` to a name that takes several |
| `flags` | no | Flags that must be present. `-f\|--force` means either one |
| `not_flags` | no | Flags that must be absent |
| `not_args` | no | Words that must not come next. `git stash` uses this to skip `git stash list` |
| `value_flags` | no | Flags followed by a value, such as `-m` in `git commit -m "text"` |
| `not_examples` | no | Command lines that must not match |
| `proof` | no | A script that proves the undo works |

In a step, `{branch}` is replaced by what the user typed. Write `<sha>` for something they have to find out themselves.

If several recipes match, the one with more subcommands wins, then the one with more flags.

A `recipes/<tool>/_tool.yaml` file can hold settings for a whole tool, such as other names for it (`aliases`). See `recipes/apt/_tool.yaml` and `recipes/git/_tool.yaml`.

## Proofs

A proof is a small test that runs the command and its undo for real. Please add one whenever it is possible:

```yaml
examples:
  - git mv old.txt new.txt
proof:
  setup: git init -q; echo a > old.txt; git add .; git commit -qm first
  check: test -e old.txt
```

The test runs `setup`, then the first example, then the steps, then `check`. The check has to fail before the undo and pass after it.

A proof can also have these fields:

| Field | Meaning |
| --- | --- |
| `steps` | Which steps to run, such as `[2]`, if they do not all apply |
| `run` | The command to run, if the first example does not suit a test |
| `fill` | For each `<placeholder>` in the steps, a command that prints its value |
| `input` | What to answer when a command asks a question. The default is `y` |
| `windows` | Set it to `false` if the proof cannot work in Git Bash on Windows, for example because of file permissions |
| `needs` | `network`, `sudo`, `systemd`, `docker`, `kubectl`, `terraform` or `brew` |

Proofs with `needs` are skipped by `npm test`, because they change the machine or use the network. Our checks on GitHub run them. To run them yourself, use a throwaway machine: `npm run prove -- --with docker`.

## What makes a good recipe

- **Do no more damage.** The reader has just made a mistake. Prefer steps that refuse to overwrite things, such as `git reset --keep`, and put the safest step first.
- **Be honest.** If data is gone, use `none` and say so. A wrong "yes" is worse than no recipe.
- **Use plain words.** Write short sentences that a beginner can follow.

AI tools are fine to use, but run the undo yourself before you open the pull request, and say in it how you tested.

## Change the code

`src/engine.js` finds the recipe, and the website runs the same file. `bin/` holds the command-line tool, `site/` the website and `scripts/` the checks. Please open an issue before a large change.
