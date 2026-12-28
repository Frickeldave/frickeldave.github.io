---
name: "git-workflow"
description: "Main-basierter Issue-Branch-Workflow mit Draft-PRs und Push-Produktions-Deployment"
domain: "version-control"
confidence: "high"
source: "team-decision"
---

## Context

All feature work starts from `main`, and all pull requests target `main`. `fd-ci` checks pushes and pull requests on `main`. Every push to `main` also starts `fd-deploy-prd.yml`, which waits for the CI run with the same SHA; manual dispatch remains available for retries.

## Branch Naming Convention

Issue branches MUST use `<type>/issue-<number>-<kebab-case-slug>` with a type accepted by `.husky/pre-push-validate.js`, for example:

- `feat/issue-195-fix-version-stamp-bug`
- `fix/issue-42-add-profile-api`
- `docs/issue-57-update-guide`

The `squad/` prefix is not accepted by the repository hook.

## Workflow for Issue Work

1. **Start from main:**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/issue-{number}-{slug}
   ```

   Prefer `npm run start-work -- IS_{number}` when the Squad issue gates and worktree automation are required.

2. **Mark issue in-progress:**
   ```bash
   gh issue edit {number} --add-label "status:in-progress"
   ```

3. **Create a draft PR targeting main.** Write the title and body to files first:
   ```bash
   gh pr create --base main --draft --title "$(cat /tmp/pr-title.txt)" --body-file /tmp/pr-body.md
   ```

4. **Do the work.** Make focused changes, write tests, and use Conventional Commits with the issue reference.

5. **Push and mark ready:**
   ```bash
   git push -u origin feat/issue-{number}-{slug}
   gh pr ready
   ```

6. **After the PR is merged:**
   ```bash
   git checkout main
   git pull origin main
   git branch -d feat/issue-{number}-{slug}
   git push origin --delete feat/issue-{number}-{slug}
   ```

## Parallel Multi-Issue Work

Use a separate worktree per issue, all based on `origin/main`:

```bash
git fetch origin main
git worktree add ../repo-195 -b feat/issue-195-fix-stamp-bug origin/main
git worktree add ../repo-193 -b fix/issue-193-refactor-loader origin/main
```

Each worktree has its own working directory and index while sharing the same Git object store. Stage only intended files and create every PR against `main`.

After the corresponding PR is merged:

```bash
git worktree remove ../repo-195
git worktree prune
git branch -d feat/issue-195-fix-stamp-bug
git push origin --delete feat/issue-195-fix-stamp-bug
```

## Production Deployment

Merging a PR into `main` starts CI and the production workflow automatically. The deployment waits for the `fd-ci` run with the same commit SHA, validates the version and CHANGELOG, deploys GitHub Pages, and creates a tag and stable release only when the version is newer than the latest stable release.

For a manual retry, the existing dispatch path remains available:

```bash
gh workflow run fd-deploy-prd.yml --ref main
```

## Anti-Patterns

- ❌ Non-conforming branch names or the `squad/` prefix
- ❌ Committing directly to main instead of using the required review flow
- ❌ Dispatching a duplicate CI run for a push-triggered deployment
- ❌ Switching branches in the main clone while worktrees are active
- ❌ Leaving stale worktrees after PR merge
