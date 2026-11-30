# Design-Brief csnguyen.de

Stand: 30.11.2026. Ergebnis des Grilling-Gesprächs. Begriffe siehe [GLOSSARY.md](../GLOSSARY.md), Technikwahl siehe [ADR 0001](adr/0001-astro-statt-nextjs.md).

## Zielgruppe und Auftritt

- Vor allem potenzielle **Kunden** für Projekte, an zweiter Stelle Recruiter. Kein Blog vorerst.
- Auftritt unter dem echten Namen: Schriftzug **„Cong Son Nguyen“**. „DevSon“ entfällt.
- Drei Focus Areas: Software Engineering, Platform & DevOps, Applied AI.

## Charakter

- **Menschlich, nicht KI-generiert.** Ausgeschlossen: Navy mit Glow-Verläufen, Terminal-Ästhetik, Inter als Hausschrift, Bento-Glas, Neo-Brutalism.
- Die fünf alten Vorlagen aus `web-portfolio/design-vorlagen` und das alte Türkis `#3fd2c7` sind verworfen.
- Referenzen (gefallen in Struktur und dosierter Animation):
  - https://www.adrienquechon.com/
  - https://pivenilya.com/portfolio
  - https://www.patricktischendorf.de/
  - https://www.leandropuca.it/
- Gemeinsame Merkmale der Referenzen: riesige Display-Typografie, Monospace für kleine Infos, Intro beim Laden, weiches Scrollen, große Fotos der Person, persönliche Details (Ort, Uhrzeit), großer Kontakt-Aufruf am Ende.
- Negativbeispiel: press.stripe.com. Dort ändern sich mehrere Dinge gleichzeitig (Farbwechsel plus Buchwechsel).

## Typografie

- Drei Rollen: **Display-Schrift mit Charakter** (Name, Überschriften), ruhige **Groteskschrift** (Fließtext), **Monospace** (kleine Infos, Labels).
- Nur **freie Schriften**, **selbst gehostet** (kein Google-Fonts-CDN, Datenschutz).

## Farbe und Helligkeit

- Offen, wird über die Entwürfe entschieden: komplett dunkel oder Wechsel aus dunklem Intro und hellen Abschnitten.
- Akzentfarbe wird neu gewählt.

## Bewegung

- **Lebendig, aber kontrolliert.**
- **Pro Moment ändert sich nur eine Sache.**
- Inhalte warten nur punktuell auf Animation, vor allem beim **Intro**: höchstens ~2 s, nur beim ersten Besuch pro Sitzung, per Klick überspringbar.
- Sonst ist Text sofort lesbar, kein Scroll-Jacking.
- Pro Abschnitt höchstens eine Hauptbewegung, dazu feine Hover-Details.
- Bei „Bewegung reduzieren“ gibt es eine ruhige Variante ohne Intro.

## Hero

- Großes Foto der Person. Final ein **Farbfoto** (noch offen, welches), in den Entwürfen das alte `portrait.jpeg` als Platzhalter.
- „Based in Dresden“ mit Live-Uhrzeit und ein Hinweis zur Verfügbarkeit für Projekte.

## Sprache

- Deutsch unter `/`, Englisch unter `/en/`.
- Umschalter im Header führt zur gleichen Seite in der anderen Sprache.
- Keine automatische Weiterleitung nach Browsersprache.

## Seiten

- Start: Hero, Focus Areas, ausgewählte Projects, kurzes Über-mich, Kontakt-Aufruf.
- Projekte: Übersicht und eine Detailseite pro Project (Ausgangslage → Lösung → Ergebnis).
- Über mich: mit Lebenslauf als Zeitleiste und PDF-Download.
- Impressum und Datenschutz (Pflicht).
- Kontakt per E-Mail-Link, kein Formular.

## Vorgehen

1. Drei Startseiten-Entwürfe im echten Astro-Projekt, gleiche Inhalte und Komponenten, nur das Theme unterscheidet sich:
   - **A:** komplett dunkel, Serifen-Display
   - **B:** dunkles Intro plus helle Abschnitte, schmale Grotesk-Display
   - **C:** dunkles Intro plus helle Abschnitte, Serifen-Display
2. A gegen C entscheidet Hell/Dunkel, B gegen C entscheidet Serifen- gegen Groteskschrift. Jeder Entwurf hat eine eigene Akzentfarbe.
3. Der Gewinner wird zur Startseite, die anderen Themes werden gelöscht. Inhalte werden später nachgeliefert.
