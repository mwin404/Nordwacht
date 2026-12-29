# Nordwacht für T3 Code

Ein animiertes, dunkles Pixel-Art-Theme. Ein Wikinger und sein Wolf ziehen vor einer Siedlung mit zwei Langhäusern vorbei. Ein Bär streift am Waldrand entlang. Über den Bergen leuchtet alle zweieinhalb Minuten der Nordstern auf.

![Nordwacht mit Wikinger, Wolf, Bär und Lagerfeuer](assets/nordwacht.png)

## Installation

1. [nordwacht.json](nordwacht.json) öffnen und den vollständigen Inhalt kopieren.
2. In T3 Code unter **Settings → Themes → Import theme** einfügen und bestätigen.
3. **Nordwacht** auswählen und den dunklen Modus aktivieren.

Die Animation steckt vollständig im Theme. Für die Nutzung sind keine weiteren Dateien erforderlich.

## Vorschau und Anpassung

Für eine animierte Vorschau [nordwacht.html](nordwacht.html) herunterladen und lokal im Browser öffnen. Die Vorschau zeigt den Hintergrund ohne Chatoberfläche.

Die Pixelgrafiken und Animationen sind in [nordwacht.cjs](nordwacht.cjs) definiert. Nach Änderungen im Projektordner mit Node.js neu erzeugen.

```sh
node nordwacht.cjs
```

Der Befehl überschreibt die JSON- und HTML-Datei. Der Generator benötigt keine zusätzlichen Pakete.
