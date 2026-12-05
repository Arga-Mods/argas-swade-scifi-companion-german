# Lizenz- und Rechtehinweis

**Modul:** Arga's SWADE SciFi Companion (German) (`argas-swade-scifi-companion-german`)
**© 2026 Arga (Arga-Mods)**

Dieses Modul besteht aus mehreren rechtlich getrennten Bestandteilen mit
unterschiedlichen Bedingungen. Bitte alle Abschnitte beachten.

---

## 1. Programmcode

Aller von Arga erstellte Programmcode (u. a. `register.js`, Konverter,
Babele-Konfiguration und Stylesheets) steht unter der
**GNU General Public License v3.0** – siehe Datei `LICENSE`.

Code, Aufbau und Strukturierung: © 2026 Arga. Alle Rechte vorbehalten,
soweit nicht durch die GPL-3.0 ausdrücklich gewährt.

## 2. Übersetzungsdaten (deutsche Regeltexte)

Die deutschen Regeltexte in den Übersetzungsdateien (unter `compendiums/` und
`lang/` sowie die in `register.js` eingebetteten deutschen Textbausteine)
stehen **NICHT** unter der GPL-3.0 und **NICHT** unter einer offenen Lizenz.

- Die deutschen Regeltexte sind **© Ulisses Spiele** (deutsche Ausgabe:
  *Science-Fiction-Kompendium*).
- Sie werden mit **ausdrücklicher, persönlicher und nicht übertragbarer
  schriftlicher Zustimmung** verwendet. Diese schriftliche Zustimmung ist nach
  der deutschen Savage Worlds Fan-Lizenz (Punkt 4) erforderlich, um
  Regelwerksmaterial zu vervielfältigen; die Rechte an der deutschen
  Übersetzung liegen bei Ulisses.
- Die Zustimmung gilt ausschließlich für die Veröffentlichung durch Arga und
  geht **nicht** auf Dritte über, die dieses Repository kopieren, forken oder
  weiterverbreiten. Dritte benötigen eine eigene Zustimmung von Ulisses Spiele.
- Das gilt ebenso für das deutsch beschriftete Bildmaterial aus der deutschen
  Ausgabe (Deckpläne der *Tangaroa*, `assets/tangaroa-jon-taylor-de.webp`);
  das zugrunde liegende Artwork ist © Pinnacle Entertainment Group.
- Aufbereitung und Strukturierung (Verlinkung, Prüfung, Korrektur,
  Formatierung u. a.): © 2026 Arga.

## 3. Savage Worlds (Deutsche Fan-Lizenz)

Dieses Modul wird unter der deutschen Savage Worlds Fan-Lizenz von Ulisses
Spiele / Pinnacle Entertainment Group veröffentlicht und ist **kostenlos**;
für das Produkt werden keine Gebühren erhoben und keine Entschädigung
angenommen (Fan-Lizenz, Punkt 7). Die Lizenz ist widerruflich (Punkt 8).

**Pflichthinweis (Fan-Lizenz, Punkt 2):**

> Dieses Produkt bezieht sich auf das Regelsystem Savage Worlds, erhältlich bei
> der Pinnacle Entertainment Group unter www.peginc.com. Savage Worlds und alle
> zugehörigen Logos und Warenzeichen sind urheberrechtlich geschützt durch die
> Pinnacle Entertainment Group. Verwendung mit Genehmigung. Die deutsche
> Übersetzung der Begrifflichkeiten von Ulisses Spiele darf verwendet werden.
> Pinnacle oder Ulisses Spiele geben keine Zusicherungen oder Garantien in
> Bezug auf die Qualität, Funktionsfähigkeit oder Eignung dieses Produkts für
> einen bestimmten Zweck.

**Pflicht-Logo:** Das offizielle „Savage Worlds Fanprodukt"-Logo wurde in
unveränderter Dimension gut sichtbar in der README eingebunden. Im Spiel
stehen Logo und Pflichthinweis im Impressum des Regelkompendiums (Journal
„Impressum", Seite „Impressum").

PNG: https://ulisses-spiele.de/wp-content/uploads/2023/06/Savage-Worlds-Fanprodukt-Logo.png

## 4. Schriftart Poppins

Mitgeliefert wird die Schriftart **Poppins ExtraBold**
(`assets/fonts/Poppins-ExtraBold.ttf`), © 2020 The Poppins Project Authors
(Indian Type Foundry u. a.). Sie ersetzt zur Laufzeit den Original-Font
„Sovereign", der keine Umlaute enthält und **nicht** mitgeliefert wird.

Poppins steht unter der **SIL Open Font License, Version 1.1** – siehe Datei
`assets/fonts/OFL.txt`.

## 5. Abhängigkeiten (nicht enthalten)

Separat zu installieren, **nicht** mitgeliefert:

- **swade-scifi-companion** – das (englische) kostenpflichtige Originalmodul
  von Pinnacle, dessen Compendium-Einträge zur Laufzeit übersetzt werden. Vom
  Nutzer selbst zu besitzen; ohne dieses Modul ist die Übersetzung wirkungslos.
  Das Begrüßungsfenster bindet zur Laufzeit den Fensterhintergrund und – als
  Schattenumriss beim Schließen – sechs Bilder (drei Fahrzeug-Token, drei
  Figuren) aus der dortigen Installation ein; keine dieser Dateien wird
  mitgeliefert.
- **Arga's SWADE Translation (German)** (`argas-swade-translation-german`) –
  die deutsche Übersetzung des SWADE-Grundregelwerks; eigenes Repository mit
  eigenem Rechtehinweis. Setzt seinerseits **swade-core-rules** (kostenpflichtig,
  Pinnacle) voraus.
- **Babele** von Simone (riccisi) – Übersetzungs-Framework; als Abhängigkeit
  (`relationships.requires`) deklariert. Eigene Lizenz von Babele.
