# Astro + GSAP statt Next.js

csnguyen.de ist eine Inhalts-Website mit wenigen bewussten Animationsmomenten, keine App. Deshalb bauen wir sie mit Astro (statischer Build, Content Collections, eingebautes i18n-Routing für DE/EN, View Transitions) und animieren mit GSAP. Das Ergebnis ist ein reiner HTML-Ordner, der ohne Node-Server auf dem bestehenden nginx läuft.

## Considered Options

- **Next.js + Motion**: elegantere seitenübergreifende Layout-Animationen und natürlicher Platz für App-Funktionen (z. B. eine KI-Demo mit Streaming). Abgelehnt, weil jeder Besucher die React-Laufzeit lädt, der statische Export für nginx Features kostet (Middleware für Spracherkennung, Bildoptimierung) und das Framework mehr Pflege verlangt.

## Consequences

- GSAP-Animationen müssen nach jedem View-Transition-Seitenwechsel neu initialisiert werden (`astro:page-load`).
- Braucht es später eine interaktive KI-Demo mit Server, kommt sie als Island oder als separater kleiner Dienst dazu, nicht als Umbau der ganzen Seite.
