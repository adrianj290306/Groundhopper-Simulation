# Groundhopping Simulator

Touren zu Fußballspielen planen, Budget über die Saison einteilen, Grounds und Derbys sammeln: Deutschland 1. bis 6. Liga, Pokale, alle ersten Ligen Europas und Europapokal.

**Spielen:** https://adrianj290306.github.io/Groundhopper-Simulation/

## Aufs Handy

- iPhone: Link in Safari öffnen, Teilen, „Zum Home-Bildschirm“
- Android: Link in Chrome öffnen, Menü, „App installieren“

Danach läuft das Spiel auch offline. Der Spielstand liegt nur auf dem Gerät, übertragen lässt er sich im Logbuch unter „Spielstände“.

## Aufbau

- `docs/`: fertige App, wird von GitHub Pages ausgeliefert
- `src/`: Quelltext, `src/app/`: Symbol, Manifest und Offline-Speicher
- `test/`: Prüfskripte (Node, teils Playwright)
- `sh build.sh` baut `dist/` und `docs/` neu (Python 3 mit Pillow)

Vereine und Ligen nach Wikipedia (Saison 2026/27), teils ergänzt. Ansetzungen, Ergebnisse, Preise und Fahrzeiten sind erfunden. Ortsdaten: GeoNames, Karten: Natural Earth.
