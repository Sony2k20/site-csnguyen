# Design-Brief csnguyen.de

Stand: 01.12.2026. Begriffe siehe [GLOSSARY.md](../GLOSSARY.md), Technikwahl siehe [ADR 0001](adr/0001-astro-statt-nextjs.md).

**Das Design startet auf einer grünen Wiese.** Alle bisherigen Entwürfe (A–C, Stimmungen, Konzepte, Varianten, Ideen, Verfeinerungen) sind verworfen und gelöscht. Offen sind damit: Charakter, Farbe, Typografie, Aufbau, Bildsprache und Bewegung.

## Was weiter gilt (keine Designfragen)

### Zielgruppe und Auftritt

- Vor allem potenzielle **Kunden** für Projekte, an zweiter Stelle Recruiter. Kein Blog vorerst.
- Auftritt unter dem echten Namen **„Cong Son Nguyen“**. „DevSon“ entfällt.
- Drei Focus Areas: Software Engineering, Platform & DevOps, Applied AI.

### Sprache

- Deutsch unter `/`, Englisch unter `/en/`.
- Umschalter im Header führt zur gleichen Seite in der anderen Sprache.
- Keine automatische Weiterleitung nach Browsersprache.

### Seiten

- Start: Hero, Focus Areas, ausgewählte Projects, kurzes Über-mich, Kontakt-Aufruf.
- Projekte: Übersicht und eine Detailseite pro Project (Ausgangslage → Lösung → Ergebnis).
- Über mich: mit Lebenslauf als Zeitleiste und PDF-Download.
- Impressum und Datenschutz (Pflicht).
- Kontakt per E-Mail-Link, kein Formular.

### Technik

- Astro mit GSAP und Lenis, statisch auf nginx ([ADR 0001](adr/0001-astro-statt-nextjs.md)).
- Schriften frei und selbst gehostet, kein Google-Fonts-CDN (Datenschutz).
- Bilder später ebenfalls selbst gehostet, nicht von fremden CDNs laden.

## Design

Noch nichts entschieden.
