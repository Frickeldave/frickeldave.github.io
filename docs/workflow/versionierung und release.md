# Versionierung und Release

## Versionsquelle

`version` in `package.json` ist die einzige Versionsquelle und hat das Format `X.Y.Z`.
Der Footer der Website zeigt die Version des jeweils gebauten Stands.

Eine neue Version wird mit `npm run versionbump` angelegt. Das Skript aktualisiert
`package.json` und `package-lock.json` und verschiebt die Einträge aus `Unreleased`
in einen neuen Abschnitt `## [x.y.z]` in `CHANGELOG.md`:

```bash
npm run versionbump -- 1.0.7
```

## Branches und CI

Neue Issue-Branches basieren auf `main`; Pull Requests zielen ebenfalls auf `main`.
`fd-ci` läuft bei Pushes auf `main`, bei Pull Requests gegen `main` und manuell.
Er enthält Lint, Format, Prosa, den 3D-Smoke-Test und die e2e-Tests.

Die früheren Dev-Releases, das Release-Label-Gate und die Promotion von `dev` nach
`main` sind entfallen. Auch der lokale Pre-Push-Hook prüft nur noch den Branch-Namen.

## Produktiv-Deployment

Das Deployment wird manuell für `main` gestartet:

```bash
gh workflow run fd-deploy-prd.yml --ref main
```

Der Workflow führt diese Schritte aus:

1. `fd-ci` wird auf `main` gestartet; der Deploy wartet auf einen erfolgreichen Lauf.
2. Die Version aus `package.json` wird mit dem neuesten stabilen GitHub-Release
   verglichen.
3. Ist die Version höher, muss ein passender Abschnitt in `CHANGELOG.md` vorhanden sein.
4. Die Website wird aus `main` gebaut und auf GitHub Pages veröffentlicht.
5. Nur bei einer höheren Version werden anschließend Tag `v<version>` und stabiles
   GitHub-Release erstellt.

Ein Lauf mit gleicher oder älterer Version deployt ohne neuen Tag und ohne Release.
Für einen Retry wird derselbe Workflow erneut gestartet; ein separater `force_deploy`-
Schalter ist nicht mehr nötig.

Ein Dry Run prüft Versionsstand und CHANGELOG, ohne CI, Deployment, Tag oder Release
auszulösen:

```bash
gh workflow run fd-deploy-prd.yml --ref main -f dry_run=true
```

## Podcast-Sync

`fd-podcast-update` vergleicht den RSS-Feed weiterhin mit `main`. Neue Episoden werden
nach der Metadatengenerierung direkt auf `main` committed; ein zweiter Dev-Branch und
das Kopieren der Episodendatei zwischen Branches entfallen. Der anschließende
`deploy-main`-Job baut und veröffentlicht `main`. Geplante Läufe und manuelle Läufe
ohne `dryRun` deployen; `dryRun=true` validiert nur.

## Developer-Maschinen

`fd-bootstrap` wird ausschließlich manuell über `workflow_dispatch` gestartet. Pushes
auf Branches lösen weder Image-Builds noch Änderungen an Developer-Maschinen aus.

## Rollback

Ein fehlerhafter Stand auf `main` wird mit einem normalen Revert-Commit zurückgenommen.
Danach wird `fd-deploy-prd.yml` erneut manuell gestartet. Bei einem Merge-Commit ist
die erste Elternseite auszuwählen:

```bash
git revert -m 1 <merge-commit>
```
