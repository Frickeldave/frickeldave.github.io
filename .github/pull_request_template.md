## Zusammenfassung

Closes #

Was ändert sich und warum? Ein bis zwei Sätze reichen – die Begründung gehört ins verlinkte Issue.

## Version und Changelog

- [ ] Base-Branch ist `main`.
- [ ] `CHANGELOG.md` hat einen Eintrag unter `## [Unreleased]` im Keep-a-Changelog-Format (`Added`,
      `Changed`, `Fixed`, `Removed`, `Security`), der das Issue als `(#123)` referenziert. Pflicht für
      jeden PR, der Code oder die Site ändert.
- [ ] Bei einer Versionserhöhung wurde `npm run versionbump` ausgeführt und ein eigener
      `## [x.y.z]`-Abschnitt in `CHANGELOG.md` angelegt. Dieser Abschnitt ist für das anschließende
      Release erforderlich.

## Review

- [ ] `fd-ci` ist grün (Lint, Format, Prosa über Vale, 3D-Smoke-Test, e2e) – der Workflow läuft auf
      PRs gegen `main`.
- [ ] Squad-Review ist dort erfolgt, wo `.squad/routing.md` es verlangt; Tony ist der finale Approver.
- [ ] Squash-Merge nach `main`, und zwar erst nach ausdrücklichem Go eines Menschen.
- [ ] Nach dem Merge sind `fd-ci` und `fd-deploy-prd` für den Merge-Commit grün; ein manueller Dispatch ist nur für einen Retry nötig.
