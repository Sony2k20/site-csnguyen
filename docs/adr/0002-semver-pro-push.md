# SemVer-Versionen automatisch pro Push

Images und Deployments tragen eine SemVer-Version statt `sha-xxxxxxx`. Die CI vergibt sie bei jedem Push auf `main` selbst: Ausgangspunkt ist der letzte Git-Tag `vX.Y.Z`, standardmäßig wird die Patch-Stelle erhöht. Steht in einer Commit-Message seit dem letzten Tag `#minor`, steigt die Minor-Stelle, bei `#major` (oder `BREAKING CHANGE`) die Major-Stelle. Gibt es noch keinen Tag, gilt die Version aus `package.json` als erste.

Das Image bekommt die Tags `X.Y.Z`, `X.Y` und `latest`; ins GitOps-Repo geht immer die exakte `X.Y.Z`. Der Git-Tag wird erst nach erfolgreichem Image-Push gesetzt, damit fehlgeschlagene Builds keine Version verbrauchen. Ein Re-Run auf einem bereits getaggten Commit verwendet dessen Version wieder.

## Considered Options

- **Manuelle Git-Tags**: volle Kontrolle über jede Version, aber jedes Deployment braucht einen zusätzlichen Schritt. Abgelehnt, weil die Seite weiter bei jedem Push live gehen soll.
- **Version in `package.json` pflegen**: Version im Code sichtbar, aber jede Änderung braucht einen Bump-Commit und vergessene Bumps blockieren das Deployment.

## Consequences

- `package.json`-`version` ist nur der Startwert; maßgeblich sind die Git-Tags.
- Der Workflow braucht `contents: write`, um Tags zu pushen.
