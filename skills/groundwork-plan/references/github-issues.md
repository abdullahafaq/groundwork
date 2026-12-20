# Creating GitHub issues (only after a clear yes)

1. Check the basics and stop with a plain explanation if any fails: `gh auth status` (signed in) and `git remote -v` (a GitHub remote exists). If `gh` is not installed, link https://cli.github.com and note the roadmap works fine without it. Never create a repository or push as part of this step.
2. Show exactly what will be created (number of labels, milestones, issues) and confirm once more.
3. Labels, with `--force` so reruns update them:
   `gh label create "type:feature" --color 1D76DB --description "New user-facing behaviour" --force`
4. Milestones. There is no `gh milestone` command, so use the API, and skip any that already exist (`gh api repos/{owner}/{repo}/milestones --jq '.[].title'`):
   `gh api repos/{owner}/{repo}/milestones -f title="M0 Walking skeleton" -f description="<goal>"`
5. One issue per task. Write each body to a file in a temporary folder (`tmp="$(mktemp -d)"`) to keep the Markdown intact. The body is the task block: Goal, Context, Constraints, Done when, and what it serves. Before creating, check for the same title (`gh issue list --search "M0.1 in:title"`) so a rerun does not duplicate.
   `gh issue create --title "M0.1 Connect the repo to the host" --body-file "$tmp/m0-1.md" --label "type:chore" --milestone "M0 Walking skeleton"`
6. Write each issue number next to its task in the roadmap and report the URLs.
