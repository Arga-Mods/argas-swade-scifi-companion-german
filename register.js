// Arga's SWADE SciFi Companion (German)
// Programmcode dieses Moduls: GNU General Public License v3.0 (GPL-3.0),
// Wortlaut unter https://www.gnu.org/licenses/gpl-3.0.html. Für die übersetzten
// Texte gilt NOTICE.md im Repository: https://github.com/Arga-Mods/argas-swade-scifi-companion-german

const MODULE_ID = 'argas-swade-scifi-companion-german';
const ORIGINAL_ID = 'swade-scifi-companion';

function argaModuleDisabled() {
  try { return game.settings.get(MODULE_ID, 'moduleDisabled') === true; } catch (e) { return false; }
}

// Ohne das Originalmodul findet keine Übersetzung statt. Die `requires`-Angabe
// in module.json lässt sich entfernen, daher zusätzlich diese Laufzeit-Prüfung.
function originalActive() {
  try { return game.modules.get(ORIGINAL_ID)?.active === true; } catch (e) { return false; }
}

function argaActive() {
  if (game.settings.get('core', 'language') !== 'de') return false;
  if (!originalActive()) return false;
  return !argaModuleDisabled();
}

let argaSettingsRegistered = false;
function argaRegisterSettings() {
  if (argaSettingsRegistered) return;
  argaSettingsRegistered = true;
  game.settings.register(MODULE_ID, 'moduleDisabled', {
    name: 'Modul deaktivieren',
    hint: 'Deaktiviert die deutsche Übersetzung des Science Fiction Companion, unabhängig von der eingestellten Sprache. Charaktere und Items, die unter Nutzung der übersetzten Kompendien in der Spielwelt erstellt wurden, bleiben jedoch weiterhin deutsch.',
    scope: 'client',
    config: true,
    type: Boolean,
    default: false,
    requiresReload: true,
  });
  game.settings.register(MODULE_ID, 'welcomeDismissed', {
    name: 'Begrüßungsfenster ausblenden',
    hint: 'Das Begrüßungsfenster dieses Moduls wird beim Start der Welt nicht mehr angezeigt. Nach einem Update des Moduls erscheint es einmal wieder.',
    scope: 'client',
    config: true,
    type: Boolean,
    default: false,
    // Gilt für den Haken im Fenster ebenso wie für die Moduleinstellungen.
    onChange: (wert) => {
      if (wert !== true) return;
      try { game.settings.set(MODULE_ID, 'welcomeDismissedVersion', argaModulVersion()); } catch (e) {}
    },
  });
  // Merker: Modulversion, bei der das Begrüßungsfenster ausgeblendet wurde.
  game.settings.register(MODULE_ID, 'welcomeDismissedVersion', {
    scope: 'client',
    config: false,
    type: String,
    default: '',
  });
  // Merker: Stelle in der Reihenfolge der Schattenumrisse des Begrüßungsfensters.
  game.settings.register(MODULE_ID, 'welcomeSchatten', {
    scope: 'client',
    config: false,
    type: Number,
    default: 0,
  });
  game.settings.register(MODULE_ID, 'ordnerSortierungVoreingestellt', {
    scope: 'world',
    config: false,
    type: Boolean,
    default: false,
  });
}


// system.notes eingebetteter Items - ein Feld, das Babeles Standard-Zuordnung
// nicht abdeckt. Schlüssel = englischer Text mit vereinheitlichtem Weißraum.
const argaItemNoteByEn = {
    "Reach 1": "Reichweite 1",
    "Reach 6": "Reichweite 6",
    "Requirements: Seasoned, Assassin": "Voraussetzungen: Fortgeschritten, Assassine",
    "Includes cavalry sabers": "Beinhaltet Reitersäbel",
    "Requirements: Novice": "Voraussetzungen: Anfänger",
    "Reach 2": "Reichweite 2",
    "<strong><em>Notes:</em></strong> Translates all known, sentient languages at d10 for common tongues and d6 for languages with lesser databases., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Übersetzt alle bekannten Sprachen empfindungsfähiger Wesen mit W10 für verbreitete Sprachen und W6 für seltener verwendete Sprachen., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> PDDs are upgraded versions of modern mobile phones with a month-long duration on a single charge and planetary range as long as they are connected to worldwide networks. They allow access to those networks and grant a free reroll on Common Knowledge rolls when used to gather information. At Dev III, use an omnitool instead (see Adventuring Gear)., Weight: 1": "<strong><em>Anmerkungen:</em></strong> PDA sind verbesserte Versionen moderner Mobiltelefone mit einer einmonatigen Nutzungszeit nach dem Aufladen und einer planetaren Reichweite, solange sie mit weltweiten Netzwerken verbunden sind. Sie ermöglichen den Zugang zu diesen Netzwerken und gewähren eine Freie Wiederholung auf Allgemeinwissenproben, wenn sie zur Informationsbeschaffung eingesetzt werden. Auf ES III kannst du stattdessen ein Omnitool benutzen., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> A tool used to cut open hard matter such as starship hulls. It’s clumsy as a weapon (medium improvised weapon, Parry –2, Min Str d6), but causes 2d4+8 damage (II), AP 8, HW, Cauterize property (see page 44)., Weight: 6": "<strong><em>Anmerkungen:</em></strong> Ein Werkzeug, mit dem man harte Materie wie den Rumpf von Raumschiffen aufschneiden kann. Es ist als Waffe unhandlich (Mittelgroße improvisierte Waffe, Parade -2, Mindeststärke W6), verursacht aber 2W4+8 Schaden (II), PB 8, SW, Kauterisieren (siehe Seite 45)., Gewicht: 3",
    "Notes: Allows one free Healing reroll., Weight: 2": "Anmerkungen: Erlaubt eine Freie Wiederholung von Heilenproben., Gewicht: 1",
    "<strong><em>Notes:</em></strong> Provides 12 hours of breathable air and adds +2 to resist harmful gases or harmful atmospheres. If the atmosphere contains the being’s required air (such as oxygen), the rebreather can run indefinitely., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Bietet 12 Stunden lang Luft zum Atmen und addiert +2, um schädlichen Gasen oder Atmosphären zu widerstehen. Wenn die Atmosphäre die vom Wesen benötigte Luft (wie beispielsweise Sauerstoff) enthält, kann das Kreislaufatemgerät unbegrenzt eingesetzt werden., Gewicht: 0,5",
    "Requirements: Novice, Agility d6+": "Voraussetzungen: Anfänger, Geschicklichkeit W6+",
    "Against Weakest Armor": "Gegen schwächste Panzerung",
    "Requirements: Seasoned, Smarts d8+": "Voraussetzungen: Fortgeschritten, Verstand W8+",
    "Requirements: Novice, Hacking d8+": "Voraussetzungen: Anfänger, Hacken W8+",
    "+1 Reach": "+1 Reichweite",
    "Six Attacks": "Sechs Angriffe",
    "Requirements: Seasoned, Ace": "Voraussetzungen: Fortgeschritten, Ass am Steuer",
    "A sign of low status or thuggery": "Für arme Schlucker und Kriminelle",
    "Targets must make a Vigor roll (at –2 with a raise) or be Stunned.": "Ziele müssen eine Konstitutionsprobe ablegen (mit -2 bei einer Steigerung) um nicht @UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor03rules0.JournalEntryPage.03stunned0000000]{Betäubt} zu werden.",
    "Creates an area of smoke in a LBT that obscures vision (–4).": "Erzeugt ein Gebiet voller Rauch in der Größe einer GFS, das die Sicht behindert (-4).",
    "Rending, Chain Blade": "Zerfleischen, Kettenklinge",
    "Critical Failure hits user": "Kritischer Fehlschlag trifft den Benutzer",
    "Reach 5": "Reichweite 5",
    "Basic swords and scimitars": "Standardschwerter und Krummschwerter",
    "<strong><em>Notes:</em></strong> Enhances Strength two die types. Requires a battery. May be worn over normal clothing and armor. Strength enhanced in this way doesn’t count for Advancement., Weight: 5": "<strong><em>Anmerkungen:</em></strong> Erhöhe die Stärke um zwei Würfeltypen. Erfordert eine Batterie. Kann über normaler Kleidung und Panzerung getragen werden. Die so verstärkte Stärke zählt nicht für Aufstiege., Gewicht: 2,5",
    "<strong><em>Notes:</em></strong> Shows the position of anything which isn’t absolutely still within 25\" (50 yards). Only blocked by energy or dense solids., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Zeigt die Position von allem innerhalb von 25″ (50 Meter) an, was nicht absolut still steht. Wird nur durch Energie oder dichte Festkörper blockiert., Gewicht: 1",
    "Requirements: Veteran, Ace": "Voraussetzungen: Veteran, Ass am Steuer",
    "Small, Medium or Large Blast Template": "Kleine, Mittlere oder Große Flächenschablone",
    "Ignores Scale modifiers": "Ignoriert Größenkategorie-Modifikatoren",
    "Reach 1. Parry +1 if used two-handed": "Reichweite 1, Parade +1 bei Verwendung mit zwei Händen.",
    "<strong><em>Notes:</em></strong> A voice-activated, hands-free, two-way communications suite that can connect to other receivers within 20 miles. It can be worn over the ear or around the throat, or configured as a handheld device, watch, wristband, and the like as the user prefers., Weight: —": "<strong><em>Anmerkungen:</em></strong> Ein sprachaktiviertes, freihändiges Zwei-Wege-Kommunikationssystem, das sich mit anderen Empfängern im Umkreis von 32 km verbinden kann. Es kann über dem Ohr oder um den Hals getragen werden oder als Handgerät, Uhr, Armband oder ähnliches konfiguriert werden, je nachdem, was der Nutzer bevorzugt.",
    "<strong><em>Notes:</em></strong> The deck allows hackers to connect directly with virtual reality. See page 85 for its usage in hacking and netrunning., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Das Deck ermöglicht es Hackern, sich direkt mit der virtuellen Realität zu verbinden. Siehe Seite 85 für die Verwendung beim Hacken und Netrunning., Gewicht: 1",
    "<strong><em>Notes:</em></strong> Damage 3d10, AP 20, Minimum Str d10. Vaporizes up to one cubic foot of material each round. May be used as an Improvised Weapon (see Savage Worlds )., Weight: 10": "<strong><em>Anmerkungen:</em></strong> Schaden 3W10, PB 20, Mindeststärke W10. Verdampft pro Runde Material in der Größenordnung eines Würfels von bis zu 30 cm Kantenlänge. Kann als Improvisierte Waffe verwendet werden.",
    "Requirements:": "Voraussetzungen:",
    "Requirements: Legendary": "Voraussetzungen: Legendär",
    "Requirements: Legendary, Mr. Fix It": "Voraussetzungen: Legendär, Reparaturgenie",
    "Requirements: Novice, Agility d8+": "Voraussetzungen: Anfänger, Geschicklichkeit W8+",
    "Requirements: Novice, Arcane Background (Psyker)": "Voraussetzungen: Anfänger, Arkaner Hintergrund (Psioniker)",
    "Requirements: Novice, Arcane Background (Shifter)": "Voraussetzungen: Anfänger, Arkaner Hintergrund (Wandler)",
    "Requirements: Novice, Arcane Background (Technomancer)": "Voraussetzungen: Anfänger, Arkaner Hintergrund (Technomancer)",
    "Requirements: Novice, Arcane Background (Warper)": "Voraussetzungen: Anfänger, Arkaner Hintergrund (Former)",
    "Requirements: Novice, Boating d4+ or Driving d4+ or Piloting d4+": "Voraussetzungen: Anfänger, Seefahrt W4+ oder Fahren W4+ oder Pilot W4+",
    "Requirements: Novice, Command, Piloting d8+": "Voraussetzungen: Anfänger, Anführer, Pilot W8+",
    "Requirements: Novice, Cyber Tolerant": "Voraussetzungen: Anfänger, Kybernetische Toleranz",
    "Requirements: Novice, Science d8+": "Voraussetzungen: Anfänger, Naturwissenschaften W8+",
    "Requirements: Novice, Survival d6+": "Voraussetzungen: Anfänger, Überleben W6+",
    "Requirements: Seasoned, Arcane Background (Chronomancer)": "Voraussetzungen: Fortgeschritten, Arkaner Hintergrund (Chronomant)",
    "Requirements: Seasoned, Arcane Background (Psyker), Psionics d8+": "Voraussetzungen: Fortgeschritten, Arkaner Hintergrund (Psioniker), Psionik W8+",
    "Requirements: Seasoned, Arcane Background (Shifter)": "Voraussetzungen: Fortgeschritten, Arkaner Hintergrund (Wandler)",
    "Requirements: Seasoned, Arcane Background (Technomancer)": "Voraussetzungen: Fortgeschritten, Arkaner Hintergrund (Technomancer)",
    "Requirements: Seasoned, Arcane Background (Warper)": "Voraussetzungen: Fortgeschritten, Arkaner Hintergrund (Former)",
    "Requirements: Seasoned, Athletics d8+ or Shooting d8+": "Voraussetzungen: Fortgeschritten, Athletik W8+ oder Schießen W8+",
    "Requirements: Seasoned, Command, Common Bond, Natural Leader": "Voraussetzungen: Fortgeschritten, Anführer, Geborener Anführer, Selbstlos",
    "Requirements: Seasoned, Repair d8+": "Voraussetzungen: Fortgeschritten, Reparieren W8+",
    "Requirements: Seasoned; other Requirements are listed in the specific packages below.": "Voraussetzungen: Fortgeschritten; weitere Voraussetzungen sind in den unten stehenden Paketen aufgeführt.",
    "Requirements: Smarts d6+": "Voraussetzungen: Verstand W6+",
    "Requirements: Spirit d6+": "Voraussetzungen: Willenskraft W6+",
    "Requirements: Veteran": "Voraussetzungen: Veteran",
    "Requirements: Veteran, Sneak Attack": "Voraussetzungen: Veteran, Hinterhältiger Angriff",
    "Mods: Half Size (1)": "Mods: Halbe Größe (1)",
    "Mods: 1 (See Text)": "Mods: 1 (Siehe Text)",
    "Mods: See Text (1)": "Mods: Siehe Text (1)",
    "Mods: Half Size (U)": "Mods: Halbe Größe (U)",
    "Mods: Half Size (3)": "Mods: Halbe Größe (3)",
    "Mods: Half Size (2)": "Mods: Halbe Größe (2)",
    "Mods: See Text (2)": "Mods: Siehe Text (2)",
    "Mods: Half Size (5)": "Mods: Halbe Größe (5)",
    "Mods: Size (U)": "Mods: Größe (U)",
    "Mods: –Half Size (1)": "Mods: -Halbe Größe (1)",
    "Mods: Size (1)": "Mods: Größe (1)",
    "<strong><em>Notes:</em></strong> Can manufacture any other common gear up to 10 pounds in weight with a blueprint and the materials—usually the same total cost as the completed item. Items are printed in about one minute per pound., Weight: 10": "<strong><em>Anmerkungen:</em></strong> Kann gängige Ausrüstung bis zu einem Gewicht von 5 kg herstellen, sofern eine Blaupause und die benötigten Materialien vorhanden sind. Das dauert in etwa zwei Minuten pro kg und kostet meist ebenso viel wie der eigentliche Gegenstand., Gewicht: 5",
    "<strong><em>Notes:</em></strong> Each patch repairs a sealed suit. Applying a patch requires an action and a Repair roll with a +2 bonus. Failure ruins the patch., Weight: .25": "<strong><em>Anmerkungen:</em></strong> Jeder Flicken repariert einen versiegelten Anzug. Das Anbringen eines Flickens erfordert eine Aktion und eine Reparierenprobe mit einem Bonus von +2. Ein Fehlschlag ruiniert den Flicken., Gewicht: 0,125",
    "<strong><em>Notes:</em></strong> A vibrant shirt (short or long sleeve) that can change color and load user-defined patterns, icons, messages., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Ein Shirt (kurz- oder langärmelig), das die Farbe verändern und benutzerdefinierte Muster, Symbole und Nachrichten darstellen kann., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> These glasses superimpose a real-time display of information about the environment for the wearer, who adds +1 to Notice and Research rolls in appropriate situations., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Diese Brille blendet dem Träger Informationen über die Umgebung in Echtzeit ein und gibt ihm in entsprechenden Situationen +1 zu seiner Wahrnehmungs- und Rechercheprobe., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> A universal battery pack for most electronic items. They are easily charged in civilized areas (or self-charging at Dev Level III), but a Critical Failure when using the device it powers means the battery is dead and must be replaced., Weight: .5": "<strong><em>Anmerkungen:</em></strong> Ein universeller Akku für die meisten elektronischen Geräte. Sie lassen sich in zivilisierten Gegenden leicht aufladen (oder sind auf ES III selbstladend), aber ein Kritischer Fehlschlag bei der Benutzung des Geräts, das sie mit Energie versorgt, bedeutet, dass die Batterie leer ist und ersetzt werden muss., Gewicht: 0,25",
    "<strong><em>Notes:</em></strong> 100× magnification and light-enhancing optics negate up to 4 points of Illumination penalties and add +2 to the user’s Notice roll when used as an action. These may be worn as goggles at twice the price, allowing the user to turn the goggles on or off with a voice command or touch of a button (either is a free action)., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Die 100-fache Vergrößerung und die lichtverstärkende Optik heben bis zu 4 Punkte Beleuchtungsabzüge auf und fügen den Wahrnehmungsproben des Benutzers +2 hinzu, wenn er sie als Aktion einsetzt. Ein Fernglas kann zum doppelten Preis auch als Brille getragen werden, welche per Sprachbefehl oder mittels eines Knopfes ein- oder ausgeschaltet werden kann (beides ist eine freie Aktion)., Gewicht: 1",
    "<strong><em>Notes:</em></strong> These small sensor systems are used by security or military commanders to monitor their troops. They act as secure commlinks, cameras, and vital monitors with any authorized command suite. Sizes and shapes vary, but they are fairly obvious at Dev Level I and weigh one pound. At Dev Level II and above they weigh only a few ounces and may be easily hidden (Notice −2, or −4 at Dev Level III)., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Diese kleinen Sensorsysteme werden von Sicherheitskräften oder militärischen Befehlshabern zur Überwachung ihrer Truppen eingesetzt. Sie dienen als sichere Komlinks, Kameras und Vitalmonitore mit jeder autorisierten Kommandostation. Größe und Form variieren, aber auf ES I sind sie ziemlich offensichtlich und wiegen 0,5 kg. Ab ES II wiegen sie nur noch wenige Gramm und können leicht versteckt werden (Wahrnehmung −2, oder −4 auf ES III)., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> This full-body suit changes color and shadow to match its surroundings, adding +2 to a user’s Stealth rolls. At Dev II, double the cost to grant the suit the invisibility power when switched on (one hour of power, or one day at Dev III)., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Dieser Ganzkörperanzug verändert Farbe und Schatten, um sich seiner Umgebung anzupassen, und fügt +2 zu den Heimlichkeitsproben des Benutzers hinzu. Bei ES II verdoppeln sich die Kosten, um dem Anzug die Macht Unsichtbarkeit zu verleihen, wenn er eingeschaltet ist (eine Stunde Energie, bei ES III ein Tag)., Gewicht: 1",
    "<strong><em>Notes:</em></strong> A portable display tablet and suite of HUD apps that securely connect the user to up to 100 team members equipped with biolinks (see above) or in power armor or walkers. The suite's range is the same as comms (usually 20 miles) or further via civilian or military networks. This allows the commander to see and hear through her troops’ biolinks, monitor their vitals, and extend her Command Range to all those in contact., Weight: 20": "<strong><em>Anmerkungen:</em></strong> Ein tragbares Display-Tablet und eine Reihe von HUD-Apps, die den Benutzer sicher mit bis zu 100 Teammitgliedern verbinden, die mit Biomonitoren (siehe oben) ausgerüstet sind oder in Servorüstungen bzw. Mechs stecken. Die Reichweite der Station entspricht der Reichweite der Kommunikation (in der Regel 32 km) oder ist über zivile oder militärische Netzwerke noch größer. Damit kann der Anführer durch die Biomonitore seiner Truppen sehen und hören, ihre Vitalfunktionen überwachen und seinen Befehlsradius auf alle Kontaktpersonen ausdehnen., Gewicht: 10",
    "<strong><em>Notes:</em></strong> Damage 3d6 (II), AP 10, HW. May be used as an Improvised Weapon (see Savage Worlds )., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Schaden 3W6 (II), PB 10, SW. Kann als Improvisierte Waffe verwendet werden (siehe SWAE)., Gewicht: 0,5",
    "Weight: —": "Gewicht: —",
    "<strong><em>Notes:</em></strong> A small, wand-sized microphone and earphone that can detect sound as low as a whisper up to 200 yards distant (+2 to hearing-based Notice rolls)., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Ein kleines, stabförmiges Mikrofon mit Ohrhörer. Kann flüsterleise Geräusche in bis zu 200 m Entfernung erfassen (+2 auf akustische Wahrnehmung)., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> A Size –2 commercial drone that contains a high-resolution camera and microphone. It has a Toughness of 3, Pace 12, and is controlled via an app and the Piloting skill., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Eine kommerzielle Drohne der Größe −2, die eine hochauflösende Kamera und ein Mikrofon enthält. Sie hat eine Robustheit von 3, eine Bewegungsweite von 12 und wird über eine App und die Fertigkeit Pilot gesteuert., Gewicht: 1",
    "<strong><em>Notes:</em></strong> This codebreaking hardware can be attached to an electronic lock. After one minute, it makes a d10 Electronics roll. Success opens the lock with no alarms. Failure means the lockpick can make another attempt, but a Critical Failure means it cannot open this particular lock. At Dev III, nanobots can also open physical locks., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Diese Codeknacker-Hardware kann an einem elektronischen Schloss angebracht werden. Nach einer Minute legt sie eine Probe mit Elektronik W10 ab. Ein Erfolg öffnet das Schloss ohne Alarm. Ein Fehlschlag bedeutet, dass der Dietrich einen weiteren Versuch unternehmen kann, aber ein Kritischer Fehlschlag bedeutet, dass er dieses Schloss nicht öffnen kann. Auf ES III können die Nanobots auch physische Schlösser öffnen., Gewicht: 1",
    "<strong><em>Notes:</em></strong> Sends an FTL distress signal with the beacon’s location. The signal can last weeks on a single battery charge., Weight: 5": "<strong><em>Anmerkungen:</em></strong> Sendet ein FTL-Notsignal mit dem Standort der Bake. Das Signal kann mit einer einzigen Batterieladung wochenlang halten., Gewicht: 2,5",
    "<strong><em>Notes:</em></strong> Provides bedding and environmental protection, from about 150° Fahrenheit down to about −50°, for one person for 72 hours., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Bietet einer Person 72 Stunden lang eine Schlafmöglichkeit und Schutz vor Umwelteinflüssen von etwa 65° bis zu etwa −45°., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> Reduces penalties to Vigor rolls made to resist Fatigue at 150° F to −50° by 2 points. With an optional battery (see above), the suit provides cool or warm air and negates the roll altogether, or reduces penalties for larger extremes as determined by the GM., Weight: 3": "<strong><em>Anmerkungen:</em></strong> Verringert Abzüge auf Konstitutionsproben, die abgelegt werden, um Erschöpfung zwischen 65° bis −45° zu widerstehen, um 2 Punkte. Mit einer optionalen Universalbatterie sorgt der Anzug für kühle oder warme Luft und hebt die Probe ganz auf oder reduziert die Abzüge bei größeren Extremen nach Ermessen der SL., Gewicht: 1,5",
    "<strong><em>Notes:</em></strong> Must make a Vigor roll, gaining +2 on Spirit and Spirit-based skills with success. With failure, suffer a –2 penalty to Smarts, Agility, and related skills for one hour. Critical Failure also results in Fatigue., Weight: —": "<strong><em>Anmerkungen:</em></strong> Wem nach dem Konsum eine Konstitutionsprobe gelingt, der erhält +2 auf Willenskraft und willenskraftbasierte Fertigkeiten. Bei einem Fehlschlag gibt es für eine Stunde einen Abzug von −2 auf Verstand, Geschicklichkeit und damit verbundene Fertigkeiten. Kritische Fehlschläge führen außerdem zu Erschöpfung., Gewicht: —",
    "Weight: 3": "Gewicht: 1,5",
    "<strong><em>Notes:</em></strong> Creates a force field around a Large Blast Template (6-yard radius) with Hardness 16. The bubble may not be moved while activated, and lasts an hour on a standard battery. If broken it burns out, and can’t be powered back up without a Repair roll that takes ten minutes. Multiple domes may overlap and automatically connect, eliminating interior barriers., Weight: 30": "<strong><em>Anmerkungen:</em></strong> Erzeugt ein Kraftfeld von der Größe einer GFS (6 Meter Radius) mit Härte 16. Die Blase kann während der Aktivierung nicht bewegt werden und hält mit einer Standardbatterie eine Stunde lang. Wenn sie durchbrochen wird, brennt sie durch und kann erst wieder durch eine Reparierenprobe instandgesetzt werden, was 10 Minuten dauert. Mehrere Kuppeln können sich überlappen, wodurch sie sich nahtlos und ohne Barrieren im Inneren verbinden., Gewicht: 15",
    "<strong><em>Notes:</em></strong> Generators use microfusion reactors or other forms of advanced energy to power structures, vehicles, heavy weapons, or recharge universal batteries. They average a month of heavy usage for $10,000 worth of materials (usually rare or radioactive materials), or can themselves be recharged from industrial-size generators., Weight: 50": "<strong><em>Anmerkungen:</em></strong> Generatoren nutzen Mikrofusionsreaktoren oder andere Formen fortschrittlicher Energie, um Strukturen, Fahrzeuge und schwere Waffen zu betreiben oder um Universalbatterien aufzuladen. Bei intensiver Nutzung verbrauchen sie pro Monat im Durchschnitt Materialien im Wert von ₡10.000 (zumeist seltene oder radioaktive Materialien) oder können ihrerseits von großen Industriegeneratoren aufgeladen werden., Gewicht: 25",
    "<strong><em>Notes:</em></strong> A body suit with wings allows the user to glide at Pace 48 (120 MPH) over distances of roughly 10 times the height launched. Piloting is used for maneuvering and landing. A failed landing roll results in 3d6 damage, while a Critical Failure or full-speed collision deals 5d6 damage., Weight: 8": "<strong><em>Anmerkungen:</em></strong> Ein Körperanzug mit Flügeln ermöglicht es dem Benutzer, mit Bewegungsweite 48 (193 km/h) über Distanzen zu gleiten, die ungefähr dem Zehnfachen der Starthöhe entsprechen. Pilot wird zum Manövrieren und Landen eingesetzt. Eine misslungene Landeprobe führt zu 3W6 Schaden, während ein Kritischer Fehlschlag oder eine Kollision mit voller Geschwindigkeit 5W6 Schaden verursacht., Gewicht: 4",
    "<strong><em>Notes:</em></strong> This light, high-tech harness allows the user to set her personal gravity field to Low, Normal, or Heavy., Weight: 4": "<strong><em>Anmerkungen:</em></strong> Mit diesem leichten Hightech-Gurt kann der Benutzer sein persönliches Schwerkraftfeld auf Niedrig, Normal oder Schwer einstellen., Gewicht: 2",
    "<strong><em>Notes:</em></strong> The trap is a small, black disc about one foot in diameter and a few inches thick, connected to a standard battery that’s good for one use. Setting the trap takes about one minute—it cannot be thrown or used as a weapon—and creates a trap the size of a Large Blast Template. When a target moves within the template, it sets off a gravity well that traps everything above it in a Large Blast Template. The user can set the trap’s activation protocols via its AI (which has a d10 Smarts). Targets Size 7 or higher automatically break free but move as if traveling over Difficult Ground. All other targets are automatically Bound and get one chance to break free (at –6) or are held until the trap is deactivated or its power burns out one hour after triggering. Detecting a mine is a Notice check (at –4 if it’s competently buried or concealed)., Weight: 5": "<strong><em>Anmerkungen:</em></strong> Die Falle ist eine kleine, schwarze Scheibe mit einem Durchmesser von etwa 30 cm und ein paar Zentimetern Dicke, die an eine Standardbatterie angeschlossen ist, was für eine einmalige Nutzung ausreicht. Das Aufstellen der Falle dauert etwa eine Minute (sie kann nicht geworfen oder als Waffe benutzt werden) und erzeugt ein Feld von der Größe einer GFS. Wenn sich ein Ziel innerhalb des Feldes bewegt, löst es einen Gravitationsbrunnen aus, der alles darüber in einer GFS einschließt. Der Benutzer kann die Aktivierungsprotokolle der Falle über deren KI einstellen, die Verstand W10 hat. Ziele ab Größe 7 brechen automatisch aus, bewegen sich aber so, als würden sie sich über Schwieriges Gelände bewegen. Alle anderen Ziele werden automatisch Gebunden und erhalten eine um −6 erschwerte Chance, sich zu befreien, oder werden so lange festgehalten, bis die Falle deaktiviert wird oder ihre Energie eine Stunde nach dem Auslösen verbraucht ist. Das Aufspüren einer Falle erfolgt über eine Wahrnehmungsprobe (−4, wenn sie geschickt vergraben oder versteckt wurde)., Gewicht: 2,5",
    "<strong><em>Notes:</em></strong> A back, shoulder, and belt harness meant to compensate for the weight and recoil of slugthrowing machine guns (see page 57). The harness negates the attached weapon’s Recoil and Snapfire penalties and reduces its Min Str two die types. The harness makes maneuvering awkward, however, and reduces Pace, Parry, and Fighting and Athletics rolls by 2. The weapon may be \"shelved\" onto the user’s back when not in use, but the penalties remain. The harness may not be used while in a vehicle or other tight space unless the user has ample room to extend the weapon. At Dev III, the harness has no effect on Pace., Weight: 5": "<strong><em>Anmerkungen:</em></strong> Ein Rücken-, Schulter- und Gurtgeschirr, das das Gewicht und den Rückstoß von Maschinengewehren ausgleicht (siehe Seite 62). Der Gurt hebt die Abzüge für Rückstoß und Schnellschuss der aufgesetzten Waffe auf und verringert die Mindeststärke der Waffe um zwei Würfeltypen. Das Gurtzeug erschwert jedoch das Manövrieren, weshalb die Bewegungsweite, die Parade und alle Kämpfen- sowie Athletikproben um −2 verringert sind. Die Waffe kann auf dem Rücken des Benutzers befestigt werden, wenn sie nicht benutzt wird, aber die Abzüge bleiben bestehen. Der Gurt darf nicht in einem Fahrzeug oder einem anderen engen Raum benutzt werden, es sei denn, der Benutzer hat genügend Platz, um die Waffe auszufahren. Auf ES III hat der Gurt keinen Einfluss auf die Bewegungsweite., Gewicht: 2,5",
    "<strong><em>Notes:</em></strong> At Dev I, a jump pack is a noisy, heavy backpack that doubles jumping distance and allows characters to automatically move their full die type when running—ignoring most low-level terrain in between (GM’s call). The wearer also ignores 2 points of Evasion penalties if the pack is on. At Dev II, this is a silent anti-gravity band that weighs only five pounds., Weight: 20": "<strong><em>Anmerkungen:</em></strong> In ES I ist ein Sprungrucksack ein lauter, schwerer Rucksack, der die Sprungdistanz verdoppelt und es den Charakteren erlaubt, sich beim Sprinten automatisch ihren vollen Würfeltyp zu bewegen und dabei die meisten niedrigen Terrainelemente zu ignorieren (SL-Entscheidung). Der Träger ignoriert außerdem 2 Punkte Abzüge beim Wegspringen, wenn der Rucksack getragen wird. Auf ES II ist dies ein geräuschloses Anti-Schwerkraft-Band, das nur 2,5 kg wiegt., Gewicht: 10",
    "<strong><em>Notes:</em></strong> This wrist-mounted device creates a tether of nanotech, hard light, or other material that can be \"spooled out\" and used like a rope. A single line can hold up to 1,000 lbs and reach a length of 500 feet., Weight: 3": "<strong><em>Anmerkungen:</em></strong> Dieses am Handgelenk befestigte Gerät erzeugt eine Leine aus Nanotech, Hartlicht oder einem anderen Material, das „aufgespult“ und wie ein Seil verwendet werden kann. Ein einzelnes Seil kann bis zu 500 kg halten und eine Reichweite von 150 Meter erreichen., Gewicht: 1,5",
    "<strong><em>Notes:</em></strong> Magnets in these heavy boots allow characters to walk on any metal surface at half Pace (they may not run)., Weight: 4": "<strong><em>Anmerkungen:</em></strong> Die Magneten in diesen schweren Stiefeln ermöglichen es Charakteren, mit halber Bewegungsweite auf jeder Metalloberfläche zu gehen (aber nicht zu sprinten)., Gewicht: 2",
    "<strong><em>Notes:</em></strong> High-tech handcuffs made from resilient material, perhaps even hard light or nanotech. They are Hardness 16 and attempts to escape from them are made at –6., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Hightech-Handschellen aus widerstandsfähigem Material, vielleicht sogar aus Hartlicht oder Nanotech. Sie haben eine Härte von 16 und Versuche, sich aus ihnen zu befreien, erleiden −6., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> Can rearrange up to 500 lbs of matter into an object with the same mass. It can replicate the structure of a living being, but the result is mindless and dead., Weight: 20": "<strong><em>Anmerkungen:</em></strong> Kann bis zu 250 kg Materie in ein Objekt mit der gleichen Masse umwandeln. Er kann die Struktur eines Lebewesens nachbilden, aber das Ergebnis ist geistlos und tot., Gewicht: 10",
    "<strong><em>Notes:</em></strong> Detects minerals within a Large Blast Template up to six feet deep and eliminates any penalties for detecting mines or similar dangers., Weight: 4": "<strong><em>Anmerkungen:</em></strong> Spürt Mineralien innerhalb einer GFS bis zu 2 Meter tief auf und beseitigt alle Abzüge für das Aufspüren von Minen oder ähnlichen Gefahren., Gewicht: 2",
    "<strong><em>Notes:</em></strong> This advanced fabric can change its shape, color, or texture to adopt the appearance of any sort of clothing—from a tuxedo to a parka to a breathable tracksuit. It cannot form armor or sealed suits of any kind., Weight: 4": "<strong><em>Anmerkungen:</em></strong> Dieser fortschrittliche Stoff kann seine Form, Farbe oder Textur verändern, um das Aussehen jeder Art von Kleidung anzunehmen: von einem Smoking über einen Parka bis hin zu einem atmungsaktiven Trainingsanzug. Er kann keine Panzerungen oder versiegelte Anzüge bilden., Gewicht: 2",
    "<strong><em>Notes:</em></strong> These heavy, self-powered beacons are placed in the depths of space as markers for other travelers, particularly those attempting to travel there via faster-than-light means. They transmit three-dimensional coordinates and broadcast any other information the placer wants to leave, including planetary data or even audiovisual messages—or warnings!, Weight: 25": "<strong><em>Anmerkungen:</em></strong> Diese schweren, energieautarken Baken werden in den Tiefen des Weltraums als Markierungen für andere Reisende aufgestellt, insbesondere für diejenigen, die versuchen, mit Hilfe von Überlichtgeschwindigkeit dorthin zu reisen. Sie senden dreidimensionale Koordinaten und jede andere Information, die der Platzierer hinterlassen will, wie z.B. Planetendaten oder audiovisuelle Nachrichten … oder Warnungen!, Gewicht: 12,5",
    "<strong><em>Notes:</em></strong> This small bar provides a full day’s nutrition and energy for typical humanoid-size beings., Weight: 12/1lbs": "<strong><em>Anmerkungen:</em></strong> Dieser kleine Riegel liefert einen ganzen Tag lang Nahrung und Energie für Wesen von der Größe eines Humanoiden., Gewicht: 12/0,5 kg",
    "<strong><em>Notes:</em></strong> When placed on the neck or head of a creature with Animal Smarts, it becomes loyal to whoever controls the paired commlink. The beast obeys simple commands within its limited understanding but won’t knowingly sacrifice itself. Multiply the cost and weight by Size if the target is larger than Size 1., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Wenn es einer Kreatur mit Tier-Verstand um den Hals oder den Kopf gelegt wird, wird sie loyal gegenüber demjenigen, der das verbundene Komlink kontrolliert. Das Tier gehorcht einfachen Befehlen im Rahmen seines begrenzten Verständnisses, wird sich aber nicht wissentlich opfern. Multipliziere die Kosten und das Gewicht mit der Größe, wenn das Ziel größer als 1 ist., Gewicht: 1",
    "<strong><em>Notes:</em></strong> Cancels up to 4 points of penalties for Illumination or Range and may “see” through up to 6” (12 yards) of anything but energy or dense solid matter., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Hebt bis zu 4 Punkte Abzüge für Beleuchtung oder Reichweite auf und kann bis zu 6″ (12 Meter) durch alles außer Energie oder dichte feste Materie „sehen“., Gewicht: 1",
    "<strong><em>Notes:</em></strong> A large and heavy exoskeleton designed to lift heavy cargoes or armaments. In a pinch, its metal claws can be used to deal with large and deadly alien threats. The suit provides no Armor but has a built-in Strength of d12+4. See Chapter Five for suits with more features and protection., Weight: 20": "<strong><em>Anmerkungen:</em></strong> Ein großes und schweres Exoskelett, das zum Heben von schweren Lasten oder Rüstungsgütern entwickelt wurde. Im Zweifel können seine metallenen Klauen auch eingesetzt werden, um mit großen und tödlichen außerirdischen Bedrohungen fertig zu werden. Der Anzug bietet keine Panzerung, hat aber eine eingebaute Stärke von W12+4. Siehe Kapitel 5 für Anzüge mit mehr Funktionen und Schutz., Gewicht: 10",
    "<strong><em>Notes:</em></strong> A three-dimensional or holographic, projected-light thrower that generates images that can fill up to a Small Blast Template (4 yards across), centered on the device. The images might cause a Fear check or make an attacker Distracted at the GM’s discretion., Weight: 4": "<strong><em>Anmerkungen:</em></strong> Ein dreidimensionaler oder holografischer Lichtprojektor, der Bilder erzeugt, die eine KFS (4 Meter Durchmesser) ausfüllen können, die auf dem Gerät zentriert ist. Die Bilder können eine Furchtprobe auslösen oder den Angreifer nach dem Ermessen der SL Ablenken., Gewicht: 2",
    "<strong><em>Notes:</em></strong> A headband that grants the user +4 to resistance rolls or Armor versus psionic attacks. Stacks with the Arcane Resistance Edge., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Ein Stirnband, das dem Benutzer +4 auf Widerstandswürfe oder Panzerung gegen psionische Angriffe gewährt. Ist kumulativ zum Talent Arkane Resistenz., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> A sheet of nano-repair bots welds gaps and restores known systems to their default state. The nanobots have a Repair skill of d10+2 and halve the time of the repair (a quarter time with a raise)., Weight: 10": "<strong><em>Anmerkungen:</em></strong> Ein Blatt Nano-Reparatur-Bots, das Lücken verschweißt und bekannte Systeme wiederherstellt. Die Nanobots haben Reparieren W10+2 und halbieren die Zeit für die Reparatur (ein Viertel der Zeit mit einer Steigerung)., Gewicht: 5",
    "<strong><em>Notes:</em></strong> If used on a mostly intact corpse with an intact brain the dead character returns to life fully healed after an hour-long regeneration period., Weight: 10": "<strong><em>Anmerkungen:</em></strong> Bei Anwendung auf eine weitgehend intakte Leiche mit intaktem Gehirn kehrt der tote Charakter nach einer einstündigen Regenerationszeit vollständig geheilt ins Leben zurück., Gewicht: 5",
    "Weight: 250 lbs": "Gewicht: 125 kg",
    "Weight: 500 lbs": "Gewicht: 250 kg",
    "Weight: 1000 lbs": "Gewicht: 500 kg",
    "Weight: 1500 lbs": "Gewicht: 750 kg",
    "Weight: 125 lbs": "Gewicht: 62,5 kg",
    "Weight: 60 lbs": "Gewicht: 30 kg",
    "Weight: 10 lbs": "Gewicht: 5 kg",
    "Weight: 1 lb": "Gewicht: 0,5 kg",
    "<strong><em>Notes:</em></strong> This noisy rocket is worn as a backpack and allows the user to fly up to 25 MPH (Speed Rating 4). It has a max range of 100 miles and uses the Piloting skill. At Dev II, the rocket pack is much more quiet and has a top speed of 250 MPH (Speed Rating 12). At Dev III, the rocket pack weighs half as much and can propel the user up to 800 MPH (Speed Rating 15)., Weight: 30": "<strong><em>Anmerkungen:</em></strong> Diese laute Rakete wird als Rucksack getragen und ermöglicht es dem Benutzer, mit bis zu 40 km/h zu fliegen (Geschwindigkeit 4). Er hat eine maximale Reichweite von 160 km und benötigt die Fertigkeit Pilot. In ES II ist der Raketenrucksack viel leiser und hat eine Höchstgeschwindigkeit von 400 km/h (Geschwindigkeit 12). In ES III wiegt der Raketenrucksack nur noch halb so viel und kann den Benutzer auf bis zu 1287 km/h beschleunigen (Geschwindigkeit 15)., Gewicht: 15",
    "<strong><em>Notes:</em></strong> This device can detect and identify matter or energy. The targets do not have to be visible, though certain types of matter or energy may interfere. Small scanners are handheld and have a range of 50 yards. Medium sets are backpack-sized and have a range of 500 yards., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Dieses Gerät kann Materie oder Energie aufspüren und identifizieren. Die Ziele müssen nicht sichtbar sein, allerdings können bestimmte Arten von Materie oder Energie stören. Kleine Scanner werden in der Hand gehalten und haben eine Reichweite von 50 Metern. Mittelgroße Geräte sind rucksackgroß und haben eine Reichweite von 500 Metern., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> Ignores Illumination penalties and 4 points of Range or Scale penalties when Aiming or when Noticing objects through it., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Ignoriert beim Zielen oder Hindurchsehen alle Beleuchtungsabzüge sowie bis zu 4 Punkte Abzüge für Entfernung bzw. Größenkategorie., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> An expandable satellite dish and console that can scan heat, light, gravitational forces, electromagnetic waves, radio waves, and any other significant amounts of known matter or energy up to one light year away in space or line of sight planetside. If the accompanying mini satellite is launched, or there are other satellites to connect to, the system can scan a planetary hemisphere., Weight: 20": "<strong><em>Anmerkungen:</em></strong> Eine ausfahrbare Satellitenschüssel und Konsole, die Hitze, Licht, Gravitationskräfte, elektromagnetische Wellen, Radiowellen und jede andere signifikante Menge an bekannter Materie oder Energie bis zu einem Lichtjahr entfernt im Weltraum oder in Sichtweite des Planeten scannen kann. Wenn der zugehörige Minisatellit gestartet wird oder andere Satelliten angeschlossen sind, kann das System eine Planetenhalbkugel scannen., Gewicht: 10",
    "<strong><em>Notes:</em></strong> Once placed around a target’s neck (or similarly vulnerable spot), the collar may be activated by commlink as a free action, which causes the target to make a Vigor roll at –4 or be Stunned. Multiply the cost and weight by Size if the target is larger than Size 1., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Sobald das Halsband dem Ziel um den Hals (oder eine ähnlich verwundbare Stelle) gelegt wurde, kann es durch eine freie Aktion per Komlink aktiviert werden, wodurch das Ziel eine um −4 erschwerte Konstitutionsprobe bestehen muss oder Betäubt wird. Multipliziere die Kosten und das Gewicht mit der Größe, wenn das Ziel größer als Größe 1 ist., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> When activated as a free action, the wearer disappears and reappears instantly at a linked teleporter in a base or starship. If multiple teleporters have been paired with the belt the user may choose which to travel to. A user may also teleport up to 12\" (24 yards) and line of sight as a limited action—this is in addition to his movement., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Wenn er durch eine freie Aktion aktiviert wird, verschwindet der Träger und taucht sofort an einem verknüpften Teleporter in einer Basis oder einem Raumschiff wieder auf. Wenn mehrere Teleporter mit dem Gürtel gekoppelt sind, kann der Benutzer wählen, zu welchem er reisen möchte. Der Benutzer kann sich als begrenzte Aktion zusätzlich zu seiner Bewegung bis zu 12″ (24 Meter) in Sichtweite teleportieren., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> A handheld unit that allows the holder to fly at Pace 6 in zero gravity. Contains energy and fuel for 24 hours of use., Weight: 12": "<strong><em>Anmerkungen:</em></strong> Ein tragbares Gerät, mit dem man in der Bewegungsweite 6 in der Schwerelosigkeit fliegen kann. Enthält Energie und Treibstoff für 24 Stunden Nutzung., Gewicht: 6",
    "<strong><em>Notes:</em></strong> A time dilator is a device usually worn on the wrist like a watch. It can be activated as a limited free action, lasts for five rounds, and while engaged warps time around the user, doubling her Pace and allowing her to ignore 2 points of Multi-Action penalties. After use the dilator must recharge for an hour before it can be used again., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Ein Zeitstrecker wird üblicherweise wie eine Armbanduhr am Handgelenk getragen und kann als begrenzte freie Aktion aktiviert werden. Dadurch verzerrt sich für fünf Runden die Zeit um den Benutzer, wodurch sich seine Bewegungsweite verdoppelt und er 2 Punkte Abzüge für Mehrfachaktionen ignorieren kann. Vor einer erneuten Nutzung muss der Zeitstrecker eine Stunde lang aufgeladen werden., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> While wearing this self-powered device, the character retains full awareness of any changes in the timeline, and is immune to time-based effects such as time grenades or the time stop power. If someone with a time dilator gets within 5\" (10 yards) of a time regulator, the dilator’s effects end immediately., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Wenn der Charakter dieses energieautarke Gerät trägt, ist er sich aller Veränderungen der Zeitlinie bewusst und ist immun gegen zeitbasierte Effekte wie Zeitgranaten oder die Macht Zeitstopp. Wenn sich jemand mit einem Zeitstrecker einem Zeitregulator bis auf 10 Meter nähert, endet die Wirkung des Zeitstreckers sofort., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> This glove allows its wearer to draw a weapon fitted with a matching grip \"tag\" from up to 5\" (10 yards) away. This is a limited free action, and the weapon may weigh no more than five pounds. Additional grip tags are $50 each, installed., Weight: .5": "<strong><em>Anmerkungen:</em></strong> Dieser Handschuh ermöglicht es seinem Träger, eine Waffe mit einem passenden Griff aus bis zu 10 Metern Entfernung heranzuziehen. Dies ist eine begrenzte freie Aktion, und die Waffe darf nicht mehr als 2,5 kg wiegen. Zusätzliche Griffe kosten samt Installation ₡50 pro Stück., Gewicht: 0,25",
    "<strong><em>Notes:</em></strong> A headset that allows users to view and interact with a virtual environment. For an additional three pounds and $1K, the set includes a full-immersion suit that relays physical sensations all over the user’s body., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Ein Headset, mit dem die Benutzer eine virtuelle Umgebung betrachten und mit ihr interagieren können. Für zusätzliche 1,5 kg und ₡1.000 gibt es auch einen Ganzkörperanzug, der körperliche Eindrücke am ganzen Körper vermittelt., Gewicht: 0,5",
    "<strong><em>Notes:</em></strong> The user has an exoskeletal frame that allows him to walk on smooth horizontal and vertical surfaces at half Pace (he may not run). At Dev III the user can move at full Pace, may run, and can generally traverse any surface., Weight: 4": "<strong><em>Anmerkungen:</em></strong> Der Benutzer verfügt über einen Exoskelett-Rahmen, der es ihm ermöglicht, auf glatten horizontalen und vertikalen Flächen mit halber Bewegungsweite zu gehen (aber nicht zu sprinten). Auf ES III kann sich der Benutzer mit voller Bewegungsweite fortbewegen, sprinten und generell jede Oberfläche überqueren., Gewicht: 2",
    "Weight: ×2, Cost: ×5": "Gewicht: ×2, Kosten: ×5",
    "Weight: ×3, Cost: ×100": "Gewicht: ×3, Kosten: ×100",
    "Weight: ×2, Cost: ×10": "Gewicht: ×2, Kosten: ×10",
    "Weight: ×5, Cost: ×5": "Gewicht: ×5, Kosten: ×5",
    "Weight: ×2, Cost: ×2": "Gewicht: ×2, Kosten: ×2",
    "Weight: ×2, Cost: ×50": "Gewicht: ×2, Kosten: ×50",
    "<strong><em>Notes:</em></strong> This small bag removes all toxins and impurities from 12 ounces of water per minute, and can be used about a hundred times before it no longer works., Weight: 1": "<strong><em>Anmerkungen:</em></strong> Dieser kleine Beutel entfernt alle Giftstoffe und Verunreinigungen aus 1 Liter Wasser in drei Minuten und kann etwa 30 Mal verwendet werden., Gewicht: 0,5",
    "Weight: 8": "Gewicht: 4",
    "<strong><em>Notes:</em></strong> The weapon will not fire unless held by the person it’s paired with. At Dev I this is usually a fingerprint device. At Dev II and higher it detects the user’s biorhythms., Weight: —": "<strong><em>Anmerkungen:</em></strong> Die Waffe kann nur abgefeuert werden, wenn sie von der Person gehalten wird, mit der sie gekoppelt wurde. In ES I ist das normalerweise ein Fingerabdruckgerät. Ab ES II erkennt es den Biorhythmus des Benutzers., Gewicht: —",
    "Notes: See page 243., Weight: 10": "Anmerkungen: Siehe Seite 238., Gewicht: 5",
    "Notes: See page 42., Weight: .25": "Anmerkungen: Siehe Seite 42., Gewicht: 0,125",
    "<strong><em>Notes:</em></strong> Tent for two with the same temperature range and duration as the energy sheet above., Weight: 2": "<strong><em>Anmerkungen:</em></strong> Ein Zelt für zwei Personen mit der gleichen Temperaturspanne und Wirkungsdauer wie beim Energieschlafsack., Gewicht: 1",
    "<strong><em>Notes:</em></strong> An omnitool is a personal data device (see page 37) worn as a light bracelet that projects a hard-light console on command. The console provides a computer keyboard, screen, and interface, while the hard-light projector replicates any small, handheld tool. The omnitool generally lasts a month without recharging, though extensive use of power-tool functions shortens this tremendously., Weight: 6": "<strong><em>Anmerkungen:</em></strong> Ein Omnitool ist eine Persönliche Datenassistenz (siehe Seite 37) und wird als leichtes Armband getragen, das auf Kommando eine Hartlicht-Konsole projiziert. Die Konsole bietet eine Computertastatur, einen Bildschirm und ein Interface, während der Hartlicht-Projektor jedes kleine, tragbare Werkzeug nachbildet. Das Omnitool hält in der Regel einen Monat ohne Aufladen durch, doch bei intensiver Nutzung von angetriebenen Hartlichtwerkzeugen verkürzt sich diese Zeitspanne enorm., Gewicht: 3",
    "<strong><em>Notes:</em></strong> Adhesive patches ×4, backpack, flashlight, goggles, nutribar ×10, spacesuit, water container., Weight: 20": "<strong><em>Anmerkungen:</em></strong> Klebeflicken ×4, Nutribar ×10, Raumanzug, Rucksack, Schutzbrille, Taschenlampe, Wasserbehälter., Gewicht: 10",
    "<strong><em>Notes:</em></strong> Adhesive patches ×4, backpack, emergency beacon, flashlight, line projector, nutribar ×30, spacesuit, universal battery ×2, water container., Weight: 25": "<strong><em>Anmerkungen:</em></strong> Klebeflicken ×4, Notrufbake, Nutribar ×30, Raumanzug, Rucksack, Seilspender, Taschenlampe, Universalbatterie ×2, Wasserbehälter., Gewicht: 12,5",
    "<strong><em>Notes:</em></strong> Backpack, bedroll, energy sheet, environment wear, goggles, nutribar ×10, shovel, universal battery, water containers ×2., Weight: 10": "<strong><em>Anmerkungen:</em></strong> Energieschlafsack, Nutribar ×10, Rucksack, Schaufel, Schlafsack, Schutzanzug, Schutzbrille, Universalbatterie, Wasserbehälter ×2., Gewicht: 5",
    "<strong><em>Notes:</em></strong> Backpack, bedroll, energy tent, environment wear, goggles, grappling hook, line projector, nutribar ×10, shovel, universal battery, water container., Weight: 25": "<strong><em>Anmerkungen:</em></strong> Energiezelt, Nutribar ×10, Rucksack, Schaufel, Schlafsack, Schutzanzug, Schutzbrille, Seilspender, Universalbatterie, Wasserbehälter, Wurfanker., Gewicht: 12,5",
    "<strong><em>Notes:</em></strong> Backpack, energy tent, environment wear, flashlight, nutribar ×10, universal battery, water container, water purification filter., Weight: 25": "<strong><em>Anmerkungen:</em></strong> Energiezelt, Nutribar ×10, Rucksack, Schutzanzug, Taschenlampe, Universalbatterie, Wasserbehälter, Wasserreinigungsfilter., Gewicht: 12,5",
    "−2 to be Noticed if hidden": "-2 auf Wahrnehmungsprobe wenn versteckt.",

  };

// Namen der Zusatz-Aktionen (system.actions.additional[].name) – kurze
// UI-Buttons auf den Item-Karten.
const argaActionNameByEn = {
    "AP Ammo": "PB-Munition",
    "Acid Damage": "Säureschaden",
    "Apply Cards": "Karte(n) anbieten",
    "Apply Effect": "Effekt anwenden",
    "Apply Status": "Status anwenden",
    "Athletics (throwing)": "Athletik (Werfen)",
    "Attempt to Acquire Skill": "Fertigkeit erwerben",
    "Bash": "Zuschlagen",
    "Bash (d12)": "Hieb (W12)",
    "Burn": "Verbrennen",
    "HE Ammo LBT (II)": "HE-Munition GFS (II)",
    "HE Ammo LBT (III)": "HE-Munition GFS (III)",
    "HE Ammo LBT (V)": "HE-Munition GFS (V)",
    "Cook grenade": "Granate vorzünden",
    "Damage (3d6)": "Schaden (3W6)",
    "Draw Card": "Karte ziehen",
    "Evade Breath": "Wegspringen (Odem)",
    "Evade Burn": "Wegspringen (Verbrennen)",
    "Evade Spit": "Wegspringen (Spucke)",
    "Evade Swallow Whole": "Wegspringen (Verschlingen)",
    "Explode": "Explodieren",
    "Fear Check": "Furchtprobe",
    "Fear Roll": "Wurf auf Furchttabelle",
    "Fighting": "Kämpfen",
    "Frenzy": "Schneller Angriff",
    "Grapple": "Ringen",
    "Guided Weapon": "Gelenkte Waffe",
    "Heal Selected": "Ausgewählte heilen",
    "Hollowpoints": "Hohlspitzgeschosse",
    "Impaled Damage": "Schaden (Aufgespießt)",
    "Improved Frenzy": "Blitzschneller Angriff",
    "Knockout Poison": "K.O.-Gift",
    "Lethal Poison": "Tödliches Gift",
    "Lingering Acid Damage": "Anhaltender Säureschaden",
    "Matter Cutter (II)": "Materieschneider (II)",
    "Matter Disintegrator": "Materiedesintegrator",
    "Mild Poison": "Leichtes Gift",
    "Opposed Strength": "Vergleichende Stärkeprobe",
    "Overcharge": "Überladen",
    "Paralysis": "Lähmung",
    "Paralyzing Poison": "Lähmendes Gift",
    "Posion Damage": "Giftschaden",
    "Pounce (Wild Attack)": "Anspringen (Rücksichtsloser Angriff)",
    "ROF 2": "FR 2",
    "ROF 3": "FR 3",
    "ROF 4": "FR 4",
    "ROF 5": "FR 5",
    "ROF2": "FR 2",
    "ROF3": "FR 3",
    "ROF4": "FR 4",
    "Rending Attack": "Zerfleischen",
    "Resist": "Widerstehen",
    "Resist (Vigor)": "Widerstehen (Konstitution)",
    "Resist Discharge": "Widerstehen (Entladung)",
    "Resist Drain": "Widerstehen (Entzug)",
    "Resist Gullet": "Widerstehen (Schlund)",
    "Resist Hypnotism": "Widerstehen (Hypnose)",
    "Resist Paralysis": "Widerstehen (Lähmung)",
    "Resist Paralysis (-4)": "Widerstehen (Lähmung, -4)",
    "Resist Poison": "Widerstehen (Gift)",
    "Resist Possession": "Widerstehen (Besessenheit)",
    "Resist Rad. Sickness": "Widerstehen (Strahlenkrankheit)",
    "Resist Radiation": "Widerstehen (Strahlung)",
    "Resist Roar": "Widerstehen (Gebrüll)",
    "Resist Stun vs Raise": "Widerstehen (Betäubung, vs. Steigerung)",
    "Resist Stun vs Success": "Widerstehen (Betäubung, vs. Erfolg)",
    "Resist Test (Smarts)": "Herausforderung widerstehen (Verstand)",
    "Resist Test (Spirit)": "Herausforderung widerstehen (Willenskraft)",
    "Save vs Poison (vs Raise)": "Rettung gegen Gift (vs. Steigerung)",
    "Save vs Poison (vs Success)": "Rettung gegen Gift (vs. Erfolg)",
    "Shake Off": "Effekt abschütteln",
    "Shake Off (Strong)": "Effekt abschütteln (Stark)",
    "Six Attacks": "Sechs Angriffe",
    "Spirit": "Willenskraft",
    "Spirit (Raise)": "Willenskraft (Steigerung)",
    "Stab & Grab": "Erstechen und Ergreifen",
    "Support (Performance)": "Unterstützen (Darbietung)",
    "Support (Persuasion)": "Unterstützen (Überreden)",
    "Test (Intimidation)": "Herausfordern (Einschüchtern)",
    "Test (Taunt)": "Herausfordern (Provozieren)",
    "Touch Attack": "Berührungsangriff",
    "Try to Escape": "Fluchtversuch",
    "Unwilling Target": "Unwilliges Ziel",
    "Vigor": "Konstitution",
    "Vigor (Raise)": "Konstitution (Steigerung)",
    "Cutting Torch (II)": "Schneidbrenner (II)",
    "Damage to Suit": "Schaden am Anzug",
    "Detonation (LBT)": "Detonation (GFS)",
    "Resist Knock Back": "Widerstehen (Zurückwerfen)",
    "Resist Stun": "Widerstehen (Betäubung)",
    "Black Hole Draw": "Sog des Schwarzen Lochs",
    "Resist Black Hole vs Raise": "Widerstehen (Schwarzes Loch, vs. Steigerung)",
    "Resist Black Hole vs Success": "Widerstehen (Schwarzes Loch, vs. Erfolg)",
    "Area of Effect (10\")": "Wirkungsbereich (10\")",
    "Regain Control (Repair Success)": "Kontrolle wiedererlangen (Reparieren, Erfolg)",
    "Regain Control (Repair Raise)": "Kontrolle wiedererlangen (Reparieren, Steigerung)",
    "Regain Control (Electronics Success)": "Kontrolle wiedererlangen (Elektronik, Erfolg)",
    "Regain Control (Electronics Raise)": "Kontrolle wiedererlangen (Elektronik, Steigerung)",
    "Regain Control (Hacking Success)": "Kontrolle wiedererlangen (Hacken, Erfolg)",
    "Regain Control (Hacking Raise))": "Kontrolle wiedererlangen (Hacken, Steigerung)",
    "Never Seen Target": "Ziel nie gesehen",
    "Oppose Scrying": "Widerstehen (Ausspähung)",
    "Target on Different Planet+": "Ziel auf anderem Planeten+",
    "Oppose Telekinesis": "Widerstehen (Telekinese)",
    "Power": "Mächtig",
    "Power (Raise)": "Mächtig (Steigerung)",
    "Bash (Raise)": "Hieb (Steigerung)",
    "Oppose Squeeze": "Widerstehen (Telekinetischer Druck)",
    "New Action": "Neue Aktion",
    "3RB": "3F",
    "HE Ammo LBT (I)": "HE-Munition GFS (I)",
    "HE Ammo LBT (IV)": "HE-Munition GFS (IV)",
    "Long Range": "Weite Entfernung",
    "Medium Range": "Mittlere Entfernung",
    "Piloting": "Pilot",
    "ROF 2 - Slugs": "FR 2 - Flintenlaufgeschosse",
    "ROF 3 - Slugs": "FR 3 - Flintenlaufgeschosse",
    "Resist Freeze": "Widerstehen (Gefrierstrahl)",
    "Resist Freeze vs Raise": "Widerstehen (Gefrierstrahl, vs. Steigerung)",
    "Resist Stun Ray": "Widerstehen (Betäubungsstrahl)",
    "Resist Stun Ray vs Raise": "Widerstehen (Betäubungsstrahl, vs. Steigerung)",
    "Slugs": "Flintenlaufgeschosse",
    "Use Piloting to Fight": "Mit Pilot kämpfen",
    "Globule (10/20/40, MBT)(III)": "Klumpen (10/20/40, MFS)(III)",
    // GRW-Aktionen in eingebetteten Items übersetzt der gleichnamige Converter
    // des Moduls argas-swade-translation-german. Hier bewusst nicht doppeln:
    // beide schreiben denselben Pfad, bei abweichenden Werten entschiede die
    // Auswertungsreihenfolge.
    "Evade Acid Blood/Viscera": "Wegspringen (Säureblut/Eingeweide)",
    "One Wound of Acid Spray": "Säureschaden (eine Wunde)",
    "Two Wounds of Acid Spray": "Säureschaden (ab zwei Wunden)",
    "High Explosive": "Hochexplosiv",
    "Hot Potato": "Heiße Kartoffel",
    "Hot Potato (on Hold)": "Heiße Kartoffel (aufgespart)",
    "Resist Energy Drain": "Widerstehen (Lebenskraftentzug)",
    "Resist Focus Stun": "Widerstehen (Betäubung, fokussiert)",
    "Warp Surge": "Welle der Leere",

  };

// Akteure des Abenteuers, deren Eigenname deutsch wie englisch lautet und deren
// Kompendium-Vorlage anders heißt. Babele verwirft Angaben des Abenteuer-Eintrags,
// die dem Original gleichen, und übernimmt dann Name bzw. Token-Namen der Vorlage
// (document-converter.js, _fromPack). Schlüssel: Akteur-ID im Abenteuer; der
// Abenteuer-Import behält sie.
const argaAbenteuerEigennamen = {
  "87UUOGar0mwHmrjm": { tokenName: "Adventurer" },                  // Vorlage: Galactic Exploration Vessel (Class V)
  "xiX0NbPc8YTdRfFb": { tokenName: "Opulence" },                    // Vorlage: Corvette (Class IV)
  "Rz1idV0Gdl4p53Ih": { name: "Parody", tokenName: "Parody" },      // Vorlage: Hacker
};

// Akteursname im bestiary-Pack (Pack-Zuordnung "name"): wie das eingebaute Feld
// die Eintrags-Übersetzung, aber Eigennamen aus dem Abenteuer zuerst. `extract`
// legt den englischen Namen in flags.babele.originalPayload ab wie beim
// eingebauten Feld; ohne sie fehlt er dort (Welt-Konverter, Zurückstellen).
function argaActorName(_name, translation, source) {
  const eigenname = argaAbenteuerEigennamen[source?._id]?.name;
  if (eigenname) return eigenname;
  if (typeof translation === 'string' && translation) return translation;
  return undefined;
}
argaActorName.extract = (name) => name;

// Ausprägungen der Mächte (system.trapping). Nötig für in Akteure eingebettete
// power-Items: dort liefert Babele keine Eintragsdaten, ohne diese Karte bliebe
// die Ausprägung englisch. Schlüssel ist der englische Text, je Macht eindeutig.
const argaPowerTrappingByEn = {
  "A wave of the hand, magic wand, steely gaze.": "Eine Handbewegung, ein Zauberstab, ein stählerner Blickangriff.",   // Backwash
  "Fire, ice, thorns, force, bones, energy.": "Feuer, Eis, Dornen, Kraftfeld, Knochen, Energie.",   // Barrier
  "The caster concentrates and gestures with his hands.": "Der Wirker konzentriert sich und gestikuliert mit den Händen.",   // Beast Friend
  "Balls of fire, ice, light, darkness, colored bolts, swarm of insects": "Bälle aus Feuer, Eis, Licht, Dunkelheit, farbige Geschosse, Insektenschwärme.",   // Blast
  "Fire, ice, light, darkness, colored bolts, a stream of insects": "Feuer, Eis, Licht, Dunkelheit, farbige Geschosse, Insektenschwärme.",   // Bolt
  "Physical change, glowing aura, potions": "Körperliche Veränderung, leuchtende Aura, Tränke.",   // Boost Trait
  "Hypnotic lights, brief illusions, loud noises.": "Hypnotisches Licht, kurze Illusionen, laute Geräusche.",   // Confusion
  "Hard light, nanotech.": "Hartlicht, Nanotech.",   // Create Item
  "Mystical shield, gust of wind, phantom servant that intercepts missiles": "Mystischer Schild, Windstoß, Geist der Geschosse abfängt.",   // Deflection
  "Waving hands, whispered words.": "Handgewedel, geflüsterte Worte.",   // Detect/Conceal Arcana
  "Waving hands, whispered words": "Handgewedel, geflüsterte Worte.",   // Dispel
  "Prayer, whispered words, gestures": "Gebete, geflüsterte Worte, Gesten.",   // Drain Power Points
  "Concentration, a warm or sympathetic smile, exchanging a pleasantry": "Konzentration, ein warmes oder mitfühlendes Lächeln, Nettigkeiten austauschen.",   // Empathy
  "Glue bomb, vines, handcuffs, webs.": "Leimbombe, Ranken, Handschellen, Netze.",   // Entangle
  "A mark on the forehead, potions, gills.": "Ein Zeichen auf der Stirn, Tränke, Kiemen.",   // Environmental Protection
  "Invisibly marked targets, guiding winds, eagle eyes": "Mega-Zoom-Brille, Projektion des eigenen Bewusstseins, Adleraugen.",   // Farsight
  "Gestures, eldritch energy, cold chills": "Gesten, unheimliche Energie, kaltes Schaudern.",   // Fear
  "Whirlwind, chaotic poltergeists, repulsion field": "Wirbelwind, chaotische Poltergeister, Abstoßungsfeld.",   // Havoc
  "Laying on hands, touching the victim with a holy symbol, prayer": "Hände auflegen, das Opfer mit einem heiligen Symbol berühren, Gebete.",   // Healing
  "Magical spells, holograms, \"ethereal materializers\"": "Magische Zauberformeln, Hologramme, „Äthermaterialisatoren“",   // Illusion
  "Powder, potion, iridescent lights": "Pulver, Trank, schillernde Lichter.",   // Invisibility
  "Illusionary torch, sunlight, darkness, thick fogs": "Illusionäre Fackel, Sonnenlicht, Dunkelheit, dichter Nebel.",   // Light / Darkness
  "Headpieces, talismans, of Tao or other gods, crystals": "Kopfschmuck, Talismane von Tao oder anderen Göttern, Kristalle.",   // Mind Link
  "Psionic invasion, soulsight": "Psionisches Eindringen, Seelensicht.",   // Mind Reading
  "A noxious drink, parasites, touching the target's temples": "Ein abscheuliches Getränk, Parasiten, Berührung der Schläfen des Ziels.",   // Mind Wipe
  "Touching the object, glowing hands.": "Gegenstand berühren, leuchtende Hände.",   // Object Reading
  "A mystical glow, hardened skin, ethereal armor, a mass of nanites": "Ein mystisches Leuchten, gehärtete Haut, ätherische Rüstung, eine Masse aus Naniten.",   // Protection
  "Glowing eyes, trance-like state, a swinging pocket watch, voodoo dolls.": "Leuchtende Augen, tranceartiger Zustand, eine baumelnde Taschenuhr, Voodoo-Puppen.",   // Puppet
  "Prayer, tonics": "Gebete, Tonikum",   // Relief
  "Elaborate ceremonies, rare plants, magical amulets, divine intervention": "Komplexe Zeremonien, seltene Pflanzen, magische Amulette, göttliche Intervention.",   // Resurrection
  "Slowing time, blurred motion, a slippery patch of oil or ice": "Verlangsamte Zeit, verschwommene Bewegungen, ein rutschiger Fleck Öl oder Eis.",   // Sloth/Speed
  "A lullaby, blowing powder or sand at targets": "Ein Wiegenlied, Pulver oder Sand auf die Ziele pusten.",   // Slumber
  "A colored glow, runes, sigils, crackling energy, barbs grow from the blade": "Ein farbiges Leuchten, Runen, knisternde Energie, Stacheln (die aus der Klinge wachsen).",   // Smite
  "Magical effects, a brief ripple in the air, a bell or chime that starts or stops ringing": "Magische Effekte, ein kurzes Kräuseln in der Luft, eine Glocke oder ein Klingen, das beginnt oder aufhört.",   // Sound/Silence
  "Words, pictures, hand motions": "Worte, Bilder, Handbewegungen.",   // Speak Language
  "Bolts of energy, stun bombs, sonic booms, burst of blinding light": "Energiegeschosse, Betäubungsbomben, Überschallknall, blendendes Licht.",   // Stun
  "Clay figure that grows into a servant, a tattoo that comes to life.": "Lehmfigur, die zu einem Diener heranwächst; eine Tätowierung, die zum Leben erwacht.",   // Summon Ally
  "A wave of the hand, magic wand, steely gaze": "Ein Wedeln mit der Hand, Zauberstab, stählerner Blick.",   // Telekinesis
  "A cloud of smoke, \"phasing\" out, change into a bolt of lightning": "Eine Wolke aus Rauch; „Ausblenden“; Verwandlung in einen Blitz.",   // Teleport
  "Spider-like visage, prickly hairs on hands and feet": "Spinnenartiges Aussehen, stachelige Haare an Händen und Füßen.",   // Wall Walker
  "Gestures, prayer, whispered words, concentration": "Gesten, Gebete, geflüsterte Worte, Konzentration.",   // Warrior's Gift
};

// Fertigkeits-/Attributnamen für Trait-Verweise in Aktionen.
const argaTraitByEn = {
    "Persuasion": "Überreden",
    "Intimidation": "Einschüchtern",
    "Fighting": "Kämpfen",
    "Athletics": "Athletik",
    "Vigor": "Konstitution",
    "Strength": "Stärke",
    "Shooting": "Schießen",
    "Healing": "Heilen",
    "Notice": "Wahrnehmung",
    "Stealth": "Heimlichkeit",
    "Common Knowledge": "Allgemeinwissen",
    "Academics": "Geisteswissenschaften",
    "Battle": "Kriegskunst",
    "Boating": "Seefahrt",
    "Driving": "Fahren",
    "Electronics": "Elektronik",
    "Faith": "Glaube",
    "Focus": "Fokus",
    "Gambling": "Glücksspiel",
    "Hacking": "Hacken",
    "Occult": "Okkultismus",
    "Performance": "Darbietung",
    "Piloting": "Pilot",
    "Psionics": "Psionik",
    "Repair": "Reparieren",
    "Research": "Recherche",
    "Riding": "Reiten",
    "Science": "Naturwissenschaften",
    "Spellcasting": "Zaubern",
    "Survival": "Überleben",
    "Taunt": "Provozieren",
    "Thievery": "Diebeskunst",
    "Weird Science": "Verrückte Wissenschaft",
    "Agility": "Geschick",
    "Smarts": "Verstand",
    "Spirit": "Willenskraft"
  };

Hooks.once('init', () => {
  argaRegisterSettings();
});

// Der Original-Font „Sovereign" hat keine Umlaute und wird durch
// „Poppins-ExtraBold" ersetzt. Das @font-face wird zur Laufzeit in den <head>
// gehängt und steht damit hinter dem Original-Stylesheet - bei gleichem
// font-family-Namen gewinnt die zuletzt deklarierte Regel.
function argaInjectFontOverride() {
  const style = document.createElement('style');
  style.id = `${MODULE_ID}-font-override`;
  style.textContent = [
    '@font-face{',
    'font-family:Sovereign;',
    `src:url(modules/${MODULE_ID}/assets/fonts/Poppins-ExtraBold.ttf) format("truetype");`,
    'font-display:auto;font-style:normal;font-weight:400;font-stretch:100%',
    '}',
  ].join('');
  document.head.appendChild(style);
}

// Fehlt das Originalmodul, dauerhaft warnen.
Hooks.once('ready', () => {
  if (argaModuleDisabled()) return;
  if (!originalActive()) {
    ui.notifications?.error('Arga\'s SWADE SciFi Companion (German): Das Originalmodul „Savage Worlds Science Fiction Companion“ ist nicht aktiv – es findet keine Übersetzung statt. Bitte aktiviere das kostenpflichtige Originalmodul.', { permanent: true });
    return;
  }
  if (argaActive()) argaInjectFontOverride();
});

// Deutsche Namen für grants[]-Verweise: Schlüssel = UUID des referenzierten
// Items, Wert = deutscher Name wie im jeweiligen Pack. Der Converter heißt
// bewusst "scifiGrantsTranslation" und nicht "grantsTranslation" - unter dem
// allgemeinen Namen überschreibt ihn der gleichnamige Converter des GRW-Moduls,
// das alphabetisch später lädt.
const argaGrantNameByUuid = {
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI000": "Rundumsicht (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI001": "Säureblut (1)",
    "Compendium.swade-scifi-companion.abilities.Item.ZtPS3UtrGDZwMygV": "Säureblut (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI002": "Zusätzliche Aktion (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI003": "Fremdartige Gestalt (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI004": "Atmosphärische Abhängigkeit (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI005": "Biss (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI006": "Blutlos (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI007": "Odemangriff (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI008": "Tarnung (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI009": "Kann nicht heilen (1)",
    "Compendium.swade-scifi-companion.abilities.Item.d6i1crnkjrg1K2st": "Centaux Wuchtig",
    "Compendium.swade-scifi-companion.abilities.Item.4969og7zul2p65Od": "Centaux Offensichtlich",
    "Compendium.swade-scifi-companion.abilities.Item.8dwcm9iofb7OxXFb": "Centaux Bewegungsweite +2",
    "Compendium.swade-scifi-companion.abilities.Item.lj1ppaxi4pAQJxIg": "Centaux Größe +2",
    "Compendium.swade-scifi-companion.abilities.Item.906ez7hjy0lTYYj4": "Centaux Stabiler Stand",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI010": "Kaltblütig (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI011": "Gemeinschaft (1)",
    "Compendium.swade-scifi-companion.abilities.Item.HtnekC3L4eTDmo3s": "Wurf hinauszögern",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI012": "Dunkelsicht (1)",
    "Compendium.swade-scifi-companion.abilities.Item.zHqb5AQTA29hFzn4": "Winzling (1)(Klein, Größe -2)",
    "Compendium.swade-scifi-companion.abilities.Item.BOyvhwQthNPHqguY": "Winzling (1)(Winzig, Größe -4)",
    "Compendium.swade-scifi-companion.abilities.Item.RHlPApmVT5pc1lzt": "Winzling (1)(Sehr klein, Größe -3)",
    "Compendium.swade-scifi-companion.abilities.Item.asfadczz04rwMsne": "Draken Ruppig",
    "Compendium.swade-scifi-companion.abilities.Item.0k8ueptinuyvjSY4": "Draken Hartes Haupt",
    "Compendium.swade-scifi-companion.abilities.Item.drehzazocsjjKH1n": "Draken Langsam",
    "Compendium.swade-scifi-companion.abilities.Item.4dyp74n5o2kcxn9A": "Draken Stark",
    "Compendium.swade-scifi-companion.abilities.Item.2cuwaa9fizleFAut": "Draken Robustheit +2",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI014": "Echoortung (1)",
    "Compendium.swade-scifi-companion.abilities.Item.3rh6nqc3hgxW94lo": "Elementare Wuchtig",
    "Compendium.swade-scifi-companion.abilities.Item.jbg6eqa0i2ofMvpj": "Elementare Dumm",
    "Compendium.swade-scifi-companion.abilities.Item.5ttj8juknbcz9Es5": "Elementare Verringerte Bewegungsweite",
    "Compendium.swade-scifi-companion.abilities.Item.j7b1rjco03WbQrGT": "Elementare Größe +1",
    "Compendium.swade-scifi-companion.abilities.Item.ar24augmrzgdn9yM": "Elementare Stark",
    "Compendium.swade-scifi-companion.abilities.Item.b9jba2xmwe1ZvLec": "Elementare Robust +2",
    "Compendium.swade-scifi-companion.abilities.Item.8ZZYzWJWx8qpQneV": "Lebenskraftentzug",
    "Compendium.swade-scifi-companion.abilities.Item.V5pGMOJSHfSp6nhj": "Lebenskraftentzug",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI015": "Energiegestalt (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI016": "Zusätzliche Gliedmaßen (2)",
    "Compendium.swade-scifi-companion.abilities.Item.9isznxf4plUalDX7": "Floraner Blutlos",
    "Compendium.swade-scifi-companion.abilities.Item.6c87r2jr9mv50JmA": "Floraner Abhängigkeit (Sonnenlicht)",
    "Compendium.swade-scifi-companion.abilities.Item.bdnn5fjshaoiAnO3": "Floraner Anfälligkeit für Naturgewalten (Hitze/Feuer)",
    "Compendium.swade-scifi-companion.abilities.Item.9re3qxd24t0zZwrl": "Floraner Zäh",
    "Compendium.swade-scifi-companion.abilities.Item.0g4ptdu81eus02ce": "Floraner Keine lebenswichtigen Organe",
    "Compendium.swade-scifi-companion.abilities.Item.pdt5p7x6i7jcD6CP": "Floraner Geringeres Schlafbedürfnis",
    "Compendium.swade-scifi-companion.abilities.Item.aw18udyewqizeBSu": "Amorphe Cyberresistent",
    "Compendium.swade-scifi-companion.abilities.Item.67ac8u55besWQYFd": "Amorphe Amorph",
    "Compendium.swade-scifi-companion.abilities.Item.7e1bl9kzqpbocZ98": "Amorphe Regeneration",
    "Compendium.swade-scifi-companion.abilities.Item.g0ncw8497tw70hsb": "Amorphe Schwäche",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI017": "Amorph (1)",
    "Compendium.swade-scifi-companion.abilities.Item.1x6KACO7Bjt9Iivu": "Gen-Schufter Atmosphärische Abhängigkeit",
    "Compendium.swade-scifi-companion.abilities.Item.b0yPVeV4Lb0UIpS6": "Gen-Schufter Fit",
    "Compendium.swade-scifi-companion.abilities.Item.n4Idqo0Qc1lowHyG": "Gen-Schufter Stark",
    "Compendium.swade-scifi-companion.abilities.Item.0ew0jzj0k45qUK2K": "Gen-Soldaten Kampfreflexe",
    "Compendium.swade-scifi-companion.abilities.Item.o3v3bchnv4luBQZf": "Gen-Soldaten Schmerzresistenz",
    "Compendium.swade-scifi-companion.abilities.Item.1tmaofghephjNrcr": "Gen-Soldaten Skrupellos (schwer)",
    "Compendium.swade-scifi-companion.abilities.Item.ctf35perhfk0qaBd": "Gen-Soldaten Robustheit +1",
    "Compendium.swade-scifi-companion.abilities.Item.d1va44htxgraL0fO": "Gen-Soldaten Ausgebildet für den Krieg",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI018": "Schärfere Sinne (3)",
    "Compendium.swade-scifi-companion.abilities.Item.GQBu41d1jOfuJrom": "Heiße Kartoffel",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI019": "Hülle (1)",
    "Compendium.swade-scifi-companion.abilities.Item.3ylwg1e9gziK7lDG": "Insektoide Rundumsicht",
    "Compendium.swade-scifi-companion.abilities.Item.hbf5u7e3e4proJvg": "Insektoide Panzerung +2",
    "Compendium.swade-scifi-companion.abilities.Item.9lyrs3fieqdcvi3G": "Insektoide Kann nicht sprechen",
    "Compendium.swade-scifi-companion.abilities.Item.9xadbb3b7ptAy9iZ": "Insektoide Klauen",
    "Compendium.swade-scifi-companion.abilities.Item.fbuvj2jj1dtlWVUD": "Insektoide Gemeinschaft",
    "Compendium.swade-scifi-companion.abilities.Item.1zme1otein2O4sbv": "Insektoide Außenseiter (leicht)",
    "Compendium.swade-scifi-companion.abilities.Item.ahjkep6q81b7wLmO": "Insektoide Trennungsangst",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI020": "Interface (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI021": "Unsichtbarkeit (1)",
    "Compendium.swade-scifi-companion.abilities.Item.SnLs8o5znJMYvQeP": "Springer",
    "Compendium.swade-scifi-companion.abilities.Item.kkwvs5krftE88RZU": "Wechselbälger Cyberresistent",
    "Compendium.swade-scifi-companion.abilities.Item.kl25nvbt0pbfr1hH": "Wechselbälger Keine lebenswichtigen Organe",
    "Compendium.swade-scifi-companion.abilities.Item.06po3tk7pr8CXpt5": "Wechselbälger Außenseiter (leicht)",
    "Compendium.swade-scifi-companion.abilities.Item.552jdmwpbxytpHij": "Wechselbälger Gestaltwandeln",
    "Compendium.swade-scifi-companion.abilities.Item.TewT3UIZi95YE9rH": "Geistlos",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI022": "Mods (1)",
    "Compendium.swade-scifi-companion.abilities.Item.tyFC440W1pywE7Aa": "Dunkelsicht",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI023": "Keine Hände (1)",
    "Compendium.swade-scifi-companion.abilities.Item.lfm4FKTYWZFFxh5d": "Schlick",
    "Compendium.swade-scifi-companion.abilities.Item.91jkhozzxso4polb": "Orakel Gefahrensinn",
    "Compendium.swade-scifi-companion.abilities.Item.49qxj0w15zyC57QZ": "Orakel Zerbrechlich",
    "Compendium.swade-scifi-companion.abilities.Item.40mz54tk4ipRbBNs": "Orakel Telepathie",
    "Compendium.swade-scifi-companion.abilities.Item.TgY7dvvUeERky1e7": "Rudeltaktiken",
    "Compendium.swade-scifi-companion.abilities.Item.qeladZ6Utrow35pj": "Giftige Berührung (1)",
    "Compendium.swade-scifi-companion.abilities.Item.nkEUbPWKGbkZcKWM": "Giftige Berührung (1) (spucken oder schleudern)",
    "Compendium.swade-scifi-companion.abilities.Item.uNNKebt1i52FlWJK": "Psi-Biest",
    "Compendium.swade-scifi-companion.abilities.Item.1znomvvc9ob4wH0f": "Vierarmige Zusätzliche Aktion",
    "Compendium.swade-scifi-companion.abilities.Item.5y55f6d41blHzohZ": "Vierarmige Volksfeind",
    "Compendium.swade-scifi-companion.abilities.Item.7j5s2pkvivhd0hR3": "Vierarmige Zusätzliche Gliedmaßen",
    "Compendium.swade-scifi-companion.abilities.Item.5j0a0rhnagdU6PwH": "Vierarmige Zerbrechlich",
    "Compendium.swade-scifi-companion.abilities.Item.0bwoj1bu9h9ImQon": "Vierarmige Dünnhäutig",
    "Compendium.swade-scifi-companion.abilities.Item.09lba8ev58tyIxlf": "Racker Volksfeind (Insektoide)",
    "Compendium.swade-scifi-companion.abilities.Item.9kzzel16bmv435fw": "Racker Winzlinge",
    "Compendium.swade-scifi-companion.abilities.Item.4etdb8tklgfqlDdo": "Racker High Tech (schwer)",
    "Compendium.swade-scifi-companion.abilities.Item.kxl2arg3zzIf7sOq": "Racker Verringerte Bewegungsweite",
    "Compendium.swade-scifi-companion.abilities.Item.0s003dj0pmw5ly7t": "Racker Willensstark",
    "Compendium.swade-scifi-companion.abilities.Item.060G3YxUdjMOb7oK": "Zerfleischen",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI025": "Abstoßend (1)",
    "Compendium.swade-scifi-companion.abilities.Item.8tmna7riaa7qPxT3": "Parasiten Gemeinschaft",
    "Compendium.swade-scifi-companion.abilities.Item.6enmkng1a3q3IQya": "Parasiten Hülle",
    "Compendium.swade-scifi-companion.abilities.Item.1s0c1ejfo3cSj4rb": "Parasiten Außenseiter (leicht)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI026": "Roboter (1)",
    "Compendium.swade-scifi-companion.abilities.Item.g0x1hlj2bv5NYa4X": "Roboter Asimov-Schaltungen",
    "Compendium.swade-scifi-companion.abilities.Item.7rk6mc2lcpgMGZbh": "Roboter Konstrukt",
    "Compendium.swade-scifi-companion.abilities.Item.b8ntkivpdkiiugv2": "Roboter Programmiert",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI027": "Trennungsangst (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI028": "Gestaltwandeln (1)",
    "Compendium.swade-scifi-companion.abilities.Item.6dlslk1l7qoL8Oaa": "Hirte Aura der Tapferkeit",
    "Compendium.swade-scifi-companion.abilities.Item.94sx9ahv0aaKrJHn": "Wandler Interner Fokus",
    "Compendium.swade-scifi-companion.abilities.Item.6ocszkiz7dlLRz78": "Wandler Regeneration (Langsam)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI029": "Krankheitsanfällig (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI030": "Weltraumreisender (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI031": "Stabiler Stand (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI032": "Betäuben (1)",
    "Compendium.swade-scifi-companion.abilities.Item.kowIR8T0EhFKG4du": "Betäuben (1)",
    "Compendium.swade-scifi-companion.abilities.Item.77Rq228S2e2NJCCa": "Verschlingen",
    "Compendium.swade-scifi-companion.abilities.Item.2jxvp396x7eYioh3": "Synthetische Wesen Keine Selbstheilung",
    "Compendium.swade-scifi-companion.abilities.Item.8y9cs1wa0eoeaXNW": "Synthetische Wesen Immunität gegen Krankheiten und Gifte",
    "Compendium.swade-scifi-companion.abilities.Item.m4ypfl67u1FIF41Q": "Synthetische Wesen Programmiert",
    "Compendium.swade-scifi-companion.abilities.Item.9757kkkqe3tD6uLi": "Synthetische Wesen Weltraumreisender",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI033": "Telepathie (1)",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI034": "Tentakel (2)",
    "Compendium.swade-scifi-companion.abilities.Item.Cdgkc4teZqTV6fE8": "Trampeln",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI035": "Untot (1)",
    "Compendium.swade-scifi-companion.abilities.Item.HcsSAcveyRZKBFf1": "Unaufhaltsam",
    "Compendium.swade-scifi-companion.abilities.Item.16e1yi1cbzcX4i8C": "Leerlinge Blutlos",
    "Compendium.swade-scifi-companion.abilities.Item.1losrzcr7rzZ0WN5": "Leerlinge Kann nicht sprechen",
    "Compendium.swade-scifi-companion.abilities.Item.9ar4xofw674wyoO4": "Leerlinge Neugierig",
    "Compendium.swade-scifi-companion.abilities.Item.0blmstkbr3fucnCL": "Leerlinge Energiegestalt",
    "Compendium.swade-scifi-companion.abilities.Item.1vd1kh77c9cU3hs6": "Leerlinge Außenseiter (leicht)",
    "Compendium.swade-scifi-companion.abilities.Item.65i7keqtqgoDBlD5": "Leerlinge Trennungsangst",
    "Compendium.swade-scifi-companion.abilities.Item.0bk40m56rn3s6rJz": "Leerlinge Weltraumreisender",
    "Compendium.swade-scifi-companion.abilities.Item.tPKONVX5GwGA2aUG": "Welle der Leere",
    "Compendium.swade-scifi-companion.abilities.Item.4yztphclckj245KE": "Former Hyperraum",
    "Compendium.swade-scifi-companion.abilities.Item.3fv3nfpxiha3dXVE": "Yetis Groß",
    "Compendium.swade-scifi-companion.abilities.Item.866n7dwjpqu38rrd": "Yetis Widerstand gegen Naturgewalten (Kälte)",
    "Compendium.swade-scifi-companion.abilities.Item.1h203jt1hn6jkmru": "Yetis Umweltschwäche (Hitze)",
    "Compendium.swade-scifi-companion.abilities.Item.6i9r4v4h2t4bkAph": "Yetis Größe +2",
    "Compendium.swade-scifi-companion.abilities.Item.9b99jo2cwdeFRk6j": "Yetis Stark",
    "Compendium.swade-core-rules.swade-personal-weapons.Item.1TUtzm0rkTg1gyXo": "Klauen",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV001": "Offene Kanzel",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV003": "Zerbrechlich",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV008": "Kommandostation",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV011": "Flugkörperabwehr / Elektronische Gegenmaßnahmen",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV012": "Panzerung",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV017": "Selbstversiegelung",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV022": "Traumaset",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV027": "Sprungrucksack",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV028": "Magnetpads",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV034": "Integrierte Ausrüstung",
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV035": "Stabilisator",
    "Compendium.swade-scifi-companion.gear.Item.jK1LwLDpiLwb0020": "Materieschneider",
    "Compendium.swade-scifi-companion.weapons.Item.AoBR1W2LOTHU3001": "FW, Mittleres Maschinengewehr",
    "Compendium.swade-scifi-companion.weapons.Item.FPByNIWbUJQpg000": "FW, Granatwerfer Fragment (I)",
    "Compendium.swade-scifi-companion.weapons.Item.Fr5IExnnBR32O000": "FW, Leichte Autokanone (I)",
    "Compendium.swade-scifi-companion.weapons.Item.aE2HqyY5P0aea021": "Vibro-Schwert",
    "Compendium.swade-scifi-companion.weapons.Item.i9F5hI8mIL6cjvIN": "Gyrojet-Gewehr (I)",
    "Compendium.swade-core-rules.swade-hindrances.Item.97ulajnqpnVgGb63": "Schwur",
    "Compendium.swade-core-rules.swade-hindrances.Item.3TveHrFMTPSI9iA4": "Ehrenkodex",
    "Compendium.swade-core-rules.swade-skills.Item.5qXzjDHdjaeYnBod": "Glaube",
    "Compendium.swade-core-rules.swade-skills.Item.3urCcNYxoelufQwp": "Fokus",
    "Compendium.swade-core-rules.swade-skills.Item.bkrB9AajSCSA6eIY": "Psionik",
    "Compendium.swade-core-rules.swade-skills.Item.LMe7vPP4Y1n3c0Fb": "Naturwissenschaften",
    "Compendium.swade-core-rules.swade-skills.Item.VMM9LwHq3XEQFL9w": "Verrückte Wissenschaft",
    "Compendium.swade-core-rules.swade-powers.Item.FSwGNyzYvYRMhOkV": "Eigenschaft erhöhen/senken",
    "Compendium.swade-core-rules.swade-powers.Item.R7PJ0KAU43GgLQC9": "Heilung",
    "Compendium.swade-core-rules.swade-powers.Item.NlhNCYkXrUDrCkra": "Telekinese",
    "Compendium.swade-core-rules.swade-powers.Item.VExCzgzDejsraifN": "Wandkrabbler",
    "Compendium.swade-core-rules.swade-powers.Item.triR6qt9CpkMTJsl": "Illusion",
    "Compendium.swade-core-rules.swade-powers.Item.Tvr0FZJPP3ygOl94": "Abwehren",
    "Compendium.swade-core-rules.swade-powers.Item.9Ia8jJNOCy0z7yXn": "Schutz",
    "Compendium.swade-core-rules.swade-powers.Item.WRxYTnILZKlA53ct": "Verkleiden",
    "Compendium.swade-core-rules.swade-edges.Item.01hdQ1Ye4tigQI0k": "Lieblingswaffe",
    "Compendium.swade-scifi-companion.edges.Item.urBqwpIJ7abYJnTr": "Gnade",
    "Compendium.swade-scifi-companion.edges.Item.Gem8SGMbH5VEwyQD": "Harmonische Resonanz",
    "Compendium.swade-scifi-companion.gear.Item.PPiGjdyppkTsk7Vx": "Hartlicht-Gerät",
    "Compendium.swade-scifi-companion.powers.Item.ptNrEv1bc0VtoLA9": "Objekt erschaffen",
    "Compendium.swade-scifi-companion.powers.Item.QwWk36hiHTDaz2hP": "Gestaltwandeln",
    "Compendium.swade-scifi-companion.weapons.Item.aE2HqyY5P0aea005": "Hartlichtklinge (I)",
    "Compendium.swade-scifi-companion.abilities.Item.6dlslk1l7qoL8Oaa": "Hirte Aura der Tapferkeit",
    "Compendium.swade-scifi-companion.abilities.Item.94sx9ahv0aaKrJHn": "Wandler Interner Fokus",
    "Compendium.swade-scifi-companion.abilities.Item.6ocszkiz7dlLRz78": "Wandler Regeneration (Langsam)",
    "Compendium.swade-scifi-companion.abilities.Item.4yztphclckj245KE": "Former Hyperraum",
    "Compendium.swade-scifi-companion.abilities.Item.67ac8u55besWQYFd": "Amorphe Amorph",
    "Compendium.swade-scifi-companion.abilities.Item.gJzfq9abV6UPI017": "Amorph (1)",
    "Compendium.swade-scifi-companion.abilities.Item.tPKONVX5GwGA2aUG": "Welle der Leere",
    "Compendium.swade-core-rules.swade-armor.Item.y0vhb8XtIP9JoBZu": "Schild, Mittel",
    "Compendium.swade-core-rules.swade-skills.Item.UOYD9aoLPoTZamDS": "Schießen",
    "Compendium.swade-core-rules.swade-hindrances.Item.S1ZceKjgKXlNGcZY": "Pazifist",
    "Compendium.swade-core-rules.swade-edges.Item.5XdIQiZgvA2ieAnh": "Sechster Sinn",
    "Compendium.swade-scifi-companion.weapons.Item.eaotooE8vi4Vr002": "Blaster-MP",
    "Compendium.swade-scifi-companion.weapons.Item.OFRX65D1DASip001": "Betäubungspistole",
    "Compendium.swade-scifi-companion.armor.Item.HXMOMBZMoKnl6006": "Kraftfeld, Persönlich",
    "Compendium.swade-core-rules.swade-powers.Item.DmaBkW6YbpYoYBPB": "Geschoss",
    "Compendium.swade-core-rules.swade-powers.Item.WGoNElsK8VbvIma8": "Gedankenverbindung",
    "Compendium.swade-core-rules.swade-powers.Item.AitNGEL0f6BQxmuE": "Gedankenlesen",
    "Compendium.swade-scifi-companion.relics.Item.QHW5S4hlrpFb7DNM": "Allverderben-Splitter (VII)",
    "Compendium.swade-core-rules.swade-specialabilities.Item.PeJLgvhsNJRgeyYr": "Untot",
    "Compendium.swade-scifi-companion.gear.Item.5EUKTBlPahqN9017": "Sensorphalanx (s)",
    "Compendium.swade-scifi-companion.relics.Item.YMNeBT14SHOuRzjI": "Fragment von Ka'han",
    "Compendium.swade-scifi-companion.relics.Item.RGeWylGIwWMGR2rz": "Geisterklinge (IV)",
    "Compendium.swade-core-rules.swade-actions.Item.4VtFDcpmEHGeyyaf": "Gift",
    "Compendium.swade-core-rules.swade-actions.Item.8EjMobPuRfHS0C5D": "Blitzschneller Angriff",  // Improved Frenzy
    "Compendium.swade-core-rules.swade-actions.Item.dp4LdZIgx6xGOty9": "Schneller Angriff",       // Frenzy
    "Compendium.swade-core-rules.swade-actions.Item.jNEVJGIedUtLRJ4L": "Furchterregend",          // Fear
    "Compendium.swade-core-rules.swade-edges.Item.1tagwRRE0BDlmrNm": "Aufwiegler",                // Rabble Rouser
    "Compendium.swade-core-rules.swade-edges.Item.2whgpOchV1t8Kotr": "Kampfreflexe",              // Combat Reflexes
    "Compendium.swade-core-rules.swade-edges.Item.Uig6BBL3B42tq8Fb": "Schmerzresistenz",          // Nerves of Steel
    "Compendium.swade-core-rules.swade-edges.Item.awK4HEGjDA03NQ8u": "Rampensau",                 // Work the Room
    "Compendium.swade-core-rules.swade-edges.Item.wE9hbwL1TV3KgVNW": "Alleskönner",               // Jack of All Trades
    "Compendium.swade-core-rules.swade-hindrances.Item.9cXIBRS4q3ryJJBJ": "Blutrünstig",          // Bloodthirsty
    "Compendium.swade-core-rules.swade-hindrances.Item.IQgZkCUMklDKYV9x": "Außenseiter",          // Outsider
    "Compendium.swade-core-rules.swade-hindrances.Item.SN9wpZHz7aOdKCpB": "Nichtschwimmer",       // Can't Swim
    "Compendium.swade-core-rules.swade-personal-weapons.Item.BpwEqVGa0KUKtBiR": "Hörner",         // Natural Horns
    "Compendium.swade-core-rules.swade-personal-weapons.Item.NOA98ElhCtJc4XaX": "Biss",           // Natural Bite
    "Compendium.swade-core-rules.swade-powers.Item.Ewds3tTHCxbtl6i9": "Verwirrung",               // Confusion
    "Compendium.swade-core-rules.swade-powers.Item.Gv4Koefqaap6qKbM": "Linderung",                // Relief
    "Compendium.swade-core-rules.swade-powers.Item.YqwqnsbNoQQQTLt6": "Betäuben",                 // Stun
    "Compendium.swade-core-rules.swade-powers.Item.oKfNj3eBIdd0Z5yB": "Empathie",                 // Empathy
    "Compendium.swade-core-rules.swade-racial-abilities.Item.ADAPTFXsFJvZsIwc": "Anpassungsfähig",              // Adaptable
    "Compendium.swade-core-rules.swade-racial-abilities.Item.AQUAsFXsFJvZsIwc": "Wasserwesen/Amphibisches Wesen", // Aquatic
    "Compendium.swade-core-rules.swade-racial-abilities.Item.DEPEsFXsFJvZsIwc": "Abhängigkeit",                 // Dependency
    "Compendium.swade-core-rules.swade-racial-abilities.Item.LOWLsFXsFJvZsIwc": "Nachtsicht",                   // Low Light Vision
    "Compendium.swade-core-rules.swade-racial-abilities.Item.RENMsFXsFJvZsIwc": "Volksfeind",                   // Ancestral Enemy
    "Compendium.swade-core-rules.swade-racial-abilities.Item.TOUGhFXsFJvZsIwc": "Robustheit",                   // Toughness
    "Compendium.swade-scifi-companion.gear.Item.jK1LwLDpiLwb0029": "Kreislaufatemgerät",          // Rebreather
    "Compendium.swade-scifi-companion.hindrances.Item.3Z9Rgu7cOf8imcrJ": "Programmiert",          // Programmed
    "Compendium.swade-scifi-companion.hindrances.Item.OpFWwWkOqqgCkM0o": "Kybernetische Abstoßung (leicht)",  // Cyber Resistant (Minor)
    "Compendium.swade-scifi-companion.weapons.Item.2OdfuloH1RHvjEWp": "Odemangriff",              // Breath Weapon
    "Compendium.swade-core-rules.swade-racial-abilities.Item.CONSsFXsFJvZsIwc": "Konstrukt",      // Construct
};

const argaGrantUuidFix = {
    "Compendium.swade-core-rules.swade-specialabilities.Item.4VtFDcpmEHGeyyaf":
        "Compendium.swade-core-rules.swade-actions.Item.4VtFDcpmEHGeyyaf",
    "Compendium.swade-scifi-companion.weapons.Item.QHW5S4hlrpFb7DNM":
        "Compendium.swade-scifi-companion.relics.Item.QHW5S4hlrpFb7DNM",
};

// Deutsche Namen der EFFEKTE eines verliehenen Items - Schlüssel =
// Verleih-UUID, Wert = { Effekt-ID → deutscher Name }. Nötig, weil SWADE bei
// `system.grants` eine Kopie ohne Kompendium-Quelle erzeugt, deren Effekt-Namen
// sonst englisch in der Welt ankommen. Der Eintrag läuft über `grant.mutation`;
// das ist bei einem EmbeddedCollectionField ein Teil-Update je `_id`, die
// Regelwirkung der Effekte bleibt unangetastet.
// MASCHINELL aus den Pack-Übersetzungen erzeugt - bei Pack-Änderungen neu
// erzeugen, nicht von Hand pflegen.
const argaGrantEffectNameByUuid = {
    "Compendium.swade-scifi-companion.abilities.Item.09lba8ev58tyIxlf": { "7aGiXTcenviVTVdr": "Racker Volksfeind (Insektoide)" },
    "Compendium.swade-scifi-companion.abilities.Item.0s003dj0pmw5ly7t": { "o1PlwjU0nFuXKRjz": "Racker Willensstark" },
    "Compendium.swade-scifi-companion.abilities.Item.2cuwaa9fizleFAut": { "dJlQpymtY3xTB5ag": "Draken Robustheit +2" },
    "Compendium.swade-scifi-companion.abilities.Item.4969og7zul2p65Od": { "cXpj30uo2LZX4r0Z": "Centaux Offensichtlich" },
    "Compendium.swade-scifi-companion.abilities.Item.49qxj0w15zyC57QZ": { "5tzzKeOxMfWxrvs9": "Orakel Zerbrechlich" },
    "Compendium.swade-scifi-companion.abilities.Item.4dyp74n5o2kcxn9A": { "StT8BvcSAZ85XZXu": "Draken Stark" },
    "Compendium.swade-scifi-companion.abilities.Item.5j0a0rhnagdU6PwH": { "FRWn8igrkubKOrhv": "Vierarmige Zerbrechlich" },
    "Compendium.swade-scifi-companion.abilities.Item.5ttj8juknbcz9Es5": { "A6dOg21oap5pwrJH": "Elementare Verringerte Bewegungsweite" },
    "Compendium.swade-scifi-companion.abilities.Item.65i7keqtqgoDBlD5": { "JSmspUO9Su64ejqm": "Leerlinge Trennungsangst" },
    "Compendium.swade-scifi-companion.abilities.Item.6dlslk1l7qoL8Oaa": { "0H12Yxh1Q9jSpiHc": "Aura der Tapferkeit (gegen Furcht)" },
    "Compendium.swade-scifi-companion.abilities.Item.6i9r4v4h2t4bkAph": { "wnt34urKH7rwFWdr": "Yetis Größe +2" },
    "Compendium.swade-scifi-companion.abilities.Item.7j5s2pkvivhd0hR3": { "RzHhz4cEvr0Z7pjQ": "Vierarmige Zusätzliche Gliedmaßen" },
    "Compendium.swade-scifi-companion.abilities.Item.8dwcm9iofb7OxXFb": { "gQ3ypGcuqXELqmv5": "Centaux Bewegungsweite +2" },
    "Compendium.swade-scifi-companion.abilities.Item.8tmna7riaa7qPxT3": { "RSYSlyMOON689nq6": "Parasiten Gemeinschaft" },
    "Compendium.swade-scifi-companion.abilities.Item.9b99jo2cwdeFRk6j": { "Ddwgwnd5AROVpEHL": "Yetis Stark" },
    "Compendium.swade-scifi-companion.abilities.Item.9kzzel16bmv435fw": { "7gv09q6fiGMuSkRo": "Racker Winzlinge" },
    "Compendium.swade-scifi-companion.abilities.Item.ahjkep6q81b7wLmO": { "pQmukwJbRYUZfU0g": "Insektoide Trennungsangst" },
    "Compendium.swade-scifi-companion.abilities.Item.ar24augmrzgdn9yM": { "NYLX09MteFSYFAis": "Elementare Stark" },
    "Compendium.swade-scifi-companion.abilities.Item.asfadczz04rwMsne": { "RbUFLfNDEUxb7P6A": "Draken Ruppig" },
    "Compendium.swade-scifi-companion.abilities.Item.b0yPVeV4Lb0UIpS6": { "nBQ3DsxgJySO9rEx": "Gen-Schufter Fit" },
    "Compendium.swade-scifi-companion.abilities.Item.b9jba2xmwe1ZvLec": { "6FN6qT7FP6YTLC8m": "Elementare Robust +2" },
    "Compendium.swade-scifi-companion.abilities.Item.ctf35perhfk0qaBd": { "Q30YpRjYNLRAtoas": "Gen-Soldaten Robustheit +1" },
    "Compendium.swade-scifi-companion.abilities.Item.d1va44htxgraL0fO": { "ztpNo8EYyYsg5uRg": "Gen-Soldaten Ausgebildet für den Krieg" },
    "Compendium.swade-scifi-companion.abilities.Item.drehzazocsjjKH1n": { "6QHQ38o5rFW6JleY": "Draken Langsam" },
    "Compendium.swade-scifi-companion.abilities.Item.fbuvj2jj1dtlWVUD": { "cS42QdWb4hy9YBC8": "Insektoide Gemeinschaft" },
    "Compendium.swade-scifi-companion.abilities.Item.g0ncw8497tw70hsb": { "X9oE5RreJnOociiM": "Amorphe Schwäche" },
    "Compendium.swade-scifi-companion.abilities.Item.hbf5u7e3e4proJvg": { "UPZt7Q9nIzpEUBky": "Insektoide Panzerung +2" },
    "Compendium.swade-scifi-companion.abilities.Item.j7b1rjco03WbQrGT": { "cKipSuOB76EDMXCz": "Elementare Größe +1" },
    "Compendium.swade-scifi-companion.abilities.Item.jbg6eqa0i2ofMvpj": { "DA81obKV9W2IkLhv": "Elementare Dumm" },
    "Compendium.swade-scifi-companion.abilities.Item.kxl2arg3zzIf7sOq": { "esXXnfo5eJjae6s3": "Racker Verringerte Bewegungsweite" },
    "Compendium.swade-scifi-companion.abilities.Item.lj1ppaxi4pAQJxIg": { "drNSqLvnhTaZbqdj": "Centaux Größe +2" },
    "Compendium.swade-scifi-companion.abilities.Item.n4Idqo0Qc1lowHyG": { "nBQ3DsxgJySO9rEx": "Gen-Schufter Stark" },
    "Compendium.swade-scifi-companion.edges.Item.Gem8SGMbH5VEwyQD": { "C01rcijFLtBKu9mr": "Mystiker - Harmonische Resonanz" },
    "Compendium.swade-scifi-companion.gear.Item.aNZRSvsw1b8CV022": { "TzrBFJGxmc0ebW88": "Traumaset" },
    "Compendium.swade-scifi-companion.gear.Item.jK1LwLDpiLwb0020": { "1qEsC8e5astiZAOZ": "Materieschneider - geführt" },
};


const argaGrantMutationNameByEn = {
    "Claws": "Klauen",
    "Dual Linked Light Autocannon (Fixed Front)": "Zweifach gekoppelte leichte Autokanone (Festmontiert Front)",
    "Exposed Crew": "Offene Kanzel",
    "Flight": "Fliegen",
    "Flight (60MPH)": "Fliegen (96 km/h)",
    "Grenade Launcher (Pintle Mount)": "Granatwerfer (Pivotlafette)",
    "Increased Pace": "Erhöhte Bewegungsweite",
    "Integrated Gear (Gyrojets Rifle)": "Integrierte Ausrüstung (Gyrojet-Gewehr)",
    "Integrated Gear (Vibro Sword)": "Integrierte Ausrüstung (Vibro-Schwert)",
    "Integrated Gear (matter cutter)": "Integrierte Ausrüstung (Materieschneider)",
    "Medium Slugthrower (Pintle Mount)": "Mittleres Maschinengewehr (Pivotlafette)",
    "Pressure Jets": "Druckdüsen",
    "Reduced Pace": "Verringerte Bewegungsweite",
    "Stealth System": "Tarnsystem",
    "Strength": "Stärke",
    "Toughness": "Robustheit",
    "Boost Trait": "Eigenschaft erhöhen",
    "Aura of Courage": "Aura der Tapferkeit",
    "Disguise (self)": "Verkleiden (selbst)",
    "Shape Change (self)": "Gestaltwandeln (selbst)",
    "Internal Focus": "Interner Fokus",
    "Regeneration (slow)": "Regeneration (Langsam)",
    "Trademark Weapon (Energy Sword)": "Lieblingswaffe (Hartlichtklinge)",
    "Hyperspace": "Hyperraum",
    "Arm Blade": "Armklinge",
    "Arm Shield": "Armschild",
    "Energy Blade": "Energieklinge",
    "Metal Claws": "Metallklauen",
    "Confusion*": "Verwirrung*",
    "Empathy*": "Empathie*",
    "Mind Reading*": "Gedankenlesen*",
    "Relief*": "Linderung*",
    "Stun*": "Betäuben*",
    "No Core Skills": "Keine Kernfertigkeiten",
};


// Aufstiegsnotizen (system.advances.list[].notes): Schlüssel = Klartext der
// englischen Notiz ohne HTML. Ersetzt wird nur der Text, nicht die übrigen
// Felder.
const argaAdvanceNoteByEn = {
    "Ace": "Ass am Steuer",
    "Agility d10": "Geschicklichkeit W10",
    "Agility d8": "Geschicklichkeit W8",
    "Alertness": "Aufmerksamkeit",
    "Athletics d10": "Athletik W10",
    "Athletics d10 & Fighting  d10": "Athletik W10 & Kämpfen W10",
    "Athletics d8 & Shooting d8": "Athletik W8 & Schießen W8",
    "Atmospheric Acclimation": "Atmosphärische Anpassung",
    "Battle d6 & Shooting d6": "Kriegskunst W6 & Schießen W6",
    "Block": "Block",
    "Bolster": "Ermutigen",
    "Brave": "Mutig",
    "Brawler": "Raufbold",
    "Brawny": "Kräftig",
    "Breaker": "Brecher",
    "Bruiser": "Schläger",
    "Charismatic": "Charismatisch",
    "Combat Reflexes": "Kampfreflexe",
    "Command": "Anführer",
    "Common Bond": "Selbstlos",
    "Connections": "Beziehungen",
    "Cyber Installs": "Cyber-Implantate",
    "Deceptive": "Täuscher",
    "Dodge": "Ausweichen",
    "Driving d8 & Shooting d8": "Fahren W8 & Schießen W8",
    "Drones": "Drohnen",
    "Duct Tape & Bubble Gum": "Panzertape & Kaugummi",
    "Duct Tape and Bubble Gum": "Panzertape & Kaugummi",
    "Elan": "Elan",
    "Electronics d6 & Shooting d6": "Elektronik W6 & Schießen W6",
    "Electronics d8 & Repair d6": "Elektronik W8 & Reparieren W6",
    "Evasive Maneuvers": "Ausweichmanöver",
    "Exo-Scientist": "Exo-Wissenschaftler",
    "Faith d10 & Persuasion d10": "Glaube W10 & Überreden W10",
    "Fame": "Bekannt",
    "Favored Power (Havoc)": "Bevorzugte Macht (Chaos)",
    "Favored Terrain": "Bevorzugtes Gelände",
    "Fighting d6 & Repair d8": "Kämpfen W6 & Reparieren W8",
    "Fighting d8 & Stealth d8": "Kämpfen W8 & Heimlichkeit W8",
    "Fighting d8 & Thievery d8": "Kämpfen W8 & Diebeskunst W8",
    "Fleet Footed": "Flink",
    "Frenzy": "Schneller Angriff",
    "Gravitic Acclimation": "Gravitationsanpassung",
    "Holy Warrior": "Heiliger Krieger",
    "Humiliate": "Erniedrigen",
    "Investigator": "Ermittler",
    "Iron Jaw": "Eisenkiefer",
    "Jack-of-All-Trades": "Alleskönner",
    "Level Headed": "Kühler Kopf",
    "Lifter": "Heber",
    "Luck": "Glück",
    "Marksman": "Meisterschütze",
    "McGyver": "McGyver",
    "Menacing": "Bedrohlich",
    "Mercy": "Gnade",
    "Mr. Fix It": "Reparaturgenie",
    "Natural Leader": "Geborener Anführer",
    "New Powers": "Neue Mächte",
    "Notice d8 & Science d8": "Wahrnehmung W8 & Naturwissenschaften W8",
    "Persuasion d8 & Shooting d6": "Überreden W8 & Schießen W6",
    "Piloting d10 & Shooting d8": "Pilot W10 & Schießen W8",
    "Piloting d8 & Shooting d8": "Pilot W8 & Schießen W8",
    "Power Hacker": "Hackerman/-woman",
    "Power Points": "Machtpunkte",
    "Premonition": "Vorahnung",
    "Quick": "Schnell",
    "Quick Draw": "Schnell Ziehen",
    "Rabble-Rouser": "Aufwiegler",
    "Rearrange Time": "Zeit umordnen",
    "Reliable": "Verlässlich",
    "Rock and Roll": "Volles Rohr",
    "Rock and Roll!": "Volles Rohr",
    "Rocket Jock": "Kampfpilot",
    "Scan": "Scannen",
    "Scavenger": "Sammler",
    "Scholar": "Gelehrter",
    "Shooting d10": "Schießen W10",
    "Shooting d4 & Taunt d6": "Schießen W4 & Provozieren W6",
    "Smarts d10": "Verstand W10",
    "Smarts d8": "Verstand W8",
    "Sneak Attack": "Hinterhältiger Angriff",
    "Soldier": "Soldat",
    "Spirit d10": "Willenskraft W10",
    "Spirit d6": "Willenskraft W6",
    "Spirit d8": "Willenskraft W8",
    "Steady Hands": "Ruhige Hände",
    "Streetwise": "Gassenwissen",
    "Strength d12": "Stärke W12",
    "Strength d8": "Stärke W8",
    "Survival d8 & Notice d8": "Überleben W8 & Wahrnehmung W8",
    "Thief": "Dieb",
    "Trick Shot": "Trickschuss",
    "Two Fisted": "Beidhändig",
    "Two-Fisted": "Beidhändiger Kampf",
    "Vigor d10": "Konstitution W10",
    "Vigor d12": "Konstitution W12",
    "Vigor d6": "Konstitution W6",
    "Vigor d8": "Konstitution W8",
    "Warp Surge": "Welle der Leere",
    "Woodsman": "Naturbursche",
    "Work the Room": "Rampensau",
};

// Gehört das gerade übersetzte Kompendium zum SciFi-Modul? Babele reicht als
// vierten Wert das Kompendium durch, in dem der Converter läuft. Bei Items in
// Actor- oder Abenteuer-Dokumenten ist es ein Hilfs-Kompendium, das nur das
// Ursprungspaket kennt. Ist nichts bekannt, wird übersetzt.
const scifiEigenesPack = (kompendium) => {
  const daten = kompendium?.metadata;
  if (!daten) return true;
  const kennung = String(daten.id ?? daten.collection ?? daten.name ?? '');
  if (kennung) return kennung.startsWith('swade-scifi-companion');
  const paket = String(daten.packageName ?? daten.ownerPackageName ?? '');
  if (paket) return paket === 'swade-scifi-companion';
  return true;
};

// Läuft der Converter in einem Pack des GRW-Moduls? Dessen Eintrags-
// Übersetzungen decken die eigenen Items vollständig ab und weichen an einigen
// Stellen absichtlich vom Wortlaut der hiesigen Wörterbücher ab. Belegen beide
// Module denselben Feldpfad mit verschiedenen Werten, entscheidet die
// Ladereihenfolge - und der Welt-Konverter schreibt sie abwechselnd. Deshalb
// schweigen die Wörterbuch-Converter dort. Nur bei ERKANNTER GRW-Herkunft,
// damit eingebettete Items und unbekannte Herkunft weiter übersetzt werden.
const scifiGrwPack = (kompendium) => {
  const daten = kompendium?.metadata;
  if (!daten) return false;
  const kennung = String(daten.id ?? daten.collection ?? daten.name ?? '');
  if (kennung) return kennung.startsWith('swade-core-rules');
  const paket = String(daten.packageName ?? daten.ownerPackageName ?? '');
  return paket === 'swade-core-rules';
};

const argaGearChoiceTitleByEn = {
  "Amphibious Speed - Choose one.": "Amphibische Geschwindigkeit - Wähle eine.",
  "Armor - Choose Amount": "Panzerung - Wähle die Menge",
  "Armor Installed": "Installierte Panzerung",
  "Attribute": "Attribut",
  "Attribute Increase, Choose One.": "Attributerhöhung - Wähle eins.",
  "Choose Rank of Edge Taken.": "Wähle den Rang des gewählten Talents.",
  "Choose Reach.": "Wähle die Reichweite.",
  "Choose a Skill.": "Wähle eine Fertigkeit.",
  "Choose one.": "Wähle eine Option.",
  "Comms Range - Choose one.": "Kommunikationsreichweite - Wähle eine.",
  "How Battered is your Robot?": "Wie zerschlagen ist dein Roboter?",
  "How Battered is your Ship?": "Wie zerschlagen ist dein Schiff?",
  "How Battered is your Suit?": "Wie zerschlagen ist dein Anzug?",
  "How Battered is your Vehicle?": "Wie zerschlagen ist dein Fahrzeug?",
  "How Battered is your Walker?": "Wie zerschlagen ist dein Mech?",
  "How Big is Your Starship?": "Wie groß ist dein Raumschiff?",
  "How Big is Your Vehicle.": "Wie groß ist dein Fahrzeug?",
  "How Big is Your Walker.": "Wie groß ist dein Mech?",
  "How Fast can your Robot Fly?": "Wie schnell kann dein Roboter fliegen?",
  "How Fast is your Power Armor?": "Wie schnell ist deine Servorüstung?",
  "How Finicky is your Machine?": "Wie knifflig ist deine Maschine?",
  "How Fragile is your Vehicle?": "Wie anfällig ist dein Fahrzeug?",
  "How Fragile is your Vessel?": "Wie anfällig ist dein Schiff?",
  "How Fragile is your Walker?": "Wie anfällig ist dein Mech?",
  "How Inefficient is your Suit?": "Wie ineffizient ist dein Anzug?",
  "How Many Boosters does your Ship Have.": "Wie viele Nachbrenner hat dein Schiff?",
  "How Many Boosters does your Vehicle Have.": "Wie viele Nachbrenner hat dein Fahrzeug?",
  "How Many Crew - Choose one.": "Wie viel Besatzung - Wähle eine Option.",
  "How Many Extra Appendages.": "Wie viele zusätzliche Gliedmaßen?",
  "How Much Armor does Your Robot Have? Choose One.": "Wie viel Panzerung hat dein Roboter? Wähle eine Option.",
  "How Much Armor does Your Starship Have? Choose One.": "Wie viel Panzerung hat dein Raumschiff? Wähle eine Option.",
  "How Much Armor does Your Vehicle Have? Choose One.": "Wie viel Panzerung hat dein Fahrzeug? Wähle eine Option.",
  "How Much Environmental Weakness.": "Wie viel Umweltschwäche?",
  "How Much Slower is Your Robot?": "Wie viel langsamer ist dein Roboter?",
  "How Much Slower is Your Suit?": "Wie viel langsamer ist dein Anzug?",
  "How Much Strength into your Power Armor?": "Wie viel Stärke steckt in deiner Servorüstung?",
  "How Much Toughness into your Power Armor?": "Wie viel Robustheit steckt in deiner Servorüstung?",
  "How Much Toughness into your Robot?": "Wie viel Robustheit steckt in deinem Roboter?",
  "How Much Toughness into your Starship?": "Wie viel Robustheit steckt in deinem Raumschiff?",
  "How Much Toughness into your Vehicle?": "Wie viel Robustheit steckt in deinem Fahrzeug?",
  "How Much Toughness into your Walker?": "Wie viel Robustheit steckt in deinem Mech?",
  "How Smart is the AI - Choose one.": "Wie klug ist die KI? - Wähle eine Option.",
  "How Strong is your Walker?": "Wie stark ist dein Mech?",
  "How Weak is your Walker?": "Wie schwach ist dein Mech?",
  "How many Docking Clamps does your Ship Have?": "Wie viele Andockklammern hat dein Schiff?",
  "How much Reach - Choose one.": "Wie viel Reichweite - Wähle eine Option.",
  "Installed How Many Times, Pick one.": "Wie oft installiert? Wähle eine Option.",
  "Pick a Skill.": "Wähle eine Fertigkeit.",
  "Pressure Jet Speed - Choose one.": "Druckdüsen-Geschwindigkeit - Wähle eine.",
  "Reduced Handling - Choose one.": "Verringerte Manövrierfähigkeit - Wähle eine Option.",
  "Reduced Life Support - Choose one.": "Verringerte Lebenserhaltung - Wähle eine Option.",
  "Reduced Speed - Choose one.": "Verringerte Geschwindigkeit - Wähle eine Option.",
  "Resilient - Choose one.": "Widerstandsfähig - Wähle eine Option.",
  "Type of Claws - Choose one.": "Art der Klauen - Wähle eine.",
  "Type of Hindrance- Choose one.": "Art des Handicaps - Wähle eins.",
  "Type of Scanner on Your Suit?": "Art des Scanners an deinem Anzug?",
  "What is the Size of Your Power Armor?": "Wie groß ist deine Servorüstung?",
  "Wheel Speed - Choose one.": "Radgeschwindigkeit - Wähle eine."
};

const argaGearChoiceByEn = {
  "100 miles": "161 km",
  "20 miles": "32 km",
  "200 MPH": "322 km/h",
  "200 MPH, Speed Rating 11": "320 km/h, Geschwindigkeitsstufe 11",
  "25 MPH, 3000' depths": "40 km/h, 900 m Tiefe",
  "25 MPH, Speed Rating 4": "40 km/h, Geschwindigkeitsstufe 4",
  "4 Seats": "4 Sitze",
  "60 MPH": "97 km/h",
  "60 MPH, Speed Rating 6": "96 km/h, Geschwindigkeitsstufe 6",
  "Academics": "Geisteswissenschaften",
  "Agility": "Geschicklichkeit",
  "Armor 1": "Panzerung 1",
  "Armor 2": "Panzerung 2",
  "Armor 3": "Panzerung 3",
  "Athletics": "Athletik",
  "Battle": "Kriegskunst",
  "Boating": "Seefahrt",
  "Common Knowledge": "Allgemeinwissen",
  "Driving": "Fahren",
  "Electronics": "Elektronik",
  "Faith": "Glaube",
  "Fighting": "Kämpfen",
  "Focus": "Fokus",
  "Gambling": "Glücksspiel",
  "Hacking": "Hacken",
  "Healing": "Heilen",
  "Heroic": "Heroisch",
  "Ignore 2pts of Multi-Action": "Ignoriert 2 Punkte Mehrfachaktionsabzüge",
  "Intimidation": "Einschüchtern",
  "Language": "Sprache",
  "Legendary": "Legendär",
  "Major": "Schwer",
  "Minor": "Leicht",
  "Normal Pace": "Normale Bewegungsweite",
  "Normal Pace, 500' depths": "Normale Bewegungsweite, 150 m Tiefe",
  "Notice": "Wahrnehmung",
  "Novice": "Anfänger",
  "Occult": "Okkultismus",
  "One Seat": "Ein Sitz",
  "One Wound": "Eine Wunde",
  "Pace 6/4 MPH": "Bewegungsweite 6/6 km/h",
  "Pace 6/4 MPH, Speed Rating 1": "Bewegungsweite 6/6 km/h, Geschwindigkeitsstufe 1",
  "Performance": "Darbietung",
  "Persuasion": "Überreden",
  "Piloting": "Pilot",
  "Psionics": "Psionik",
  "Range 50 Yards": "Reichweite 50 Meter",
  "Range 500 Yards": "Reichweite 500 Meter",
  "Repair": "Reparieren",
  "Research": "Recherche",
  "Riding": "Reiten",
  "Science": "Naturwissenschaften",
  "Seasoned": "Fortgeschritten",
  "Shooting": "Schießen",
  "Size 1": "Größe 1",
  "Size 1 (Normal Starship)": "Größe 1 (Normales Raumschiff)",
  "Size 1 (Normal Vehicle)": "Größe 1 (Normales Fahrzeug)",
  "Size 10 (Huge Starship)": "Größe 10 (Riesig Raumschiff)",
  "Size 10 (Huge Vehicle)": "Größe 10 (Riesig Fahrzeug)",
  "Size 10 (Huge Walker)": "Größe 10 (Riesig Mech)",
  "Size 11 (Max Size Huge Starship)": "Größe 11 (Maximalgröße Riesig Raumschiff)",
  "Size 11 (Max Size Huge Vehicle)": "Größe 11 (Maximalgröße Riesig Fahrzeug)",
  "Size 11 (Max Size Huge Walker)": "Größe 11 (Maximalgröße Riesig Mech)",
  "Size 12 (Gargantuan Starship)": "Größe 12 (Gigantisch Raumschiff)",
  "Size 12 (Gargantuan Vehicle)": "Größe 12 (Gigantisch Fahrzeug)",
  "Size 12 (Gargantuan Walker)": "Größe 12 (Gigantisch Mech)",
  "Size 13 (Gargantuan Starship)": "Größe 13 (Gigantisch Raumschiff)",
  "Size 13 (Gargantuan Vehicle)": "Größe 13 (Gigantisch Fahrzeug)",
  "Size 13 (Gargantuan Walker)": "Größe 13 (Gigantisch Mech)",
  "Size 14 (Gargantuan Starship)": "Größe 14 (Gigantisch Raumschiff)",
  "Size 14 (Gargantuan Vehicle)": "Größe 14 (Gigantisch Fahrzeug)",
  "Size 14 (Gargantuan Walker)": "Größe 14 (Gigantisch Mech)",
  "Size 15 (Gargantuan Starship)": "Größe 15 (Gigantisch Raumschiff)",
  "Size 15 (Gargantuan Vehicle)": "Größe 15 (Gigantisch Fahrzeug)",
  "Size 15 (Gargantuan Walker)": "Größe 15 (Gigantisch Mech)",
  "Size 16 (Gargantuan Starship)": "Größe 16 (Gigantisch Raumschiff)",
  "Size 16 (Gargantuan Vehicle)": "Größe 16 (Gigantisch Fahrzeug)",
  "Size 16 (Gargantuan Walker)": "Größe 16 (Gigantisch Mech)",
  "Size 17 (Gargantuan Starship)": "Größe 17 (Gigantisch Raumschiff)",
  "Size 17 (Gargantuan Vehicle)": "Größe 17 (Gigantisch Fahrzeug)",
  "Size 17 (Gargantuan Walker)": "Größe 17 (Gigantisch Mech)",
  "Size 18 (Gargantuan Starship)": "Größe 18 (Gigantisch Raumschiff)",
  "Size 18 (Gargantuan Vehicle)": "Größe 18 (Gigantisch Fahrzeug)",
  "Size 18 (Gargantuan Walker)": "Größe 18 (Gigantisch Mech)",
  "Size 19 (Gargantuan Starship)": "Größe 19 (Gigantisch Raumschiff)",
  "Size 19 (Gargantuan Vehicle)": "Größe 19 (Gigantisch Fahrzeug)",
  "Size 19 (Gargantuan Walker)": "Größe 19 (Gigantisch Mech)",
  "Size 2": "Größe 2",
  "Size 2 (Normal Starship)": "Größe 2 (Normal Raumschiff)",
  "Size 2 (Normal Vehicle)": "Größe 2 (Normal Fahrzeug)",
  "Size 20 (Max Size Gargantuan Starship)": "Größe 20 (Maximalgröße Gigantisch Raumschiff)",
  "Size 20 (Max Size Gargantuan Vehicle)": "Größe 20 (Maximalgröße Gigantisch Fahrzeug)",
  "Size 20 (Max Size Gargantuan Walker)": "Größe 20 (Maximalgröße Gigantisch Mech)",
  "Size 21 (Gargantuan +1 Starship)": "Größe 21 (Gigantisch +1 Raumschiff)",
  "Size 22 (Gargantuan +1 Starship)": "Größe 22 (Gigantisch +1 Raumschiff)",
  "Size 23 (Gargantuan +1 Starship)": "Größe 23 (Gigantisch +1 Raumschiff)",
  "Size 24 (Gargantuan +1 Starship)": "Größe 24 (Gigantisch +1 Raumschiff)",
  "Size 25 (Gargantuan +1 Starship)": "Größe 25 (Gigantisch +1 Raumschiff)",
  "Size 26 (Gargantuan +1 Starship)": "Größe 26 (Gigantisch +1 Raumschiff)",
  "Size 27 (Gargantuan +1 Starship)": "Größe 27 (Gigantisch +1 Raumschiff)",
  "Size 28 (Max Size Gargantuan +1 Starship)": "Größe 28 (Maximalgröße Gigantisch +1 Raumschiff)",
  "Size 29 (Gargantuan +2 Starship)": "Größe 29 (Gigantisch +2 Raumschiff)",
  "Size 3": "Größe 3",
  "Size 3 (Max Size Normal Starship)": "Größe 3 (Maximalgröße Normal Raumschiff)",
  "Size 3 (Max Size Normal Vehicle)": "Größe 3 (Maximalgröße Normal Fahrzeug)",
  "Size 30 (Gargantuan +2 Starship)": "Größe 30 (Gigantisch +2 Raumschiff)",
  "Size 31 (Gargantuan +2 Starship)": "Größe 31 (Gigantisch +2 Raumschiff)",
  "Size 32 (Gargantuan +2 Starship)": "Größe 32 (Gigantisch +2 Raumschiff)",
  "Size 33 (Gargantuan +2 Starship)": "Größe 33 (Gigantisch +2 Raumschiff)",
  "Size 34 (Gargantuan +2 Starship)": "Größe 34 (Gigantisch +2 Raumschiff)",
  "Size 35 (Gargantuan +2 Starship)": "Größe 35 (Gigantisch +2 Raumschiff)",
  "Size 36 (Max Size Gargantuan +2 Starship)": "Größe 36 (Maximalgröße Gigantisch +2 Raumschiff)",
  "Size 37 (Gargantuan +3 Starship)": "Größe 37 (Gigantisch +3 Raumschiff)",
  "Size 38 (Gargantuan +3 Starship)": "Größe 38 (Gigantisch +3 Raumschiff)",
  "Size 39 (Gargantuan +3 Starship)": "Größe 39 (Gigantisch +3 Raumschiff)",
  "Size 4 (Large Starship)": "Größe 4 (Groß Raumschiff)",
  "Size 4 (Large Vehicle)": "Größe 4 (Groß Fahrzeug)",
  "Size 4 (Large Walker)": "Größe 4 (Groß Mech)",
  "Size 40 (Gargantuan +3 Starship)": "Größe 40 (Gigantisch +3 Raumschiff)",
  "Size 41 (Gargantuan +3 Starship)": "Größe 41 (Gigantisch +3 Raumschiff)",
  "Size 42 (Gargantuan +3 Starship)": "Größe 42 (Gigantisch +3 Raumschiff)",
  "Size 43 (Gargantuan +3 Starship)": "Größe 43 (Gigantisch +3 Raumschiff)",
  "Size 44 (Max SizeGargantuan +3 Starship)": "Größe 44 (Maximalgröße Gigantisch +3 Raumschiff)",
  "Size 5 (Large Starship)": "Größe 5 (Groß Raumschiff)",
  "Size 5 (Large Vehicle)": "Größe 5 (Groß Fahrzeug)",
  "Size 5 (Large Walker)": "Größe 5 (Groß Mech)",
  "Size 6 (Large Starship)": "Größe 6 (Groß Raumschiff)",
  "Size 6 (Large Vehicle)": "Größe 6 (Groß Fahrzeug)",
  "Size 6 (Large Walker)": "Größe 6 (Groß Mech)",
  "Size 7 (Max Size Large Starship)": "Größe 7 (Maximalgröße Groß Raumschiff)",
  "Size 7 (Max Size Large Vehicle)": "Größe 7 (Maximalgröße Groß Fahrzeug)",
  "Size 7 (Max Size Large Walker)": "Größe 7 (Maximalgröße Groß Mech)",
  "Size 8 (Huge Starship)": "Größe 8 (Riesig Raumschiff)",
  "Size 8 (Huge Vehicle)": "Größe 8 (Riesig Fahrzeug)",
  "Size 8 (Huge Walker)": "Größe 8 (Riesig Mech)",
  "Size 9 (Huge Starship)": "Größe 9 (Riesig Raumschiff)",
  "Size 9 (Huge Vehicle)": "Größe 9 (Riesig Fahrzeug)",
  "Size 9 (Huge Walker)": "Größe 9 (Riesig Mech)",
  "Smarts": "Verstand",
  "Speed Rating 2, 8 MPH": "Geschwindigkeitsstufe 2, 13 km/h",
  "Speed Rating 3, 16 MPH": "Geschwindigkeitsstufe 3, 26 km/h",
  "Speed Rating 3/16 MPH": "Geschwindigkeitsstufe 3/26 km/h",
  "Speed Rating 5/40 MPH": "Geschwindigkeitsstufe 5/64 km/h",
  "Spellcasting": "Zaubern",
  "Spirit": "Willenskraft",
  "Stealth": "Heimlichkeit",
  "Str+d4": "Stä+W4",
  "Str+d6 AP 2": "Stä+W6 PB 2",
  "Str+d6, AP 2": "Stä+W6, PB 2",
  "Strength": "Stärke",
  "Survival": "Überleben",
  "Taunt": "Provozieren",
  "Thievery": "Diebeskunst",
  "Two Wounds": "Zwei Wunden",
  "Vigor": "Konstitution",
  "Weird Science": "Verrückte Wissenschaft",
  "d10 Skill & Wild Die": "W10 Fertigkeit & Wildcard-Würfel",
  "d6 Skill & Wild Die": "W6 Fertigkeit & Wildcard-Würfel",
  "x1 - Depleted at half Energy": "x1 - Aufgebraucht bei halber Energie",
  "x10 (Large Starship Max Armor)": "x10 (Maximale Panzerung Großes Raumschiff)",
  "x10 (Large Walker Max Armor)": "x10 (Maximale Panzerung Großer Mech)",
  "x10 (Normal Vehicle Max Armor)": "x10 (Maximale Panzerung Normales Fahrzeug)",
  "x15 (Huge Starship Max Armor)": "x15 (Maximale Panzerung Riesiges Raumschiff)",
  "x15 (Huge Walker Max Armor)": "x15 (Maximale Panzerung Riesiger Mech)",
  "x15 (Large Vehicle Max Armor)": "x15 (Maximale Panzerung Großes Fahrzeug)",
  "x2 (Minimum Starship Armor)": "x2 (Minimale Raumschiffpanzerung)",
  "x2 - No Life Support": "x2 - Keine Lebenserhaltung",
  "x20 (Gargantuan Walker Max Armor)": "x20 (Maximale Panzerung Gigantischer Mech)",
  "x20 (Gargantuan+ Starship Max Armor)": "x20 (Maximale Panzerung Gigantisches+ Raumschiff)",
  "x20 (Hugh Vehicle Max Armor)": "x20 (Maximale Panzerung Riesiges Fahrzeug)",
  "x25 (Gargantuan Vehicle Max Armor)": "x25 (Maximale Panzerung Gigantisches Fahrzeug)",
  "x5 (Normal Starship Max Armor)": "x5 (Maximale Panzerung Normales Raumschiff)"
};

const argaGearMutationByEn = {
  "Armor (x10)": "Panzerung (x10)",
  "Armor (x15)": "Panzerung (x15)",
  "Armor (x2)": "Panzerung (x2)",
  "Armor (x20)": "Panzerung (x20)",
  "Armor (x25)": "Panzerung (x25)",
  "Armor (x5)": "Panzerung (x5)",
  "Claws": "Klauen",
  "Resilient (Very)": "Widerstandsfähig (Sehr)",
  "Size 1, Normal": "Größe 1, Normal",
  "Size 10, Huge": "Größe 10, Riesig",
  "Size 11, Huge": "Größe 11, Riesig",
  "Size 12, Gargantuan": "Größe 12, Gigantisch",
  "Size 13, Gargantuan": "Größe 13, Gigantisch",
  "Size 14, Gargantuan": "Größe 14, Gigantisch",
  "Size 15, Gargantuan": "Größe 15, Gigantisch",
  "Size 16, Gargantuan": "Größe 16, Gigantisch",
  "Size 17, Gargantuan": "Größe 17, Gigantisch",
  "Size 18, Gargantuan": "Größe 18, Gigantisch",
  "Size 19, Gargantuan": "Größe 19, Gigantisch",
  "Size 2, Normal": "Größe 2, Normal",
  "Size 20, Gargantuan": "Größe 20, Gigantisch",
  "Size 21, Gargantuan +1": "Größe 21, Gigantisch +1",
  "Size 22, Gargantuan +1": "Größe 22, Gigantisch +1",
  "Size 23, Gargantuan +1": "Größe 23, Gigantisch +1",
  "Size 24, Gargantuan +1": "Größe 24, Gigantisch +1",
  "Size 25, Gargantuan +1": "Größe 25, Gigantisch +1",
  "Size 26, Gargantuan +1": "Größe 26, Gigantisch +1",
  "Size 27, Gargantuan +1": "Größe 27, Gigantisch +1",
  "Size 28, Gargantuan +1": "Größe 28, Gigantisch +1",
  "Size 29, Gargantuan +2": "Größe 29, Gigantisch +2",
  "Size 3, Normal": "Größe 3, Normal",
  "Size 30, Gargantuan +2": "Größe 30, Gigantisch +2",
  "Size 31, Gargantuan +2": "Größe 31, Gigantisch +2",
  "Size 32, Gargantuan +2": "Größe 32, Gigantisch +2",
  "Size 33, Gargantuan +2": "Größe 33, Gigantisch +2",
  "Size 34, Gargantuan +2": "Größe 34, Gigantisch +2",
  "Size 35, Gargantuan +2": "Größe 35, Gigantisch +2",
  "Size 36, Gargantuan +2": "Größe 36, Gigantisch +2",
  "Size 37, Gargantuan +3": "Größe 37, Gigantisch +3",
  "Size 38, Gargantuan +3": "Größe 38, Gigantisch +3",
  "Size 39, Gargantuan +3": "Größe 39, Gigantisch +3",
  "Size 4, Large": "Größe 4, Groß",
  "Size 40, Gargantuan +3": "Größe 40, Gigantisch +3",
  "Size 41, Gargantuan +3": "Größe 41, Gigantisch +3",
  "Size 42, Gargantuan +3": "Größe 42, Gigantisch +3",
  "Size 43, Gargantuan +3": "Größe 43, Gigantisch +3",
  "Size 44, Gargantuan +3": "Größe 44, Gigantisch +3",
  "Size 5, Large": "Größe 5, Groß",
  "Size 6, Large": "Größe 6, Groß",
  "Size 7, Large": "Größe 7, Groß",
  "Size 8, Huge": "Größe 8, Riesig",
  "Size 9, Huge": "Größe 9, Riesig"
};

const argaGearGrantByEn = {
  "Natural Claws": "Klauen",
  "Academics": "Geisteswissenschaften",
  "Battle": "Kriegskunst",
  "Boating": "Seefahrt",
  "Driving": "Fahren",
  "Electronics": "Elektronik",
  "Fighting": "Kämpfen",
  "Faith": "Glaube",
  "Gambling": "Glücksspiel",
  "Healing": "Heilen",
  "Hacking": "Hacken",
  "Intimidation": "Einschüchtern",
  "Language": "Sprache",
  "Occult": "Okkultismus",
  "Performance": "Darbietung",
  "Piloting": "Pilot",
  "Focus": "Fokus",
  "Psionics": "Psionik",
  "Research": "Recherche",
  "Repair": "Reparieren",
  "Riding": "Reiten",
  "Shooting": "Schießen",
  "Science": "Naturwissenschaften",
  "Spellcasting": "Zaubern",
  "Survival": "Überleben",
  "Taunt": "Provozieren",
  "Thievery": "Diebeskunst",
  "Weird Science": "Verrückte Wissenschaft"
};

const argaGearEffectByEn = {
  "Additional Action (Strain)": "Zusätzliche Aktion (Stress)",
  "Adrenal Surge": "Adrenalindrüse",
  "Adrenal Surge (Strain)": "Adrenalindrüse (Stress)",
  "Agility Increase (Cyberware)": "Geschicklichkeit-Erhöhung (Cyberware)",
  "Agility Increase (Robotic Mods)": "Geschicklichkeit-Erhöhung (Roboter-Mods)",
  "Aircraft, Jet": "Luftfahrzeug (Düsen)",
  "Aircraft, Turboprop": "Luftfahrzeug (Propeller)",
  "Aircraft, VTOL": "Luftfahrzeug (Senkrechtstarter)",
  "Amphibious (Handling)": "Amphibisch (Manövrierfähigkeit)",
  "Amphibious (Strain)": "Amphibisch (Stress)",
  "Armor (x1)": "Panzerung (x1)",
  "Armor (x10)": "Panzerung (x10)",
  "Armor (x11)": "Panzerung (x11)",
  "Armor (x12)": "Panzerung (x12)",
  "Armor (x13)": "Panzerung (x13)",
  "Armor (x14)": "Panzerung (x14)",
  "Armor (x15)": "Panzerung (x15)",
  "Armor (x16)": "Panzerung (x16)",
  "Armor (x17)": "Panzerung (x17)",
  "Armor (x18)": "Panzerung (x18)",
  "Armor (x19)": "Panzerung (x19)",
  "Armor (x2)": "Panzerung (x2)",
  "Armor (x20)": "Panzerung (x20)",
  "Armor (x21)": "Panzerung (x21)",
  "Armor (x22)": "Panzerung (x22)",
  "Armor (x23)": "Panzerung (x23)",
  "Armor (x24)": "Panzerung (x24)",
  "Armor (x25)": "Panzerung (x25)",
  "Armor (x3)": "Panzerung (x3)",
  "Armor (x4)": "Panzerung (x4)",
  "Armor (x5)": "Panzerung (x5)",
  "Armor (x6)": "Panzerung (x6)",
  "Armor (x7)": "Panzerung (x7)",
  "Armor (x8)": "Panzerung (x8)",
  "Armor (x9)": "Panzerung (x9)",
  "Armor 1": "Panzerung 1",
  "Armor 1 (Strain)": "Panzerung 1 (Stress)",
  "Armor 2": "Panzerung 2",
  "Armor 2 (Strain)": "Panzerung 2 (Stress)",
  "Armor 3": "Panzerung 3",
  "Armor 3 (Strain)": "Panzerung 3 (Stress)",
  "Attractive": "Attraktiv",
  "Attribute Increase (Strain)": "Attributerhöhung (Stress)",
  "Augmented-Reality Glasses - Worn": "Augmented-Reality-Brille - getragen",
  "Autodoc (Strain)": "Autodoc (Stress)",
  "Battered": "Zerschlagen",
  "Battered (x1)": "Zerschlagen (x1)",
  "Battered (x2)": "Zerschlagen (x2)",
  "Binoculars": "Fernglas",
  "Camouflage Suit - Worn": "Tarnanzug - getragen",
  "Claws (Strain)": "Klauen (Stress)",
  "Combat Edge (Strain)": "Kampftalent (Stress)",
  "Combat Vision (Strain)": "Kampfsicht (Stress)",
  "Cosmetic Upgrades (Strain)": "Kosmetische Anpassungen (Stress)",
  "Crew Seating": "Besatzungssitze",
  "Cyberware Skill Bonus (Academics)": "Cyberware-Fertigkeitsbonus (Geisteswissenschaften)",
  "Cyberware Skill Bonus (Athletics)": "Cyberware-Fertigkeitsbonus (Athletik)",
  "Cyberware Skill Bonus (Battle)": "Cyberware-Fertigkeitsbonus (Kriegskunst)",
  "Cyberware Skill Bonus (Boating)": "Cyberware-Fertigkeitsbonus (Seefahrt)",
  "Cyberware Skill Bonus (Common Knowledge)": "Cyberware-Fertigkeitsbonus (Allgemeinwissen)",
  "Cyberware Skill Bonus (Driving)": "Cyberware-Fertigkeitsbonus (Fahren)",
  "Cyberware Skill Bonus (Electronics)": "Cyberware-Fertigkeitsbonus (Elektronik)",
  "Cyberware Skill Bonus (Faith)": "Cyberware-Fertigkeitsbonus (Glaube)",
  "Cyberware Skill Bonus (Fighting)": "Cyberware-Fertigkeitsbonus (Kämpfen)",
  "Cyberware Skill Bonus (Focus)": "Cyberware-Fertigkeitsbonus (Fokus)",
  "Cyberware Skill Bonus (Gambling)": "Cyberware-Fertigkeitsbonus (Glücksspiel)",
  "Cyberware Skill Bonus (Hacking)": "Cyberware-Fertigkeitsbonus (Hacken)",
  "Cyberware Skill Bonus (Healing)": "Cyberware-Fertigkeitsbonus (Heilen)",
  "Cyberware Skill Bonus (Intimidation)": "Cyberware-Fertigkeitsbonus (Einschüchtern)",
  "Cyberware Skill Bonus (Language)": "Cyberware-Fertigkeitsbonus (Sprache)",
  "Cyberware Skill Bonus (Notice)": "Cyberware-Fertigkeitsbonus (Wahrnehmung)",
  "Cyberware Skill Bonus (Occult)": "Cyberware-Fertigkeitsbonus (Okkultismus)",
  "Cyberware Skill Bonus (Performance)": "Cyberware-Fertigkeitsbonus (Darbietung)",
  "Cyberware Skill Bonus (Persuasion)": "Cyberware-Fertigkeitsbonus (Überreden)",
  "Cyberware Skill Bonus (Piloting)": "Cyberware-Fertigkeitsbonus (Pilot)",
  "Cyberware Skill Bonus (Psionics)": "Cyberware-Fertigkeitsbonus (Psionik)",
  "Cyberware Skill Bonus (Repair)": "Cyberware-Fertigkeitsbonus (Reparieren)",
  "Cyberware Skill Bonus (Research)": "Cyberware-Fertigkeitsbonus (Recherche)",
  "Cyberware Skill Bonus (Riding)": "Cyberware-Fertigkeitsbonus (Reiten)",
  "Cyberware Skill Bonus (Science)": "Cyberware-Fertigkeitsbonus (Naturwissenschaften)",
  "Cyberware Skill Bonus (Shooting)": "Cyberware-Fertigkeitsbonus (Schießen)",
  "Cyberware Skill Bonus (Spellcasting)": "Cyberware-Fertigkeitsbonus (Zaubern)",
  "Cyberware Skill Bonus (Stealth)": "Cyberware-Fertigkeitsbonus (Heimlichkeit)",
  "Cyberware Skill Bonus (Survival)": "Cyberware-Fertigkeitsbonus (Überleben)",
  "Cyberware Skill Bonus (Taunt)": "Cyberware-Fertigkeitsbonus (Provozieren)",
  "Cyberware Skill Bonus (Thievery)": "Cyberware-Fertigkeitsbonus (Diebeskunst)",
  "Cyberware Skill Bonus (Weird Science)": "Cyberware-Fertigkeitsbonus (Verrückte Wissenschaft)",
  "Cyberware Skill Bonus +2 (Academics)": "Cyberware-Fertigkeitsbonus +2 (Geisteswissenschaften)",
  "Cyberware Skill Bonus +2 (Athletics)": "Cyberware-Fertigkeitsbonus +2 (Athletik)",
  "Cyberware Skill Bonus +2 (Battle)": "Cyberware-Fertigkeitsbonus +2 (Kriegskunst)",
  "Cyberware Skill Bonus +2 (Boating)": "Cyberware-Fertigkeitsbonus +2 (Seefahrt)",
  "Cyberware Skill Bonus +2 (Common Knowledge)": "Cyberware-Fertigkeitsbonus +2 (Allgemeinwissen)",
  "Cyberware Skill Bonus +2 (Driving)": "Cyberware-Fertigkeitsbonus +2 (Fahren)",
  "Cyberware Skill Bonus +2 (Electronics)": "Cyberware-Fertigkeitsbonus +2 (Elektronik)",
  "Cyberware Skill Bonus +2 (Faith)": "Cyberware-Fertigkeitsbonus +2 (Glaube)",
  "Cyberware Skill Bonus +2 (Fighting)": "Cyberware-Fertigkeitsbonus +2 (Kämpfen)",
  "Cyberware Skill Bonus +2 (Focus)": "Cyberware-Fertigkeitsbonus +2 (Fokus)",
  "Cyberware Skill Bonus +2 (Gambling)": "Cyberware-Fertigkeitsbonus +2 (Glücksspiel)",
  "Cyberware Skill Bonus +2 (Hacking)": "Cyberware-Fertigkeitsbonus +2 (Hacken)",
  "Cyberware Skill Bonus +2 (Healing)": "Cyberware-Fertigkeitsbonus +2 (Heilen)",
  "Cyberware Skill Bonus +2 (Intimidation)": "Cyberware-Fertigkeitsbonus +2 (Einschüchtern)",
  "Cyberware Skill Bonus +2 (Language)": "Cyberware-Fertigkeitsbonus +2 (Sprache)",
  "Cyberware Skill Bonus +2 (Notice)": "Cyberware-Fertigkeitsbonus +2 (Wahrnehmung)",
  "Cyberware Skill Bonus +2 (Occult)": "Cyberware-Fertigkeitsbonus +2 (Okkultismus)",
  "Cyberware Skill Bonus +2 (Performance)": "Cyberware-Fertigkeitsbonus +2 (Darbietung)",
  "Cyberware Skill Bonus +2 (Persuasion)": "Cyberware-Fertigkeitsbonus +2 (Überreden)",
  "Cyberware Skill Bonus +2 (Piloting)": "Cyberware-Fertigkeitsbonus +2 (Pilot)",
  "Cyberware Skill Bonus +2 (Psionics)": "Cyberware-Fertigkeitsbonus +2 (Psionik)",
  "Cyberware Skill Bonus +2 (Repair)": "Cyberware-Fertigkeitsbonus +2 (Reparieren)",
  "Cyberware Skill Bonus +2 (Research)": "Cyberware-Fertigkeitsbonus +2 (Recherche)",
  "Cyberware Skill Bonus +2 (Riding)": "Cyberware-Fertigkeitsbonus +2 (Reiten)",
  "Cyberware Skill Bonus +2 (Science)": "Cyberware-Fertigkeitsbonus +2 (Naturwissenschaften)",
  "Cyberware Skill Bonus +2 (Shooting)": "Cyberware-Fertigkeitsbonus +2 (Schießen)",
  "Cyberware Skill Bonus +2 (Spellcasting)": "Cyberware-Fertigkeitsbonus +2 (Zaubern)",
  "Cyberware Skill Bonus +2 (Stealth)": "Cyberware-Fertigkeitsbonus +2 (Heimlichkeit)",
  "Cyberware Skill Bonus +2 (Survival)": "Cyberware-Fertigkeitsbonus +2 (Überleben)",
  "Cyberware Skill Bonus +2 (Taunt)": "Cyberware-Fertigkeitsbonus +2 (Provozieren)",
  "Cyberware Skill Bonus +2 (Thievery)": "Cyberware-Fertigkeitsbonus +2 (Diebeskunst)",
  "Cyberware Skill Bonus +2 (Weird Science)": "Cyberware-Fertigkeitsbonus +2 (Verrückte Wissenschaft)",
  "Data Jack (Strain)": "Datenbuchse (Stress)",
  "Detachable Eye (Strain)": "Herausnehmbares Auge (Stress)",
  "Enhanced Hearing (Strain)": "Verstärktes Gehör (Stress)",
  "Enhanced Hearing - Notice (Hearing)": "Verbessertes Gehör - Wahrnehmung (Gehör)",
  "Enhanced Vision": "Verstärkte Sicht",
  "Enhanced Vision (Strain)": "Verstärkte Sicht (Stress)",
  "Environment Wear - Vs Fatigue": "Schutzanzug - gegen Erschöpfung",
  "Exoskeleton Worn": "Exoskelett getragen",
  "Extra Limbs (Strain)": "Zusätzliche Gliedmaßen (Stress)",
  "Face Changer (Strain)": "Gesichtsveränderung (Stress)",
  "Finicky (-2 Repair)": "Knifflig (-2 Reparieren)",
  "Finicky (-4 Repair)": "Knifflig (-4 Reparieren)",
  "Fragile (x1)": "Anfällig (x1)",
  "Fragile (x2)": "Anfällig (x2)",
  "Hardened Senses": "Abgehärtete Sinne",
  "Hardened Senses (Strain)": "Abgehärtete Sinne (Stress)",
  "Hardpoint (Strain)": "Außenlaststation (Stress)",
  "Hardy (Strain)": "Zäh (Stress)",
  "Heavy Weapon Harness - Equipped": "Gyroskopharnisch für Schwere Waffen - angelegt",
  "Hidden Compartment (Strain)": "Verborgenes Fach (Stress)",
  "Hover": "Schweber",
  "Increased Pace (x1)": "Erhöhte Bewegungsweite (x1)",
  "Increased Pace (x2)": "Erhöhte Bewegungsweite (x2)",
  "Increased Pace (x3)": "Erhöhte Bewegungsweite (x3)",
  "Increased Speed": "Erhöhte Geschwindigkeit",
  "Increased Strength (x1)": "Erhöhte Stärke (x1)",
  "Increased Strength (x2)": "Erhöhte Stärke (x2)",
  "Increased Strength (x3)": "Erhöhte Stärke (x3)",
  "Increased Strength (x4)": "Erhöhte Stärke (x4)",
  "Increased Strength (x5)": "Erhöhte Stärke (x5)",
  "Integrated Gear (Strain)": "Integrierte Ausrüstung (Stress)",
  "Leaper (Strain)": "Springer (Stress)",
  "Leg Enhancement": "Beinverbesserung",
  "Leg Enhancement (Strain)": "Beinverbesserung (Stress)",
  "Matter Cutter - Wielded": "Materieschneider - geführt",
  "Mule": "Maultier",
  "Mule (Strain)": "Maultier (Stress)",
  "Pain Editor": "Schmerzhemmer",
  "Pain Editor (Strain)": "Schmerzhemmer (Stress)",
  "Passenger Pod": "Passagiersitze",
  "Passenger, Civilian": "Passagiere, Zivilisten",
  "Passenger, Military": "Passagiere, Militär",
  "Power Loader- Worn": "Schweres Verlade-Exoskelett - getragen",
  "Power Punch (Strain)": "Mächtiger Schlag (Stress)",
  "Power Punch - Unarmed or Natural Damage": "Mächtiger Schlag - Waffenloser oder natürlicher Schaden",
  "Reach (Strain)": "Reichweite (Stress)",
  "Reduced Handling (-1)": "Verringerte Manövrierfähigkeit (-1)",
  "Reduced Handling (-2)": "Verringerte Manövrierfähigkeit (-2)",
  "Reduced Handling (-3)": "Verringerte Manövrierfähigkeit (-3)",
  "Reduced Handling (-4)": "Verringerte Manövrierfähigkeit (-4)",
  "Reduced Handling (-5)": "Verringerte Manövrierfähigkeit (-5)",
  "Reduced Handling (-6)": "Verringerte Manövrierfähigkeit (-6)",
  "Reduced Pace (x1)": "Verringerte Bewegungsweite (x1)",
  "Reduced Pace (x2)": "Verringerte Bewegungsweite (x2)",
  "Reduced Speed (-1)": "Verringerte Geschwindigkeit (-1)",
  "Reduced Speed (-2)": "Verringerte Geschwindigkeit (-2)",
  "Reduced Speed (-3)": "Verringerte Geschwindigkeit (-3)",
  "Reduced Strength (x1)": "Verringerte Stärke (x1)",
  "Reduced Strength (x2)": "Verringerte Stärke (x2)",
  "Reduced Strength (x3)": "Verringerte Stärke (x3)",
  "Reduced Strength (x4)": "Verringerte Stärke (x4)",
  "Redundant Organs (Strain)": "Redundante Organe (Stress)",
  "Replacement Limb (Strain)": "Ersatzgliedmaße (Stress)",
  "Replacement Organs (Strain)": "Ersatzorgane (Stress)",
  "Resilient": "Widerstandsfähig",
  "Robot Frames, Size -1": "Roboter-Rahmen, Größe -1",
  "Robot Frames, Size -2": "Roboter-Rahmen, Größe -2",
  "Robot Frames, Size -3": "Roboter-Rahmen, Größe -3",
  "Robot Frames, Size -4": "Roboter-Rahmen, Größe -4",
  "Robot Frames, Size 1": "Roboter-Rahmen, Größe 1",
  "Robot Frames, Size 2": "Roboter-Rahmen, Größe 2",
  "Robot Frames, Size 3": "Roboter-Rahmen, Größe 3",
  "Robotic Skill +1 Die Type (Academics)": "Roboter-Fertigkeit +1 Würfeltyp (Geisteswissenschaften)",
  "Robotic Skill +1 Die Type (Athletics)": "Roboter-Fertigkeit +1 Würfeltyp (Athletik)",
  "Robotic Skill +1 Die Type (Battle)": "Roboter-Fertigkeit +1 Würfeltyp (Kriegskunst)",
  "Robotic Skill +1 Die Type (Boating)": "Roboter-Fertigkeit +1 Würfeltyp (Seefahrt)",
  "Robotic Skill +1 Die Type (Common Knowledge)": "Roboter-Fertigkeit +1 Würfeltyp (Allgemeinwissen)",
  "Robotic Skill +1 Die Type (Driving)": "Roboter-Fertigkeit +1 Würfeltyp (Fahren)",
  "Robotic Skill +1 Die Type (Electronics)": "Roboter-Fertigkeit +1 Würfeltyp (Elektronik)",
  "Robotic Skill +1 Die Type (Faith)": "Roboter-Fertigkeit +1 Würfeltyp (Glaube)",
  "Robotic Skill +1 Die Type (Fighting)": "Roboter-Fertigkeit +1 Würfeltyp (Kämpfen)",
  "Robotic Skill +1 Die Type (Focus)": "Roboter-Fertigkeit +1 Würfeltyp (Fokus)",
  "Robotic Skill +1 Die Type (Gambling)": "Roboter-Fertigkeit +1 Würfeltyp (Glücksspiel)",
  "Robotic Skill +1 Die Type (Hacking)": "Roboter-Fertigkeit +1 Würfeltyp (Hacken)",
  "Robotic Skill +1 Die Type (Healing)": "Roboter-Fertigkeit +1 Würfeltyp (Heilen)",
  "Robotic Skill +1 Die Type (Intimidation)": "Roboter-Fertigkeit +1 Würfeltyp (Einschüchtern)",
  "Robotic Skill +1 Die Type (Language)": "Roboter-Fertigkeit +1 Würfeltyp (Sprache)",
  "Robotic Skill +1 Die Type (Notice)": "Roboter-Fertigkeit +1 Würfeltyp (Wahrnehmung)",
  "Robotic Skill +1 Die Type (Occult)": "Roboter-Fertigkeit +1 Würfeltyp (Okkultismus)",
  "Robotic Skill +1 Die Type (Performance)": "Roboter-Fertigkeit +1 Würfeltyp (Darbietung)",
  "Robotic Skill +1 Die Type (Persuasion)": "Roboter-Fertigkeit +1 Würfeltyp (Überreden)",
  "Robotic Skill +1 Die Type (Piloting)": "Roboter-Fertigkeit +1 Würfeltyp (Pilot)",
  "Robotic Skill +1 Die Type (Psionics)": "Roboter-Fertigkeit +1 Würfeltyp (Psionik)",
  "Robotic Skill +1 Die Type (Repair)": "Roboter-Fertigkeit +1 Würfeltyp (Reparieren)",
  "Robotic Skill +1 Die Type (Research)": "Roboter-Fertigkeit +1 Würfeltyp (Recherche)",
  "Robotic Skill +1 Die Type (Riding)": "Roboter-Fertigkeit +1 Würfeltyp (Reiten)",
  "Robotic Skill +1 Die Type (Science)": "Roboter-Fertigkeit +1 Würfeltyp (Naturwissenschaften)",
  "Robotic Skill +1 Die Type (Shooting)": "Roboter-Fertigkeit +1 Würfeltyp (Schießen)",
  "Robotic Skill +1 Die Type (Spellcasting)": "Roboter-Fertigkeit +1 Würfeltyp (Zaubern)",
  "Robotic Skill +1 Die Type (Stealth)": "Roboter-Fertigkeit +1 Würfeltyp (Heimlichkeit)",
  "Robotic Skill +1 Die Type (Survival)": "Roboter-Fertigkeit +1 Würfeltyp (Überleben)",
  "Robotic Skill +1 Die Type (Taunt)": "Roboter-Fertigkeit +1 Würfeltyp (Provozieren)",
  "Robotic Skill +1 Die Type (Thievery)": "Roboter-Fertigkeit +1 Würfeltyp (Diebeskunst)",
  "Robotic Skill +1 Die Type (Weird Science)": "Roboter-Fertigkeit +1 Würfeltyp (Verrückte Wissenschaft)",
  "Robotic Skill Bonus (Academics)": "Roboter-Fertigkeitsbonus (Geisteswissenschaften)",
  "Robotic Skill Bonus (Athletics)": "Roboter-Fertigkeitsbonus (Athletik)",
  "Robotic Skill Bonus (Battle)": "Roboter-Fertigkeitsbonus (Kriegskunst)",
  "Robotic Skill Bonus (Boating)": "Roboter-Fertigkeitsbonus (Seefahrt)",
  "Robotic Skill Bonus (Common Knowledge)": "Roboter-Fertigkeitsbonus (Allgemeinwissen)",
  "Robotic Skill Bonus (Driving)": "Roboter-Fertigkeitsbonus (Fahren)",
  "Robotic Skill Bonus (Electronics)": "Roboter-Fertigkeitsbonus (Elektronik)",
  "Robotic Skill Bonus (Faith)": "Roboter-Fertigkeitsbonus (Glaube)",
  "Robotic Skill Bonus (Fighting)": "Roboter-Fertigkeitsbonus (Kämpfen)",
  "Robotic Skill Bonus (Focus)": "Roboter-Fertigkeitsbonus (Fokus)",
  "Robotic Skill Bonus (Gambling)": "Roboter-Fertigkeitsbonus (Glücksspiel)",
  "Robotic Skill Bonus (Hacking)": "Roboter-Fertigkeitsbonus (Hacken)",
  "Robotic Skill Bonus (Healing)": "Roboter-Fertigkeitsbonus (Heilen)",
  "Robotic Skill Bonus (Intimidation)": "Roboter-Fertigkeitsbonus (Einschüchtern)",
  "Robotic Skill Bonus (Language)": "Roboter-Fertigkeitsbonus (Sprache)",
  "Robotic Skill Bonus (Notice)": "Roboter-Fertigkeitsbonus (Wahrnehmung)",
  "Robotic Skill Bonus (Occult)": "Roboter-Fertigkeitsbonus (Okkultismus)",
  "Robotic Skill Bonus (Performance)": "Roboter-Fertigkeitsbonus (Darbietung)",
  "Robotic Skill Bonus (Persuasion)": "Roboter-Fertigkeitsbonus (Überreden)",
  "Robotic Skill Bonus (Piloting)": "Roboter-Fertigkeitsbonus (Pilot)",
  "Robotic Skill Bonus (Psionics)": "Roboter-Fertigkeitsbonus (Psionik)",
  "Robotic Skill Bonus (Repair)": "Roboter-Fertigkeitsbonus (Reparieren)",
  "Robotic Skill Bonus (Research)": "Roboter-Fertigkeitsbonus (Recherche)",
  "Robotic Skill Bonus (Riding)": "Roboter-Fertigkeitsbonus (Reiten)",
  "Robotic Skill Bonus (Science)": "Roboter-Fertigkeitsbonus (Naturwissenschaften)",
  "Robotic Skill Bonus (Shooting)": "Roboter-Fertigkeitsbonus (Schießen)",
  "Robotic Skill Bonus (Spellcasting)": "Roboter-Fertigkeitsbonus (Zaubern)",
  "Robotic Skill Bonus (Stealth)": "Roboter-Fertigkeitsbonus (Heimlichkeit)",
  "Robotic Skill Bonus (Survival)": "Roboter-Fertigkeitsbonus (Überleben)",
  "Robotic Skill Bonus (Taunt)": "Roboter-Fertigkeitsbonus (Provozieren)",
  "Robotic Skill Bonus (Thievery)": "Roboter-Fertigkeitsbonus (Diebeskunst)",
  "Robotic Skill Bonus (Weird Science)": "Roboter-Fertigkeitsbonus (Verrückte Wissenschaft)",
  "Robotic Skill Bonus +2 (Academics)": "Roboter-Fertigkeitsbonus +2 (Geisteswissenschaften)",
  "Robotic Skill Bonus +2 (Athletics)": "Roboter-Fertigkeitsbonus +2 (Athletik)",
  "Robotic Skill Bonus +2 (Battle)": "Roboter-Fertigkeitsbonus +2 (Kriegskunst)",
  "Robotic Skill Bonus +2 (Boating)": "Roboter-Fertigkeitsbonus +2 (Seefahrt)",
  "Robotic Skill Bonus +2 (Common Knowledge)": "Roboter-Fertigkeitsbonus +2 (Allgemeinwissen)",
  "Robotic Skill Bonus +2 (Driving)": "Roboter-Fertigkeitsbonus +2 (Fahren)",
  "Robotic Skill Bonus +2 (Electronics)": "Roboter-Fertigkeitsbonus +2 (Elektronik)",
  "Robotic Skill Bonus +2 (Faith)": "Roboter-Fertigkeitsbonus +2 (Glaube)",
  "Robotic Skill Bonus +2 (Fighting)": "Roboter-Fertigkeitsbonus +2 (Kämpfen)",
  "Robotic Skill Bonus +2 (Focus)": "Roboter-Fertigkeitsbonus +2 (Fokus)",
  "Robotic Skill Bonus +2 (Gambling)": "Roboter-Fertigkeitsbonus +2 (Glücksspiel)",
  "Robotic Skill Bonus +2 (Hacking)": "Roboter-Fertigkeitsbonus +2 (Hacken)",
  "Robotic Skill Bonus +2 (Healing)": "Roboter-Fertigkeitsbonus +2 (Heilen)",
  "Robotic Skill Bonus +2 (Intimidation)": "Roboter-Fertigkeitsbonus +2 (Einschüchtern)",
  "Robotic Skill Bonus +2 (Language)": "Roboter-Fertigkeitsbonus +2 (Sprache)",
  "Robotic Skill Bonus +2 (Notice)": "Roboter-Fertigkeitsbonus +2 (Wahrnehmung)",
  "Robotic Skill Bonus +2 (Occult)": "Roboter-Fertigkeitsbonus +2 (Okkultismus)",
  "Robotic Skill Bonus +2 (Performance)": "Roboter-Fertigkeitsbonus +2 (Darbietung)",
  "Robotic Skill Bonus +2 (Persuasion)": "Roboter-Fertigkeitsbonus +2 (Überreden)",
  "Robotic Skill Bonus +2 (Piloting)": "Roboter-Fertigkeitsbonus +2 (Pilot)",
  "Robotic Skill Bonus +2 (Psionics)": "Roboter-Fertigkeitsbonus +2 (Psionik)",
  "Robotic Skill Bonus +2 (Repair)": "Roboter-Fertigkeitsbonus +2 (Reparieren)",
  "Robotic Skill Bonus +2 (Research)": "Roboter-Fertigkeitsbonus +2 (Recherche)",
  "Robotic Skill Bonus +2 (Riding)": "Roboter-Fertigkeitsbonus +2 (Reiten)",
  "Robotic Skill Bonus +2 (Science)": "Roboter-Fertigkeitsbonus +2 (Naturwissenschaften)",
  "Robotic Skill Bonus +2 (Shooting)": "Roboter-Fertigkeitsbonus +2 (Schießen)",
  "Robotic Skill Bonus +2 (Spellcasting)": "Roboter-Fertigkeitsbonus +2 (Zaubern)",
  "Robotic Skill Bonus +2 (Stealth)": "Roboter-Fertigkeitsbonus +2 (Heimlichkeit)",
  "Robotic Skill Bonus +2 (Survival)": "Roboter-Fertigkeitsbonus +2 (Überleben)",
  "Robotic Skill Bonus +2 (Taunt)": "Roboter-Fertigkeitsbonus +2 (Provozieren)",
  "Robotic Skill Bonus +2 (Thievery)": "Roboter-Fertigkeitsbonus +2 (Diebeskunst)",
  "Robotic Skill Bonus +2 (Weird Science)": "Roboter-Fertigkeitsbonus +2 (Verrückte Wissenschaft)",
  "Scanner (Strain)": "Scanner (Stress)",
  "Size 1": "Größe 1",
  "Size 1 (Strain)": "Größe 1 (Stress)",
  "Size 2": "Größe 2",
  "Size 2 (Strain)": "Größe 2 (Stress)",
  "Size 3": "Größe 3",
  "Size 3 (Strain)": "Größe 3 (Stress)",
  "Skill Bonus (Strain)": "Fertigkeitsbonus (Stress)",
  "Skill Bonus +2 (Strain)": "Fertigkeitsbonus +2 (Stress)",
  "Skill Chip (Strain)": "Fertigkeitschip (Stress)",
  "Smarts Increase (Cyberware)": "Verstand-Erhöhung (Cyberware)",
  "Smarts Increase (Robotic Mods)": "Verstand-Erhöhung (Roboter-Mods)",
  "Spirit Increase (Cyberware)": "Willenskraft-Erhöhung (Cyberware)",
  "Spirit Increase (Robotic Mods)": "Willenskraft-Erhöhung (Roboter-Mods)",
  "Starship Mods & Size": "Raumschiff-Mods & Größe",
  "Strength": "Stärke",
  "Strength (x1)": "Stärke (x1)",
  "Strength (x2)": "Stärke (x2)",
  "Strength (x3)": "Stärke (x3)",
  "Strength (x4)": "Stärke (x4)",
  "Strength (x5)": "Stärke (x5)",
  "Strength Increase (Cyberware)": "Stärke-Erhöhung (Cyberware)",
  "Strength Increase (Robotic Mods)": "Stärke-Erhöhung (Roboter-Mods)",
  "Tandem Pilots": "Tandempiloten",
  "Targeting System": "Zielsystem",
  "Targeting System (Strain)": "Zielsystem (Stress)",
  "Threat Analyzer (Strain)": "Bedrohungseinschätzer (Stress)",
  "Toughness": "Robustheit",
  "Toughness (Strain)": "Robustheit (Stress)",
  "Toughness (x1)": "Robustheit (x1)",
  "Toughness (x2)": "Robustheit (x2)",
  "Toughness (x3)": "Robustheit (x3)",
  "Toughness (x4)": "Robustheit (x4)",
  "Toughness (x5)": "Robustheit (x5)",
  "Toxin Filters": "Toxinfilter",
  "Toxin Filters (Strain)": "Toxinfilter (Stress)",
  "Tracked": "Kettenfahrzeug",
  "Trauma Pack": "Traumaset",
  "Vehicle Mods & Size": "Fahrzeug-Mods & Größe",
  "Very Resilient": "Sehr Widerstandsfähig",
  "Vigor Increase (Cyberware)": "Konstitution-Erhöhung (Cyberware)",
  "Vigor Increase (Robotic Mods)": "Konstitution-Erhöhung (Roboter-Mods)",
  "Walker Mods & Size": "Mech-Mods & Größe",
  "Wall Walker (Strain)": "Wandkrabbler (Stress)",
  "Water, Jet": "Wasserfahrzeug (Düse)",
  "Water, Turboprop": "Wasserfahrzeug (Schraube)",
  "Wheeled": "Radfahrzeug",
  "Attractive (Strain)": "Attraktiv (Stress)"
};

// Voraussetzungen (system.requirements) von Talenten. SWADE zeigt für die Typen
// skill/edge/hindrance/other das Feld `label` an; bei Rang und Attribut
// übersetzt das System selbst, dort ist `label` wirkungslos.
const argaRequirementEdgeByEn = {
  "Mr. Fix It": "Reparaturgenie",
  "Ace": "Ass am Steuer",
  "Arcane Background (Chaplain)": "Arkaner Hintergrund (Kaplan)",
  "Arcane Background (Chronomancer)": "Arkaner Hintergrund (Chronomant)",
  "Arcane Background (Gravlock)": "Arkaner Hintergrund (Gravitationshexer)",
  "Arcane Background (Hard-light Controller)": "Arkaner Hintergrund (Hartlichtformer)",
  "Arcane Background (Miracles)": "Arkaner Hintergrund (Wunder)",
  "Arcane Background (Mystic)": "Arkaner Hintergrund (Mystiker)",
  "Arcane Background (Psionics)": "Arkaner Hintergrund (Psionik)",
  "Arcane Background (Psyker)": "Arkaner Hintergrund (Psioniker)",
  "Arcane Background (Shepherd)": "Arkaner Hintergrund (Hirte)",
  "Arcane Background (Shifter)": "Arkaner Hintergrund (Wandler)",
  "Arcane Background (Star Knight)": "Arkaner Hintergrund (Sternenritter)",
  "Arcane Background (Technomancer)": "Arkaner Hintergrund (Technomancer)",
  "Arcane Background (Warper)": "Arkaner Hintergrund (Former)",
  "Assassin": "Assassine",
  "Attractive": "Attraktiv",
  "Brawler": "Raufbold",
  "Command": "Anführer",
  "Common Bond": "Selbstlos",
  "Counterattack": "Riposte",
  "Cyber Tolerant": "Kybernetische Toleranz",
  "First Strike": "Erstschlag",
  "Laser Parry": "Hartlichtparade",
  "Laser Reflect": "Hartlichtreflexion",
  "Luck": "Glück",
  "Natural Leader": "Geborener Anführer",
  "Nerves of Steel": "Schmerzresistenz",
  "Sneak Attack": "Hinterhältiger Angriff",
  "Star Wizard": "Sternenmagier",
  "Tactician": "Taktiker"
};

// Handicap-Namen (Kernregeln).
const argaRequirementHindranceByEn = {
  "Bloodthirsty": "Blutrünstig",
  "Mean": "Fies",
  "Ruthless": "Skrupellos",
  "Ugly": "Hässlich"
};

// Fertigkeitsnamen wie im Pack von argas-swade-translation-german, damit die
// Voraussetzung genauso heißt wie die Fertigkeit auf dem Charakterbogen.
const argaRequirementSkillByEn = {
  "Academics": "Geisteswissenschaften",
  "Athletics": "Athletik",
  "Battle": "Kriegskunst",
  "Boating": "Seefahrt",
  "Common Knowledge": "Allgemeinwissen",
  "Driving": "Fahren",
  "Electronics": "Elektronik",
  "Faith": "Glaube",
  "Fighting": "Kämpfen",
  "Focus": "Fokus",
  "Gambling": "Glücksspiel",
  "Hacking": "Hacken",
  "Healing": "Heilen",
  "Intimidation": "Einschüchtern",
  "Language": "Sprache",
  "Notice": "Wahrnehmung",
  "Occult": "Okkultismus",
  "Performance": "Darbietung",
  "Persuasion": "Überreden",
  "Piloting": "Pilot",
  "Psionics": "Psionik",
  "Repair": "Reparieren",
  "Research": "Recherche",
  "Riding": "Reiten",
  "Science": "Naturwissenschaften",
  "Shooting": "Schießen",
  "Spellcasting": "Zaubern",
  "Stealth": "Heimlichkeit",
  "Survival": "Überleben",
  "Taunt": "Provozieren",
  "Thievery": "Diebeskunst",
  "Unskilled Attempt": "Ungeübter Versuch",
  "Weird Science": "Verrückte Wissenschaft"
};

// Freitext-Voraussetzungen (Typ "other"); Talentnamen darin werden zusätzlich
// über argaRequirementEdgeByEn aufgelöst.
const argaRequirementOtherByEn = {
  "Arcane Background (Any)": "Arkaner Hintergrund (beliebig)",
  "arcane skill d8+": "Arkane Fertigkeit W8+",
  "may not have the Star Knave Edge": "darf nicht das Talent Sternenschuft haben",
  "may not have the Star Wizard Edge": "darf nicht das Talent Sternenmagier haben",
  "other Requirements are listed in the specific packages below.": "weitere Voraussetzungen sind in den unten stehenden Paketen aufgeführt"
};

// Farben der Abenteuer-Ordner. Foundry sortiert sie alphabetisch nach dem
// ANGEZEIGTEN Namen; weil die deutschen Namen anders sortieren als die
// englischen, stünden sonst zwei gleichfarbige Ordner nebeneinander. Zwei
// getauschte Farbwerte stellen den Wechsel hell/dunkel wieder her.
// Geschlüsselt über den englischen Ordnernamen, damit die Zuordnung von der
// Reihenfolge unabhängig ist.
const argaScifiFolderColorByEn = {
  "Emergency Evac": "#30999c",
  "Chariots of Darkness and Light": "#49dfe4",
};

// Babeles eingebauter "nameCollection" fasst nur `name` an; dieser Converter
// erledigt Namen UND Farben. Das scifi-Präfix im Namen ist nötig, weil
// Converter-Namen bei Babele modulübergreifend global sind.
const argaScifiAdventureFolders = (folders, translations) => {
  if (!Array.isArray(folders)) return folders;
  return folders.map((folder) => {
    if (!folder || typeof folder !== 'object') return folder;
    const patch = {};
    const de = translations?.[folder.name];
    if (de) patch.name = de;
    const color = argaScifiFolderColorByEn[folder.name];
    if (color && folder.color !== color) patch.color = color;
    if (!Object.keys(patch).length) return folder;
    return foundry.utils.mergeObject(folder, { ...patch, translated: true }, { inplace: false });
  });
};
// Beim Export einer Übersetzungsdatei die Ordnernamen als Paare anbieten,
// damit der folders-Block nicht verloren geht.
argaScifiAdventureFolders.extract = (folders) => {
  if (!Array.isArray(folders)) return {};
  return folders.reduce((out, folder) => {
    if (folder?.name) out[folder.name] = folder.name;
    return out;
  }, {});
};

// Beschreibungen, die ein Grant dem verliehenen Item per mutation mitgibt.
// Schlüssel: die ersten 80 Zeichen des englischen Textes ohne HTML-Tags und
// benannte Entities, Leerraum zusammengezogen.
const argaGrantMutationDescriptionByEn = {
  "Humans begin play with any Novice @UUID[Compendium.swade-core-rules.swade-rules.": "<p>Menschen beginnen das Spiel mit einem Anfänger-Talent ihrer Wahl. Sie müssen dabei wie üblich die Voraussetzungen erfüllen.</p>",
  "Dwarven eyes are accustomed to the dark of the underearth. They ignore penalties": "<p>Zwergenaugen sind an die Dunkelheit unter der Erde gewöhnt. Sie ignorieren Abzüge für Düstere und Dunkle Beleuchtung.</p>",
  "Rakashans can be cruel to their foes, often toying with them for simple amusemen": "<p>Rakashaner können ihren Feinden gegenüber grausam sein, und oft spielen sie mit ihnen, nur um sich zu amüsieren. Sie nehmen selten Gefangene und haben wenig Hemmungen, gefangene Feinde zu bestrafen.</p>",
  "Rakashans actually can swim, they just shun it and are not particularly good at ": "<p>Rakashaner könnten schwimmen, sie tun es nur nicht gern und sind nicht besonders gut darin. Sie ziehen -2 von ihren Proben auf Athletik (Schwimmen) ab, und jeder Zoll, den sie im Wasser zurücklegen, kostet sie 3\" Bewegungsweite.</p>",
  "Rakashan eyes amplify light. They ignore penalties for Dim and Dark @UUID[Compen": "<p>Die Augen der Rakashaner verstärken das verfügbare Licht. Sie ignorieren Abzüge für Düstere und Dunkle Beleuchtung.</p>",
  "Rakashan society rose at the expense of another. Pick a common ancestry in your ": "<p>Die Gesellschaft der Rakashaner hat sich auf Kosten eines anderen Volks profiliert. Wähle ein anderes Volk aus, das in deinem Setting weit verbreitet ist. Mitglieder dieser beiden Kulturen ziehen -2 von Überreden ab, wenn sie miteinander umgehen, und greifen sich oft an, sobald sie sich nur sehen.</p>",
  "Shepherds have an unflappable belief in the source of their power. They must mak": "<p><em>Hirten haben einen unerschütterlichen Glauben an die Quelle ihrer Kraft. Sie müssen einen Schwur (schwer) ablegen, um ihrer Sache und ihren Grundsätzen zu dienen, was auch immer das sein mag. Wenn sie sich nicht an diese Werte halten, ziehen sie eine Woche lang -2 von ihren Glaubensproben ab. Wahrhaft frevelhafte Handlungen können sie ihrer Mächte berauben, bis sie auf irgendeine Weise sühnen.</em></p><p>(Leicht oder Schwer)</p>\n<p>Der Charakter hat jemandem oder etwas, an das er glaubt, einen Eid geschworen. Wie gefährlich es ist, den Schwur zu erfüllen, und wie oft er ins Spiel kommt, bestimmt die Schwere des @UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor01charac.JournalEntryPage.01hindrances0000]{Handicaps}. Ein Schwur (@UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor01charac.JournalEntryPage.01characters0000#handicaps]{leicht}) könnte sein, einem Orden mit breit gefasstem Aufgabengebiet zu dienen, das selten in Konflikt mit den Zielen der Gruppe kommt.</p>\n<p>Bei einem Schwur (@UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor01charac.JournalEntryPage.01characters0000#handicaps]{schwer}) muss der Charakter oft viel Zeit auf seine Aufgaben verwenden und bringt sich dabei in Gefahr.</p>",
  "Aquarians cannot drown in water and move at their full Pace when swimming. See @": "<p>Aquarianer können in Wasser nicht ertrinken und bewegen sich beim Schwimmen mit ihrer vollen Bewegungsweite. Siehe Bewegung für die normalen Schwimmgeschwindigkeiten.</p>",
  "Aquarians must immerse themselves in water one hour out of every 24 or become au": "<p>Aquarianer müssen sich eine Stunde pro 24 Stunden in Wasser befinden, sonst erleiden sie jeden Tag eine automatische Erschöpfungsstufe, bis sie Ausgeschaltet sind. An dem Tag, nachdem sie durch Dehydrierung Ausgeschaltet wurden, sterben sie. Jede Stunde, die sie im Wasser verbringen, stellt eine Stufe Erschöpfung wieder her.</p>",
  "Aquarians are used to the darkness of the depths. They ignore penalties for Dim ": "<p>Aquarianer sind an die Dunkelheit der Tiefe gewöhnt. Sie ignorieren Abzüge für Düstere und Dunkle Beleuchtung.</p>",
  "Life in the depths of their watery worlds has made aquarian flesh tough and resi": "<p>Das Leben in den Tiefen ihrer nassen Welt hat das Fleisch der Aquarianer zäh und widerstandsfähig werden lassen. Addiere +1 auf ihre Robustheit.</p>",
  "Persuasion and Stealth are not Core Skills": "<p>Überreden und Heimlichkeit sind keine Kernfertigkeiten</p>",
  "Pacifist replaced with No Core Skills": "<p>Pazifist ersetzt durch Keine Kernfertigkeiten</p>",
  "Strain 2(2): Blades or claws deal Str+d4 damage. If purchased a second time the ": "<p><strong>Stress 2(2):</strong></p><p>Klingen oder Klauen richten Stä+W4 Schaden an. Wenn sie ein zweites Mal gewählt werden, erhöht sich der Schaden auf Stä+W6, PB 2. Klauen können als begrenzte freie Aktion aus- oder eingefahren werden.</p>",
  "Mods: 2(5) Increase the suit’s Strength a die type thanks to improved hydraulic ": "<p><strong>Mods: 2(5)</strong></p> <p>Erhöhe die Stärke des Anzugs um einen Würfeltyp dank verbesserter Hydrauliksysteme, künstlicher Muskulatur, stärkerer Servomotoren oder effizienter Energienutzung.</p>",
  "Mods: -2(2) The suit sacrifices speed for more carrying capacity; reduce its Pac": "<p><strong>Mods: -2(2)</strong></p> <p>Der Anzug opfert Geschwindigkeit für mehr Tragekapazität; reduziere seine Bewegungsweite um −2 auf ein Minimum von 4. Dies kann nicht mit Erhöhter Bewegungsweite kombiniert werden.</p>",
  "Mods: Half Size(2) Water turbines move the suit its normal Pace underwater or in": "<p><strong>Mods: Halbe Größe(2)</strong></p> <p>Wasserturbinen bewegen den Anzug mit seiner normalen Bewegungsweite unter Wasser oder in Hochdruckatmosphären und können (wenn sie versiegelt sind) einem Druck von bis zu 150 Metern Tiefe standhalten. Wenn der Anzug den Mod ein zweites Mal erhält, erhöht sich seine Höchstgeschwindigkeit unter Wasser auf 40 km/h (Geschwindigkeitsstufe 4) und er kann Tiefen von bis zu 900 Metern standhalten.</p>",
  "Mods: 1(5) The power armor’s Frame and the universal protection it affords the w": "<p><strong>Mods: 1(5)</strong></p> <p>Das Gestell der Servorüstung und der universelle Schutz, den sie dem Träger bietet, wurden verstärkt und verleiht +1 Robustheit.</p>",
  "Mods: 1(2) The suit’s sensors can detect and identify the composition of matter ": "<p><strong>Mods: 1(2)</strong></p> <p>Diese Sensoren spüren die Zusammensetzung von bekannter Materie oder Energie in bis zu 50 Metern Entfernung auf. Das Ziel muss nicht sichtbar sein, aber bestimmte Arten von Materie oder Energie können den Scanner stören (SL-Entscheidung). Wird dieser Mod ein zweites Mal gewählt, erhöht sich die Reichweite auf 500 Meter.</p>",
  "Mods: Half Size(3) The suit has expandable wings and thrusters for VTOL flight a": "<p><strong>Mods: Halbe Größe(3)</strong></p> <p>Der Anzug hat ausfahrbare Flügel und Triebwerke fürs Senkrechtstarter-Fliegen mit Bewegungsweite 6 (6 km/h, Geschwindigkeitsstufe 1). Wenn der Mod ein zweites Mal genommen wird, erhöht sich die Höchstgeschwindigkeit beim Fliegen auf 96 km/h (Geschwindigkeitsstufe 6) und beim dritten Mal auf 320 km/h (Geschwindigkeitsstufe 11).</p>",
  "Mods:1(3) Powerful motors in the leg joints increase movement speed. The suit’s ": "<p><strong>Mods:1(3)</strong></p> <p>Starke Motoren in den Beingelenken erhöhen die Geschwindigkeit. Jedes Mal, wenn diese Mod gewählt wird, erhöht sich die Bewegungsweite des Anzugs um +2 und sein Sprintwürfel verbessert sich um einen Würfeltyp.</p>",
  "Mods: Size(1) Radar-absorbent materials, heat baffles, and signal distortion mak": "<p><strong>Mods: Größe(1)</strong></p> <p>Radarabsorbierende Materialien, Hitzeleitbleche und Signalverzerrung machen den Anzug für Sensoren weniger auffindbar. Der Benutzer erleidet nicht den üblichen Abzug auf Heimlichkeitsproben, und Proben, um die Rüstung mit Elektronik zu erfassen, erleiden einen Abzug von −4. Auf ES II kann sich der Anzug ähnlich wie ein Chamäleon an seine Umgebung anpassen. Wahrnehmungsproben oder Angriffe auf den Anzug mit direkt feuernden Waffen erleiden −2 bzw. −4 auf ES III. Das Aktivieren und Deaktivieren des Tarnmodus ist eine begrenzte Aktion. Der Tarnmodus wird in jeder Runde negiert, in welcher der Anzug eine Waffe abfeuert oder eine andere Aktion durchführt, die erhebliche Energie freisetzt. Er ist auch für elektronische Sensoren sichtbar, wenn er einen aktiven Scan durchführt.</p>",
  "Chaplains must make a Vow (Major) to serve their cause and its tenets— whatever ": "<p><em>Kapläne müssen einen Schwur (schwer) ablegen, ihrer Sache und ihren Grundsätzen (was auch immer das sein mag) bis zu ihrem letzten Atemzug zu dienen. Ein Bruch des Glaubens, ob gewollt oder nicht, führt dazu, dass sie eine Woche lang -2 von ihren Glaubensproben abziehen müssen. Wirklich frevelhafte Taten können sie ihrer Mächte berauben, bis sie auf irgendeine Weise sühnen.</em></p><p>(Leicht oder Schwer)</p>\n<p>Der Charakter hat jemandem oder etwas, an das er glaubt, einen Eid geschworen. Wie gefährlich es ist, den Schwur zu erfüllen, und wie oft er ins Spiel kommt, bestimmt die Schwere des @UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor01charac.JournalEntryPage.01hindrances0000]{Handicaps}. Ein Schwur (@UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor01charac.JournalEntryPage.01characters0000#handicaps]{leicht}) könnte sein, einem Orden mit breit gefasstem Aufgabengebiet zu dienen, das selten in Konflikt mit den Zielen der Gruppe kommt.</p>\n<p>Bei einem Schwur (@UUID[Compendium.swade-core-rules.swade-rules.JournalEntry.swadecor01charac.JournalEntryPage.01characters0000#handicaps]{schwer}) muss der Charakter oft viel Zeit auf seine Aufgaben verwenden und bringt sich dabei in Gefahr.</p>",
  "The walker carries a physical shield. It provides +2 Parry and –2 Cover (see Shi": "<p>Der Mech trägt einen physischen Schild, der +2 Parade und -2 Deckung bietet (siehe Schilde, Savage Worlds). Der Schild hat eine Härte von 20 und bietet +10 Schwere Panzerung, falls jemand versucht, durch ihn hindurch zu schießen (siehe Hindernisse in Savage Worlds). Erfordert einen Arm.</p>",
  "A weapon like a chain-blade or heavy sword designed to cut into the armor of riv": "<p>Eine Kettenklinge oder ein schweres Schwert, die in die Panzerung von gegnerischen Mechs oder Panzern schneiden soll. Sie hat die Größe des Mechs und verursacht Stä+W12 Schaden, PB 6, Schwere Waffe. Erfordert einen Arm.</p>",
  "Str+d12 damage, AP 12, Heavy Weapon. Requires one arm to use.": "<p>Stä+W12 Schaden, PB 12, Schwere Waffe. Erfordert einen Arm.</p>",
  "Stun Gun: The drone contains a stun weapon with a Range of 5/10/20, has a Shooti": "<ul><li><strong>Betäubungswaffe:</strong> Die Drohne enthält eine Betäubungswaffe mit einer Reichweite von 5/10/20, Schießen W6 und jeder, der von der Waffe getroffen wird, muss eine Konstitutionsprobe ablegen (bei -2 mit einer Steigerung) oder wird Betäubt. Sie hat 10 Schuss, bevor sie eine Stunde lang aufgeladen werden muss.</li></ul>",
  "Firing Platform: The drone is equipped with a small blaster and a Shooting skill": "<ul><li><strong>Feuerplattform:</strong> Die Drohne ist mit einem kleinen Blaster und Schießen W6 ausgestattet. Der Blaster hat Reichweite 5/10/20, Schaden 2W6, FR 3 und ignoriert Rückstoß. Die Drohne verfügt über 50 Schuss, bevor sie eine Stunde lang aufgeladen werden muss.</li></ul>",
};
const argaGrantBeschreibungsSchluessel = (text) => String(text)
  .replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

// Arkaner-Hintergrund-Namen für system.arcane der Mächte UND für die
// powerPoints-Pool-Schlüssel der Akteure. system.arcane ist zugleich der
// Schlüssel zum Machtpunkte-Pool (system.powerPoints[arcane]) - beide Seiten
// MÜSSEN dieselbe Karte benutzen, sonst verliert die Macht ihren Pool.
// „Technomancer" fehlt absichtlich: in beiden Sprachen gleich.
const argaArkanByEn = {
  "Mystic Power": "Mystische Kräfte",
  "Star Knight": "Sternenritter",
  "Warper": "Former",
  "Psyker": "Psioniker",
  "Mystic": "Mystiker",
  "Gravlock": "Gravitationshexer",
  "Hard-light Controller": "Hartlichtformer",
  "Shepherd": "Hirte",
  "Shifter": "Wandler",
  "Chronomancer": "Chronomant",
  "Fragment of Ka'han": "Fragment von Ka'han",
};

Hooks.once('babele.init', (babele) => {
  argaRegisterSettings();
  // Ohne aktives Originalmodul KEINE Übersetzung registrieren (Voraussetzung).
  if (argaModuleDisabled() || !originalActive()) return;

  // ActiveEffect.changes: Standard-"structured"-Converter durch ein einfaches
  // Pfad-Mapping ersetzen. Der benennt sein Objekt nach den change-keys;
  // kollidieren deren Präfixe, scheitert mergeObject und Babele bricht die
  // Übersetzung des ganzen Dokuments ab. changes sind reine Mechanik.
  babele.registerConverters({
    // Nur `label` ersetzen; type/selector/value tragen die Regelmechanik und
    // bleiben unangetastet.
    requirementsTranslation: (original) => {
      if (!Array.isArray(original)) return original;
      return original.map((req) => {
        if (!req || typeof req !== 'object') return req;
        if (typeof req.label !== 'string' || req.label === '') return req;
        let de;
        switch (req.type) {
          case 'skill':     de = argaRequirementSkillByEn[req.label]; break;
          case 'edge':      de = argaRequirementEdgeByEn[req.label]; break;
          case 'hindrance': de = argaRequirementHindranceByEn[req.label]; break;
          // Im Freitextfeld stehen teils reine Talentnamen ("Command", "Mr. Fix It").
          case 'other':     de = argaRequirementOtherByEn[req.label] ?? argaRequirementEdgeByEn[req.label]; break;
          default: return req;
        }
        return de ? { ...req, label: de } : req;
      });
    },
    advancesTranslation: (original) => {
      if (!Array.isArray(original)) return original;
      const result = JSON.parse(JSON.stringify(original));
      for (const adv of result) {
        if (typeof adv?.notes !== 'string') continue;
        const plain = adv.notes.replace(/<[^>]+>/g, '').trim();
        const dn = argaAdvanceNoteByEn[plain];
        if (dn) adv.notes = adv.notes.split(plain).join(dn);
      }
      return result;
    },
    // `system.grants` ist ein ARRAY, und Arrays kann Babele nicht teilweise
    // mischen: eine zurückgegebene Vollkopie überschreibt die Arbeit des
    // GRW-Converters, sobald die hiesige Typ-Zuordnung zuletzt läuft. Deshalb in
    // GRW-Packs schweigen und ohne echte Änderung `undefined` liefern.
    scifiGrantsTranslation: (original, _uebersetzung, _quelle, kompendium) => {
      if (!Array.isArray(original)) return undefined;
      if (scifiGrwPack(kompendium)) return undefined; // GRW versorgt sein grants-Feld selbst
      let geaendert = false;
      const result = JSON.parse(JSON.stringify(original));
      for (const g of result) {
        if (g?.uuid && argaGrantUuidFix[g.uuid]) { g.uuid = argaGrantUuidFix[g.uuid]; geaendert = true; }
        const dn = argaGrantNameByUuid[g?.uuid];
        if (dn && g.name !== dn) { g.name = dn; geaendert = true; }
        if (typeof g?.mutation?.name === 'string' && argaGrantMutationNameByEn[g.mutation.name]
            && g.mutation.name !== argaGrantMutationNameByEn[g.mutation.name]) {
          g.mutation.name = argaGrantMutationNameByEn[g.mutation.name];
          geaendert = true;
        }
        // Die mutation wird beim Verleihen KOMPLETT auf das neue Item
        // geschrieben - ein englisches system.arcane darin brächte die Macht
        // zurück in eine englische Pool-Gruppe. Gleiche Karte wie scifiArcane.
        if (typeof g?.mutation?.system?.arcane === 'string' && argaArkanByEn[g.mutation.system.arcane]
            && g.mutation.system.arcane !== argaArkanByEn[g.mutation.system.arcane]) {
          g.mutation.system.arcane = argaArkanByEn[g.mutation.system.arcane];
          geaendert = true;
        }
        if (typeof g?.mutation?.system?.description === 'string') {
          const de = argaGrantMutationDescriptionByEn[argaGrantBeschreibungsSchluessel(g.mutation.system.description)];
          if (de && de !== g.mutation.system.description) { g.mutation.system.description = de; geaendert = true; }
        }
        const aktionen = g?.mutation?.system?.actions?.additional;
        if (aktionen && typeof aktionen === 'object' && !Array.isArray(aktionen)) {
          for (const aktion of Object.values(aktionen)) {
            if (typeof aktion?.name === 'string' && argaActionNameByEn[aktion.name] && aktion.name !== argaActionNameByEn[aktion.name]) {
              aktion.name = argaActionNameByEn[aktion.name];
              geaendert = true;
            }
          }
        }
        // Effekt-Namen des verliehenen Items mitgeben. SWADE schreibt die
        // mutation per updateSource auf die Kopie; bei `effects` ist das ein
        // Teil-Update je `_id`, die `changes` bleiben unberührt.
        const effekte = argaGrantEffectNameByUuid[g?.uuid];
        if (effekte && g && typeof g === 'object') {
          const vorhanden = Array.isArray(g.mutation?.effects) ? g.mutation.effects : [];
          const liste = vorhanden.map((e) => ({ ...e }));
          for (const [effId, name] of Object.entries(effekte)) {
            const treffer = liste.find((e) => e?._id === effId);
            if (treffer) {
              if (treffer.name !== name) { treffer.name = name; geaendert = true; }
            } else {
              liste.push({ _id: effId, name });
              geaendert = true;
            }
          }
          if (liste.length) {
            g.mutation = g.mutation ?? {};
            g.mutation.effects = liste;
          }
        }
      }
      return geaendert ? result : undefined;
    },
    // Quellenangabe (system.source), sichtbar im Kopf jedes Item-Blatts. Im
    // ganzen Modul kommen nur diese drei Werte vor.
    scifiSource: (source) => {
      if (typeof source !== 'string') return undefined;
      const map = {
        "Science Fiction Companion": "Science-Fiction-Kompendium",
        "SWADE Core Rules": "Grundregelwerk",
        "Fantasy Companion": "Fantasy-Kompendium",
      };
      return map[source];
    },
    // Arkaner Hintergrund einer Macht (system.arcane), sichtbar als
    // Gruppenüberschrift im Mächte-Reiter. Unbekanntes → undefined; eine
    // vorhandene Eintrags-Übersetzung hat Vorrang.
    scifiArcane: (arcane, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      if (typeof arcane !== 'string') return undefined;
      return argaArkanByEn[arcane];
    },
    // Gegenstück zu scifiArcane am AKTEUR: der Machtpunkte-Pool hängt am
    // arcane-Namen. Liefert ein TEILOBJEKT nur mit den neuen deutschen
    // Schlüsseln; der englische Alt-Schlüssel bleibt stehen und ist unsichtbar,
    // weil der Bogen nach den arcane-Werten der Mächte gruppiert.
    scifiPowerPoints: (pools) => {
      if (!pools || typeof pools !== 'object' || Array.isArray(pools)) return undefined;
      const patch = {};
      for (const [key, val] of Object.entries(pools)) {
        const de = argaArkanByEn[key];
        if (de && !(de in pools)) patch[de] = foundry.utils.deepClone(val);
      }
      return Object.keys(patch).length ? patch : undefined;
    },
    // Rang im Bogen-Kopf (system.advances.rank): ein Freitext-Feld, das SWADE
    // unübersetzt anzeigt. Rangleiter wortgleich mit scifiPowerRank.
    scifiRank: (rank, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      return {
        "Novice": "Anfänger",
        "Seasoned": "Fortgeschritten",
        "Veteran": "Veteran",
        "Heroic": "Heroisch",
        "Legendary": "Legendär",
      }[rank];
    },
    // Beschriftung der Setting-Zusatzwerte am Akteur
    // (system.additionalStats.*.label); liefert ein Teilobjekt.
    scifiAdditionalStats: (stats) => {
      if (!stats || typeof stats !== 'object' || Array.isArray(stats)) return undefined;
      const labelMap = { "Strain": "Stress" };
      const patch = {};
      for (const [key, val] of Object.entries(stats)) {
        const de = labelMap[val?.label];
        if (de) patch[key] = { label: de };
      }
      return Object.keys(patch).length ? patch : undefined;
    },
    // Ladungs-Namen (system.charges.charges[].name), wortgleich mit dem
    // chargeNames-Converter des GRW-Moduls. Arrays kann Babele nicht teilweise
    // mischen, deshalb nur eigene Packs anfassen und ohne Ersetzung `undefined`.
    scifiCharges: (charges, _uebersetzung, _quelle, kompendium) => {
      if (!Array.isArray(charges)) return undefined;
      if (!scifiEigenesPack(kompendium)) return undefined;
      let geaendert = false;
      const ersetzt = charges.map((c) => {
        if (c && typeof c === 'object' && c.name === 'Charges') {
          geaendert = true;
          return { ...c, name: 'Ladungen' };
        }
        return c;
      });
      return geaendert ? ersetzt : undefined;
    },
    scifiAdventureFolders: argaScifiAdventureFolders,
    // Item-Kategorien (system.category); die Groß- und Kleinschreibvarianten
    // des Originals sind bewusst mitgeführt.
    categoryTranslation: (category) => {
      if (typeof category !== 'string') return undefined;
      const map = {
        "Armored Suits": "Gepanzerte Anzüge",
        "Energy Armor": "Kraftfeld",
        "Power Armor": "Servorüstungen",
        "Shields": "Schilde",
        "Spacesuits": "Raumanzüge",
        "Arcane Background": "Arkaner Hintergrund",
        "Background Edges": "Hintergrundtalente",
        "Chaplain Edges": "Kaplantalente",
        "Chronomancer Edges": "Chronomantentalente",
        "chronomancer Edges": "Chronomantentalente",
        "Combat Edges": "Kampftalente",
        "Cyberware Edges": "Cyberware-Talente",
        "Cyberware edges": "Cyberware-Talente",
        "Edge Actions": "Talent-Aktionen",
        "Gravlock Edges": "Gravitationshexertalente",
        "Hard-light Controller Edges": "Hartlichtformertalente",
        "Hard-Light Controller Edges": "Hartlichtformertalente",
        "Leadership Edges": "Anführertalente",
        "Legendary Edges": "Legendäre Talente",
        "Mystic Edges": "Mystikertalente",
        "Power Edges": "Machttalente",
        "Professional Edges": "Expertentalente",
        "Psyker Edges": "Psionikertalente",
        "Shepherd Edges": "Hirtentalente",
        "Shifter Edges": "Wandlertalente",
        "Social Edges": "Soziale Talente",
        "Star Knight Edges": "Sternenrittertalente",
        "Technomancer Edges": "Technomancertalente",
        "Warper Edges": "Formertalente",
        "Gear, Adventuring": "Ausrüstung, Abenteurer-",
        "Gear, Animals": "Ausrüstung, Tiere",
        "Gear, Clothing": "Ausrüstung, Kleidung",
        "Gear, Electronics": "Ausrüstung, Elektronik",
        "Gear, Firearms Accessories": "Ausrüstung, Feuerwaffenzubehör",
        "Gear, Food": "Ausrüstung, Nahrungsmittel",
        "Gear, Locomotion": "Ausrüstung, Fortbewegung",
        "Gear, Medical": "Ausrüstung, Medizin",
        "Gear, Packs": "Ausrüstung, Pakete",
        "Gear, Personal Defense": "Ausrüstung, Verteidigung",
        "Cyberware, Body": "Cyberware, Körper",
        "Cyberware, Defensive": "Cyberware, Defensiv",
        "Cyberware, Offensive": "Cyberware, Offensiv",
        "Cyberware, Locomotion": "Cyberware, Fortbewegung",
        "Power Armor Mods, Core Systems": "Servorüstungs-Mods, Kernsysteme",
        "Power Armor Mods, Defensive Systems": "Servorüstungs-Mods, Defensivsysteme",
        "Power Armor Mods, Locomotion": "Servorüstungs-Mods, Fortbewegung",
        "Power Armor Mods, Negative Qualities": "Servorüstungs-Mods, Negative Eigenschaften",
        "Power Armor Mods, Offensive Systems": "Servorüstungs-Mods, Offensivsysteme",
        "Robotic Mods, Core Systems": "Roboter-Mods, Kernsysteme",
        "Robotic Mods, Defensive Systems": "Roboter-Mods, Defensivsysteme",
        "Robotic Mods, Locomotion": "Roboter-Mods, Fortbewegung",
        "Robotic Mods, Negative Qualities": "Roboter-Mods, Negative Eigenschaften",
        "Robotic Mods, Offensive Systems": "Roboter-Mods, Offensivsysteme",
        "Robot Frames": "Roboter-Rahmen",
        "Starship Mods, Core Systems": "Raumschiff-Mods, Kernsysteme",
        "Starship Mods, Defensive Systems": "Raumschiff-Mods, Defensivsysteme",
        "Starship Mods, Locomotion & Power": "Raumschiff-Mods, Fortbewegung & Energie",
        "Starship Mods, Negative Qualities": "Raumschiff-Mods, Negative Eigenschaften",
        "Starship Mods, Offensive Systems": "Raumschiff-Mods, Offensivsysteme",
        "Starship Mods, Personnel": "Raumschiff-Mods, Personal",
        "Starship Mods, Structural": "Raumschiff-Mods, Strukturell",
        "Superstructure Mods": "Aufbau-Mods",
        "Base Frames": "Basis-Rahmen",
        "Vehicle Frames, Locomotion": "Fahrzeug-Rahmen, Fortbewegung",
        "Vehicle Mods, Core Systems": "Fahrzeug-Mods, Kernsysteme",
        "Vehicle Mods, Defensive Systems": "Fahrzeug-Mods, Defensivsysteme",
        "Vehicle Mods, Locomotion & Power": "Fahrzeug-Mods, Fortbewegung & Energie",
        "Vehicle Mods, Negative Qualities": "Fahrzeug-Mods, Negative Eigenschaften",
        "Vehicle Mods, Offensive Systems": "Fahrzeug-Mods, Offensivsysteme",
        "Vehicle Mods, Personnel": "Fahrzeug-Mods, Personal",
        "Vehicle Mods, Structural": "Fahrzeug-Mods, Strukturell",
        "Walker Mods, Core Systems": "Mech-Mods, Kernsysteme",
        "Walker Mods, Defensive Systems": "Mech-Mods, Defensivsysteme",
        "Walker Mods, Locomotion": "Mech-Mods, Fortbewegung",
        "Walker Mods, Negative Qualities": "Mech-Mods, Negative Eigenschaften",
        "Walker Mods, Offensive Systems": "Mech-Mods, Offensivsysteme",
        "Warheads": "Sprengköpfe",
        "Drone (Technomancer)": "Drohne (Technomancer)",
        "Hard-Light Emitter": "Hartlicht-Emitter",
        "Relic": "Relikt",
        "Relic Weapons": "Reliktwaffen",
        "Relic Ability": "Relikt-Fähigkeit",
        "Ancestral Abilities": "Abstammungseigenarten",
        "Blasters": "Blaster",
        "Disintegrators": "Desintegratoren",
        "Flak Guns": "Flakgewehr",
        "Flame Weapons": "Flammenwerfer",
        "Flechette Guns": "Flechettewaffen",
        "Grenades": "Granaten",
        "Grenades Launchers": "Granatwerfer",
        "GyroJets": "Gyrojets",
        "Lasers": "Laser",
        "Melee Weapons": "Nahkampfwaffen",
        "Missile Launchers": "Flugkörperwerfer",
        "Plasma Guns": "Plasmawaffen",
        "Psychic Weapons": "Psiwaffen",
        "Pulp Sci-Fi Ray Guns": "Pulp Sci-Fi Strahlenwaffen",
        "Pulse Weapons": "Pulswaffen",
        "Rocket Launchers": "Raketenwerfer",
        "Slugthrowers": "Projektilwaffen",
        "Stun Guns": "Betäubungswaffen",
        "Vehicular Weapons, Autocannons": "Fahrzeugwaffen, Autokanonen",
        "Vehicular Weapons, Bombs": "Fahrzeugwaffen, Bomben",
        "Vehicular Weapons, Cannons": "Fahrzeugwaffen, Kanonen",
        "Vehicular Weapons, Flamethrowers": "Fahrzeugwaffen, Flammenwerfer",
        "Vehicular Weapons, Gravity Cannons": "Fahrzeugwaffen, Schwerkraftkanonen",
        "Vehicular Weapons, Grenade Launchers": "Fahrzeugwaffen, Granatwerfer",
        "Vehicular Weapons, Ion Cannons": "Fahrzeugwaffen, Ionenkanonen",
        "Vehicular Weapons, Lasers": "Fahrzeugwaffen, Laser",
        "Vehicular Weapons, Mass Drivers": "Fahrzeugwaffen, Massetreiber",
        "Vehicular Weapons, Mines": "Fahrzeugwaffen, Minen",
        "Vehicular Weapons, Missiles": "Fahrzeugwaffen, Flugkörper",
        "Vehicular Weapons, Particle Beams": "Fahrzeugwaffen, Partikelstrahlen",
        "Vehicular Weapons, Particle Cannons": "Fahrzeugwaffen, Partikelkanonen",
        "Vehicular Weapons, Rocket Launchers": "Fahrzeugwaffen, Raketenwerfer",
        "Vehicular Weapons, Slugthrowers (Machine Guns)": "Fahrzeugwaffen, Maschinengewehre",
        "Vehicular Weapons, Stun Weapons": "Fahrzeugwaffen, Betäubungswaffen",
        "Vehicular Weapons, Torpedoes": "Fahrzeugwaffen, Torpedos",
        "Vehicular Weapons, Tractor Beams": "Fahrzeugwaffen, Traktorstrahlen",
        "Walker Weapon": "Mech-Waffe",

        // Kern-SWADE-Kategorien: Schreibweise wie in
        // argas-swade-translation-german, damit beide Module auf einem
        // Charakterbogen gleich beschriften.
        "Adventure Toolkit": "Informationsbeschaffung",
        "Background": "Hintergrund",
        "Combat": "Kampf",
        "Edges": "Talente",
        "Healing": "Heilung",
        "Leadership": "Anführer",
        "Melee Weapons, Medieval": "Nahkampf (mittelalterlich)",
        "Melee Weapons, Modern": "Nahkampf (modern)",
        "Modern": "Modern",
        "Natural/Improvised Weapons": "Improvisiert / Natürlich",
        "Negative": "Abstammung (negativ)",
        "Pistols": "Pistolen",
        "Positive": "Abstammung (positiv)",
        "Power": "Macht",
        "Professional": "Experte",
        "Situational Rules": "Situative Regeln",
        "Social": "Sozial",
        "Surveillance": "Überwachung",
        "Weird": "Übersinnlich",
        "Adventuring Gear": "Ausrüstung, Abenteurer-",       // = "Gear, Adventuring"
        "Clothing": "Ausrüstung, Kleidung",                   // = "Gear, Clothing"
        "Firearms Accessories": "Ausrüstung, Feuerwaffenzubehör", // = "Gear, Firearms Accessories"
        "Weapons, Grenade Launchers": "Granatwerfer",         // = "Grenades Launchers"
        // Kurzformen der Setting-Talentkategorien, gebildet wie die
        // Kern-Kategorien darüber (Langform ohne „-talente“).
        "Chaplain": "Kaplan",
        "Chronomancer": "Chronomant",
        "Cyberware": "Cyberware",
        "Gravlock": "Gravitationshexer",
        "Hard-Light Controller": "Hartlichtformer",
        "Legendary": "Legendär",
        "Mystic": "Mystiker",
        "Psyker": "Psioniker",
        "Shepherd": "Hirte",
        "Shifter": "Wandler",
        "Star Knight": "Sternenritter",
        "Technomancer": "Technomancer",
        "Warper": "Former",
        // Spezial- und Abstammungsfähigkeiten (abilities, bestiary).
        "Special Abilities": "Spezialfähigkeiten",
        "Special Ability": "Spezialfähigkeit",
        "Special Ability Actions": "Spezialfähigkeits-Aktionen",
        "Special Abilities Actions": "Spezialfähigkeits-Aktionen",
        "Ancestral Abilities Actions": "Abstammungseigenarten-Aktionen",
        "Ancestral Abilities, Negative": "Abstammungseigenarten, negativ",
        "Psi Beast Template": "Psi-Biest-Schablone",
        // Abstammungen: deutsche Namen aus dem eigenen `ancestries`-Pack.
        "Centaux, Ancestry": "Centaux, Abstammung",
        "Draken, Ancestry": "Draken, Abstammung",
        "Elementals, Ancestry": "Elementare, Abstammung",
        "Florans, Ancestry": "Floraner, Abstammung",
        "Gelatinoids, Ancestry": "Amorphe, Abstammung",
        "Gen Miners, Ancestry": "Gen-Schufter, Abstammung",
        "Gen Troopers, Ancestry": "Gen-Soldaten, Abstammung",
        "Insectoids, Ancestry": "Insektoide, Abstammung",
        "Mimics, Ancestry": "Wechselbälger, Abstammung",
        "Oracles, Ancestry": "Orakel, Abstammung",
        "Quadroids, Ancestry": "Vierarmige, Abstammung",
        "Rascals, Ancestry": "Racker, Abstammung",
        "Riders, Ancestry": "Parasiten, Abstammung",
        "Robots, Ancestry": "Roboter, Abstammung",
        "Synthetic Being, Ancestry": "Synthetische Wesen, Abstammung",
        "Voidlings, Ancestry": "Leerlinge, Abstammung",
        "Yetis, Ancestry": "Yetis, Abstammung",
      };
      return map[category];
    },

    // GILT AUCH FÜR DIE FOLGENDEN DREI CONVERTER:
    // Auf system.notes, system.actions.additional und system.actions.trait
    // schreibt auch argas-swade-translation-german, dort unter anderen
    // Feldnamen. Babele hält die Zuordnungen deshalb für eigenständig und wendet
    // beide nacheinander an - wer zuletzt schreibt, gewinnt. Ein Converter darf
    // hier also NUR zurückgeben, was er wirklich übersetzt hat: bei Objekten ein
    // Teilobjekt (Babele mischt es per mergeObject ein), sonst `undefined`.
    // Gibt er den Originalwert zurück, überschreibt er die fertige Übersetzung
    // des anderen Moduls. Eine Eintrags-Übersetzung hat immer Vorrang.
    scifiItemNotes: (notes, translation, _quelle, kompendium) => {
      if (typeof translation === 'string' && translation) return translation;
      if (scifiGrwPack(kompendium)) return undefined; // GRW-Einträge haben das letzte Wort
      if (typeof notes !== 'string') return undefined;
      return argaItemNoteByEn[notes.replace(/\s+/g, ' ').trim()];
    },
    // Zusatz-Aktionen (system.actions.additional): name + override übersetzen,
    // alle mechanischen Felder unverändert lassen.
    scifiActionButtons: (additional, translation, _quelle, kompendium) => {
      if (translation && typeof translation === 'object') return translation;
      if (scifiGrwPack(kompendium)) return undefined; // GRW-Einträge haben das letzte Wort
      if (!additional || typeof additional !== 'object' || Array.isArray(additional)) return undefined;
      const patch = {};
      for (const [key, val] of Object.entries(additional)) {
        const uebersetzt = {};
        if (val?.name && argaActionNameByEn[val.name]) uebersetzt.name = argaActionNameByEn[val.name];
        if (val?.override && argaTraitByEn[val.override]) uebersetzt.override = argaTraitByEn[val.override];
        if (Object.keys(uebersetzt).length) patch[key] = uebersetzt;
      }
      return Object.keys(patch).length ? patch : undefined;
    },
    // Trait-Verweis einer Item-Aktion (system.actions.trait).
    scifiActionTrait: (trait, translation, _quelle, kompendium) => {
      if (typeof translation === 'string' && translation) return translation;
      if (scifiGrwPack(kompendium)) return undefined; // GRW-Einträge haben das letzte Wort
      if (typeof trait !== 'string') return undefined;
      return argaTraitByEn[trait];
    },


    // Die Eintrags-Übersetzung des powers-Packs hat Vorrang; das Nachschlagen
    // greift nur bei in Akteure eingebetteten Mächten. Unbekanntes liefert
    // `undefined`, weil die Zuordnung Item.power modulübergreifend gilt und ein
    // zurückgegebener Originaltext fremde Ausprägungen überschriebe.
    scifiPowerTrapping: (trapping, translation) => {
      if (typeof translation === 'string' && translation) return translation;
      if (typeof trapping !== 'string') return undefined;
      return argaPowerTrappingByEn[trapping];
    },
    // Babeles eingebaute Actor-Zuordnung führt zwar ein Feld "tokenName" auf
    // prototypeToken.name, hängt daran aber den Converter "name": der wirft
    // Original UND Übersetzung weg und liefert den übersetzten Akteursnamen -
    // ein hinterlegter Token-Name käme nie an. Dieser Converter nimmt die
    // Übersetzung, wenn es eine gibt, und fällt sonst auf das Verhalten des
    // eingebauten Felds zurück. Der Rückfall muss bleiben, weil die Actor-Zuordnung
    // modulübergreifend gilt. Eigennamen aus dem Abenteuer gehen der Übersetzung
    // der Vorlage vor (siehe argaAbenteuerEigennamen).
    scifiTokenName: (tokenName, translation, source, _tc, allTranslations) => {
      const eigenname = argaAbenteuerEigennamen[source?._id]?.tokenName;
      if (eigenname) return eigenname;
      if (typeof translation === 'string' && translation) return translation;
      const akteursname = allTranslations?.name;
      if (typeof akteursname === 'string' && akteursname) return akteursname;
      return undefined;
    },
    scifiActorName: argaActorName,
    // Statblock-Felder der Mächte (Rang / Reichweite / Dauer). Eintrags-
    // Übersetzung zuerst, dann Wortersatz statt starrer Tabelle - eingebettete
    // Mächte schreiben die Reichweite anders als das powers-Pack ("Sm" statt
    // "Smarts"), und für sie ist dieser Converter der einzige Weg. Wurde nichts
    // ersetzt, `undefined` zurückgeben: system.range belegt auch das GRW-Modul,
    // ein zurückgegebener Originalwert überschriebe dessen Übersetzung. Die
    // deutschen Begriffe sind wortgleich mit dem GRW-Modul.
    scifiPowerRank: (rank, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      return {
        "Novice": "Anfänger",
        "Seasoned": "Fortgeschritten",
        "Veteran": "Veteran",
        "Heroic": "Heroisch",
        "Legendary": "Legendär",
      }[rank];
    },
    scifiPowerRange: (range, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      if (typeof range !== 'string' || !range) return undefined;
      const ersetzt = range
        // Würfelbezug „@Sma“ (im powers-Pack bei Telekinese) wie „Sm“ anzeigen
        .replace(/@[Ss]ma\b/g, "Verstand")
        .replace(/\bSmarts\b/g, "Verstand")
        .replace(/\bSm\b/g, "Verstand")
        .replace(/\bSight\b/g, "Sicht")
        .replace(/\bSelf\b/g, "Selbst")
        .replace(/\bTouch\b/g, "Berührung")
        .replace(/\bCone Template\b/g, "Kegelschablone")
        .replace(/^Cone$/, "Kegel")
        .replace(/\bSound\b/g, "Geräusch")
        .replace(/\bSilence\b/g, "Stille")
        // "Verstand x2" / "Verstand x 2" / "Verstand ×2" → einheitlich "Verstand ×2"
        .replace(/\bVerstand\s*[x×]\s*(\d)/g, "Verstand ×$1");
      // Nichts ersetzt → nichts zurückgeben, sonst überschriebe der
      // unveränderte Originaltext eine fremde Übersetzung.
      return ersetzt === range ? undefined : ersetzt;
    },
    // Reichweite von Waffen: nur das alleinstehende "Cone" der Flammenwaffen.
    scifiWeaponRange: (range, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      return range === 'Cone' ? 'Kegel' : undefined;
    },
    // Munition der Psi-Waffen: bei Nachladeart "Machtpunkte" nennt das Feld
    // den Machtpunkte-Topf des Trägers.
    scifiWeaponAmmo: (ammo, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      return ammo === 'Psionics' ? 'Psionik' : undefined;
    },
    // Mindeststärke von Servorüstungen ("d12+2 unpowered"); reines Anzeigefeld.
    scifiMinStr: (minStr, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      if (typeof minStr !== 'string' || !/\bunpowered\b/.test(minStr)) return undefined;
      return minStr.replace(/\bunpowered\b/g, 'ohne Energie');
    },
    scifiPowerDuration: (duration, uebersetzung) => {
      if (typeof uebersetzung === 'string' && uebersetzung) return uebersetzung;
      if (typeof duration !== 'string' || !duration) return undefined;
      const ganzeTexte = {
        "Permanent ( lock ); Instant ( unlock )": "Permanent (Verriegeln); Sofort (Entriegeln)",
        "Permanent (<em>lock</em>); Instant (<em>unlock</em>)": "Permanent (Verriegeln); Sofort (Entriegeln)",
        "Until the end of the victim's next turn": "Bis zum Ende des nächsten Zugs des Opfers",
        "A brief conversation of about five minutes": "Ein kurzes Gespräch von etwa fünf Minuten",
      };
      if (ganzeTexte[duration]) return ganzeTexte[duration];
      const ersetzt = duration
        .replace(/\bInstant\b/g, "Sofort")
        .replace(/\bSpecial\b/g, "Speziell")
        .replace(/\bOne Hour\b/g, "Eine Stunde")
        .replace(/\bOne hour\b/g, "Eine Stunde")
        .replace(/\bone hour\b/g, "eine Stunde")
        .replace(/\bOne minute\b/g, "Eine Minute")
        .replace(/\bone minute\b/g, "eine Minute")
        .replace(/\b[Mm]inutes\b/g, "Minuten")
        // Klammerzusätze der Doppel-Mächte, Wortwahl wie im GRW-Modul.
        .replace(/\bdetect\b/g, "Entdecken")
        .replace(/\bconceal\b/g, "Verbergen")
        .replace(/\bboost\b/g, "Erhöhen")
        .replace(/\blower\b/g, "Senken")
        .replace(/\bslot\b/g, "Trägheit")
        .replace(/\bspeed\b/g, "Beschleunigung")
        .replace(/\bSound\b/g, "Geräusch")
        .replace(/\bSilence\b/g, "Stille");
      return ersetzt === duration ? undefined : ersetzt;
    },

    // Auswahl-Pakete (system.choiceSets): Titel, Auswahlnamen, Namen
    // verschachtelter Grants, Item-Umbenennungen und Effekte. @power{...}-
    // Schlüssel in Effekt-Changes werden auf die deutschen Machtnamen
    // umgeschrieben, damit sie die verliehenen Mächte weiter finden.
    // Mechanische Felder bleiben unverändert.
    scifiChoiceSets: (sets, _uebersetzung, _quelle, kompendium) => {
      // Nichts Verwertbares: `undefined` (nicht den Originalwert) zurückgeben,
      // sonst überschriebe diese Zuordnung fremde Übersetzungen.
      if (!Array.isArray(sets)) return undefined;
      // Nur eigene Packs anfassen: `system.choiceSets` ist ein ARRAY, und Arrays
      // kann Babele nicht teilweise mischen - jede Änderung ersetzt das ganze
      // Feld und damit die Übersetzung des fremden Moduls. Bei
      // unbekannter Herkunft wird übersetzt.
      if (!scifiEigenesPack(kompendium)) return undefined;
      const titleMap = {
        "Choose your Mystic Powers": "Wähle deine Mystischen Kräfte",
        "Pick your Favored Terrain": "Wähle dein Bevorzugtes Gelände",
        "Pick your Celestial Symphony.": "Wähle deine Himmlische Symphonie.",
        "+2 Grapple or Two Tentacle Actions": "+2 auf Ringenproben oder zwei Tentakel-Aktionen",
        "Bite(Str+d4), Bite(Str+d6), Bite(Str+d4 AP2), or Bite(Str+d6 AP2).":
          "Biss (Stä+W4), Biss (Stä+W6), Biss (Stä+W4 PB 2) oder Biss (Stä+W6 PB 2).",
        "Choose Poison Type.": "Wähle die Giftart.",
        "Choose your Psi Beast.": "Wähle dein Psi-Biest.",
        "Eagle Eyes, Hearing, or Smell.": "Adleraugen, Gehör oder Geruch.",
        "Gelatinous or Extra Gelatinous.": "Amorph (2 Punkte) oder Amorph (3 Punkte).",
        "Mental, Physical, or Both.": "Geistig, körperlich oder beides.",
        "One Hour, One Minute, or One Round.": "Jede Stunde, jede Minute oder jede Runde.",
        "One Terrain Type or Any Natural Surrounding.": "Ein Geländetyp oder jeder Geländetyp.",
        "Sickly (-1pt) or Sickly (-2pts)": "Krankheitsanfällig (-1 Punkt) oder Krankheitsanfällig (-2 Punkte)",
        "Translucent or Entirely Invisible.": "Durchsichtig oder fast völlig unsichtbar.",
        "Aquatic or Semi-Aquatic - Choose one.": "Wähle die Art des Aquarianers:",
        "Choose Size.": "Größe wählen",
        "Claws - Choose one.": "Klauen - Wert wählen",
        "Pick Toughness Value.": "Robustheit – Wert wählen",
        "Poisonous Touch - Choose one.": "Giftige Berührung - Wähle eins",
        "Reduced Pace": "Verringerte Bewegungsweite (Boden)",
      };
      const choiceMap = {
        "Star Warrior": "Sternenkrieger",
        "Telepath": "Telepath",
        "Aquatic": "Aquatisch",
        "Arctic": "Arktis",
        "Desert": "Wüste",
        "Forest": "Wald",
        "Hill/Mountain": "Hügel/Berge",
        "Jungle": "Dschungel",
        "Plains": "Ebenen",
        "Space": "Weltraum",
        "Swamp": "Sumpf",
        "Underground": "Untergrund",
        "Urban": "Stadt",
        "Moon": "Mond",
        "Sun": "Sonne",
        "Stars": "Sterne",
        "Planets": "Planeten",
        "+2 Grapple": "+2 auf Ringenproben",
        "Two Tentacle Actions": "Zwei Tentakel-Aktionen",
        "Bite (Str+d4) (1pt)": "Biss (Stä+W4) (1 Punkt)",
        "Bite (Str+d6) (2pts)": "Biss (Stä+W6) (2 Punkte)",
        "Bite (Str+d4 AP2) (2pts)": "Biss (Stä+W4 PB 2) (2 Punkte)",
        "Bite (Str+d6 AP2) (4pts)": "Biss (Stä+W6 PB 2) (4 Punkte)",
        "One Terrain Type (1pt)": "Ein Geländetyp (1 Punkt)",
        "Any Natural Surrounding (2pts)": "Jeder Geländetyp (2 Punkte)",
        "Gelatinous (2pts)": "Amorph (2 Punkte)",
        "Gelatinous (3pts)": "Amorph (3 Punkte)",
        "Eagle Eyes": "Adleraugen",
        "Hearing": "Gehör",
        "Smell": "Geruch",
        "Translucent": "Durchsichtig",
        "Entirely Invisible": "Fast völlig unsichtbar",
        "-1pt": "-1 Punkt",
        "-2pts": "-2 Punkte",
        "One Hour (-1pt)": "Jede Stunde (-1 Punkt)",
        "One Minute (-2pts)": "Jede Minute (-2 Punkte)",
        "One Round (-4pts)": "Jede Runde (-4 Punkte)",
        "Mental (4pts)": "Geistig (4 Punkte)",
        "Physical (4pts)": "Körperlich (4 Punkte)",
        "Mental & Physical (5pts)": "Geistig & körperlich (5 Punkte)",
        "Mild or Disabling": "Leichtes Gift",
        "Knockout": "K.O. - Gift",
        "Paralyzing": "Lähmendes Gift",
        "Lethal": "Tödliches Gift",
        "Carnivore (Ambusher)": "Fleischfresser (Lauerer)",
        "Carnivore (Lure)": "Fleischfresser (Köder)",
        "Carnivore (Speed Hunter)": "Fleischfresser (Geschwindigkeitsjäger)",
        "Carnivore (Stealth Hunter)": "Fleischfresser (Heimlichkeitsjäger)",
        "Carnivore (Stunner)": "Fleischfresser (Betäuber)",
        "Herbivore (Armored)": "Pflanzenfresser (Panzerung)",
        "Herbivore (Scary)": "Pflanzenfresser (Furchteinflößend)",
        "Herbivore (Survivor)": "Pflanzenfresser (Überlebenskünstler)",
        "Semi-Aquatic": "Amphibisches Wesen",
        "Toughness +1": "Robustheit +1",
        "Toughness +2": "Robustheit +2",
        "Toughness +3": "Robustheit +3",
        "Reduced Pace -1": "Verringerte Bewegungsweite -1",
        "Reduced Pace -2": "Verringerte Bewegungsweite -2",
        "Mild": "Leichtes Gift",
        // Im Deutschen wortgleich; der Vollständigkeit halber mitgeführt.
        "Telepath": "Telepath",
        "Veteran": "Veteran",
        // Hier die SciFi-Schreibweise „Stä+W6", nicht die GRW-Form
        // „Stärke+W6": Knopf und entstehender Item-Name müssen zusammenpassen.
        "Claws Str+d4": "Klauen Stä+W4",
        "Claws Str+d6": "Klauen Stä+W6",
        "Claws Str+d6 AP 2": "Klauen Stä+W6 PB 2",
      };
      const grantMap = {
        "Boost/Lower Trait": "Eigenschaft erhöhen/senken",
        "Deflection": "Abwehren",
        "Protection": "Schutz",
        "Smite": "Waffe verbessern",
        "Telekinesis": "Telekinese",
        "Confusion": "Verwirrung",
        "Empathy": "Empathie",
        "Mind Reading": "Gedankenlesen",
        "Relief": "Linderung",
        "Stun": "Betäuben",
        "Bolt": "Geschoss",
        "Burst": "Strahl",
        "Blast": "Flächenschlag",
        "Natural Bite": "Biss",
        "Tentacles": "Tentakel",
        "Teleport": "Teleportation",
        "Puppet": "Marionette",
        "Sloth/Speed": "Trägheit/Beschleunigung",
        "Invisibility": "Unsichtbarkeit",
        "Armor": "Panzerung",
        "Fear": "Furcht",
      };
      const mutationMap = {
        "Boost Trait* (Fighting, Strength, and Vigor only)": "Eigenschaft erhöhen* (nur Kämpfen, Stärke und Konstitution)",
        "Deflection*": "Abwehren*",
        "Protection*": "Schutz*",
        "Smite*": "Waffe verbessern*",
        "Telekinesis": "Telekinese",
        "Confusion*": "Verwirrung*",
        "Empathy*": "Empathie*",
        "Mind Reading*": "Gedankenlesen*",
        "Relief*": "Linderung*",
        "Stun*": "Betäuben*",
        "Speed": "Beschleunigung",
        "Tentacles (1)": "Tentakel (1)",
        "Tentacles (2)": "Tentakel (2)",
        // `mutation.name` ist der Name, den SWADE dem Item NACH der Auswahl
        // gibt. Bleibt er englisch, heißt die gezogene Fähigkeit anschließend
        // englisch, obwohl Dialog und Beschreibung deutsch sind. Gebildet wie
        // im Original: Item-Name + gewählte Option in Klammern, Optionsnamen
        // wortgleich mit der choiceMap oben.
        "Additional Action (Mental)": "Zusätzliche Aktion (Geistig)",
        "Additional Action (Physical)": "Zusätzliche Aktion (Körperlich)",
        "Additional Action (Mental & Physical)": "Zusätzliche Aktion (Geistig & körperlich)",
        "Atmospheric Dependency (One Hour)": "Atmosphärische Abhängigkeit (Jede Stunde)",
        "Atmospheric Dependency (One Minute)": "Atmosphärische Abhängigkeit (Jede Minute)",
        "Atmospheric Dependency (One Round)": "Atmosphärische Abhängigkeit (Jede Runde)",
        "Bite (Str+d4)": "Biss (Stä+W4)",
        "Bite (Str+d6)": "Biss (Stä+W6)",
        "Bite (Str+d4 AP2)": "Biss (Stä+W4 PB 2)",
        "Bite (Str+d6 AP2)": "Biss (Stä+W6 PB 2)",
        "Camouflage (One Terrain Type)": "Tarnung (Ein Geländetyp)",
        "Camouflage (Any Natural Surrounding)": "Tarnung (Jeder Geländetyp)",
        "Gelatinous (2pts)": "Amorph (2 Punkte)",
        "Gelatinous (3pts)": "Amorph (3 Punkte)",
        "Psi Beast Carnivore (Ambusher)": "Psi-Biest Fleischfresser (Lauerer)",
        "Psi Beast Carnivore (Lure)": "Psi-Biest Fleischfresser (Köder)",
        "Psi Beast Carnivore (Speed Hunter)": "Psi-Biest Fleischfresser (Geschwindigkeitsjäger)",
        "Psi Beast Carnivore (Stealth Hunter)": "Psi-Biest Fleischfresser (Heimlichkeitsjäger)",
        "Psi Beast Carnivore (Stunner)": "Psi-Biest Fleischfresser (Betäuber)",
        "Psi Beast Herbivore (Armored)": "Psi-Biest Pflanzenfresser (Panzerung)",
        "Psi Beast Herbivore (Scary)": "Psi-Biest Pflanzenfresser (Furchteinflößend)",
        "Psi Beast Herbivore (Survivor)": "Psi-Biest Pflanzenfresser (Überlebenskünstler)",

        // Eingebettete GRW-Eigenarten, wortgleich mit dem GRW-Modul.
        "Aquatic (Aquatic)": "Wasserwesen (Wasserwesen)",
        "Claws (Claws Str+d6)": "Klauen (Klauen Stä+W6)",
        "Poisonous Touch (Mild)": "Giftige Berührung (Leicht)",
        "Poisonous Touch (Knockout)": "Giftige Berührung (K.O.)",
        "Poisonous Touch (Lethal)": "Giftige Berührung (Tödlich)",
        "Poisonous Touch (Paralyzing)": "Giftige Berührung (Lähmend)",
        "Reduced Pace (-1)": "Verringerte Bewegungsweite (-1)",
        "Reduced Pace (-2)": "Verringerte Bewegungsweite (-2)",
        "Size 1": "Größe 1",
        "Size 2": "Größe 2",
        "Size 3": "Größe 3",
        "Toughness +1": "Robustheit +1",
        "Toughness +2": "Robustheit +2",
        "Toughness +3": "Robustheit +3",

        // Bau-Teile der Kyborgs, Raumschiffe, Fahrzeuge und Mechs; die Kürzel
        // (c)/(s)/(v)/(w) bleiben wie im Original stehen.
        "Armor (c) (Armor 2)": "Panzerung (c) (Panzerung 2)",
        "Armor (s) (x3)": "Panzerung (s) (x3)",
        "Armor (s) (x6)": "Panzerung (s) (x6)",
        "Armor (v) (x1)": "Panzerung (v) (x1)",
        "Armor (v) (x2)": "Panzerung (v) (x2)",
        "Armor (v) (x3)": "Panzerung (v) (x3)",
        "Armor (v) (x4)": "Panzerung (v) (x4)",
        "Armor (v) (x5)": "Panzerung (v) (x5)",
        "Armor (v) (x11)": "Panzerung (v) (x11)",
        "Armor (v) (x24)": "Panzerung (v) (x24)",
        "Armor (w) (x2)": "Panzerung (w) (x2)",
        "Armor (w) (x3)": "Panzerung (w) (x3)",
        "Armor (w) (x5)": "Panzerung (w) (x5)",
        "Armor (w) (x12)": "Panzerung (w) (x12)",
        "Artificial Intelligence (AI) (s) (d10 Skill & Wild Die)":
          "Künstliche Intelligenz (KI) (s) (W10 Fertigkeit & Wildcard-Würfel)",
        "Attribute Increase (c) (Strength)": "Attributerhöhung (c) (Stärke)",
        "Boosters (x2)": "Nachbrenner (x2)",
        "Boosters (s) (x2)": "Nachbrenner (s) (x2)",
        "Boosters (v) (x2)": "Nachbrenner (v) (x2)",
        "Fragile (s) (x1)": "Anfällig (s) (x1)",
        "Fragile (s) (x2)": "Anfällig (s) (x2)",
        "Fragile (v) (x1)": "Anfällig (v) (x1)",
        "Leg Enhancement (c) (x1)": "Beinverbesserung (c) (x1)",
        "Reduced Handling (s) (-1)": "Verringerte Manövrierfähigkeit (s) (-1)",
        "Reduced Handling (s) (-3)": "Verringerte Manövrierfähigkeit (s) (-3)",
        "Reduced Handling (v) (-1)": "Verringerte Manövrierfähigkeit (v) (-1)",
        "Reduced Handling (v) (-2)": "Verringerte Manövrierfähigkeit (v) (-2)",
        "Reduced Handling (v) (-4)": "Verringerte Manövrierfähigkeit (v) (-4)",
        "Reduced Speed (s) (-3)": "Verringerte Geschwindigkeit (s) (-3)",
        "Skill Bonus +2 (c) (Shooting)": "Fertigkeitsbonus +2 (c) (Schießen)",
        "Toughness (s) (x1)": "Robustheit (s) (x1)",
        "Toughness (s) (x2)": "Robustheit (s) (x2)",
        "Toughness (s) (x5)": "Robustheit (s) (x5)",
        "Toughness (v) (x2)": "Robustheit (v) (x2)",
        "Toughness (v) (x3)": "Robustheit (v) (x3)",
        "Toughness (v) (x4)": "Robustheit (v) (x4)",
        "Toughness (v) (x5)": "Robustheit (v) (x5)",
        "Toughness (w) (x1)": "Robustheit (w) (x1)",
      };
      const effectMap = {
        "Celestial Symphony (Stars)": "Himmlische Symphonie (Sterne)",
        "Celestial Symphony (Planet)": "Himmlische Symphonie (Planeten)",
        "Heightened Senses (Hearing)": "Schärfere Sinne (Gehör)",
        "Heightened Senses (Smell)": "Schärfere Sinne (Geruch)",
      };
      // Nur zurückgeben, wenn wirklich etwas übersetzt wurde. Da Arrays sich
      // nicht teilweise mischen lassen: vollständige Fassung bei einer
      // Änderung, sonst `undefined`.
      let geaendert = false;
      const setze = (obj, feld, wert) => {
        if (wert == null || obj?.[feld] === wert) return;
        obj[feld] = wert;
        geaendert = true;
      };
      const result = JSON.parse(JSON.stringify(sets));
      for (const set of result) {
        setze(set, 'title', titleMap[set?.title] ?? argaGearChoiceTitleByEn[set?.title]);
        for (const c of (set?.choices ?? [])) {
          setze(c, 'name', choiceMap[c?.name] ?? argaGearChoiceByEn[c?.name]);
          if (c?.mutation?.name) {
            setze(c.mutation, 'name', argaGearMutationByEn[c.mutation.name] ?? mutationMap[c.mutation.name]);
          }
          for (const g of (c?.mutation?.system?.grants ?? [])) {
            setze(g, 'name', grantMap[g?.name] ?? argaGearGrantByEn[g?.name] ?? argaTraitByEn[g?.name]);
            if (g?.mutation?.name) {
              setze(g.mutation, 'name', mutationMap[g.mutation.name] ?? argaGearMutationByEn[g.mutation.name] ?? argaGrantMutationNameByEn[g.mutation.name]);
            }
            // Der Wert MUSS mit argaArkanByEn übereinstimmen, sonst zerfallen
            // die Mächte in zwei Pool-Gruppen.
            setze(g?.mutation?.system ?? {}, 'arcane', argaArkanByEn[g?.mutation?.system?.arcane]);
          }
          for (const ef of (c?.mutation?.effects ?? [])) {
            setze(ef, 'name', effectMap[ef?.name] ?? argaGearEffectByEn[ef?.name]);
            for (const ch of (ef?.changes ?? [])) {
              if (typeof ch?.key === 'string') {
                setze(ch, 'key', ch.key.replace(/@power\{([^}]+)\}/g, (m, n) => '@power{' + (grantMap[n] ?? n) + '}'));
              }
            }
          }
        }
      }
      return geaendert ? result : undefined;
    },
  });

  babele.registerMapping({
    ActiveEffect: {
      changes: 'changes',
    },
  });


  // SWADE speichert die Beschreibung als String unter system.description, nicht
  // unter .value wie in Babeles Standard. Die Feld-Schlüssel tragen ein
  // "scifi"-Präfix, damit sie nicht mit denen anderer Module kollidieren.
  babele.registerMapping({
    'Item.skill':     { description: 'system.description' },
    'Item.ability': {
      description: 'system.description',
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
      scifiChoices: { path: 'system.choiceSets', converter: 'scifiChoiceSets' },
    },
    'Item.hindrance': { description: 'system.description' },
    // Ohne eigene Zuordnung gilt Babeles Standard, der die Beschreibung nach
    // `system.description.value` schreibt - SWADE führt sie bei Abstammungen
    // aber als String unter `system.description`. Sichtbar wird das nur bei
    // EINGEBETTETEN Abstammungen; in den Packs setzt die Pack-Zuordnung den
    // richtigen Pfad.
    'Item.ancestry': { description: 'system.description' },
    'Item.gear': {
      description: 'system.description',
      scifiNotes: { path: 'system.notes', converter: 'scifiItemNotes' },
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
      // Als Typ-Zuordnung greift das in allen Packs - eine Pack-Zuordnung
      // erreichte die Bau-Teile in vehicles, bestiary und den Abenteuern nicht.
      scifiChoices: { path: 'system.choiceSets', converter: 'scifiChoiceSets' },
    },
    'Item.consumable': {
      description: 'system.description',
      scifiNotes: { path: 'system.notes', converter: 'scifiItemNotes' },
    },
    'Item.armor': {
      description: 'system.description',
      scifiNotes: { path: 'system.notes', converter: 'scifiItemNotes' },
      scifiMinStr: { path: 'system.minStr', converter: 'scifiMinStr' },
    },
    // Schild-Items führen ihre Beschreibung ebenfalls als String unter
    // system.description.
    'Item.shield': {
      description: 'system.description',
      scifiNotes: { path: 'system.notes', converter: 'scifiItemNotes' },
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
    },
    'Item.weapon': {
      description: 'system.description',
      scifiNotes: { path: 'system.notes', converter: 'scifiItemNotes' },
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
      scifiWeaponRange: { path: 'system.range', converter: 'scifiWeaponRange' },
      scifiWeaponAmmo: { path: 'system.ammo', converter: 'scifiWeaponAmmo' },
    },
    'Item.action': {
      description: 'system.description',
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
    },
    'Item.edge': {
      description: 'system.description',
      scifiNotes: { path: 'system.notes', converter: 'scifiItemNotes' },
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
    },
    'Item.power': {
      description: 'system.description',
      scifiActions: { path: 'system.actions.additional', converter: 'scifiActionButtons' },
      scifiTrait: { path: 'system.actions.trait', converter: 'scifiActionTrait' },
      // system.arcane ist als Gruppenüberschrift des Mächte-Reiters sichtbar.
      // scifiPowerPoints legt den Machtpunkte-Pool unter demselben deutschen
      // Namen an - beide nutzen dieselbe Karte argaArkanByEn.
      scifiArcane: { path: 'system.arcane', converter: 'scifiArcane' },
      // Der Feldschlüssel bleibt "trapping", damit die Eintrags-Übersetzungen
      // des powers-Packs weiter greifen; der Converter füllt nur die
      // eingebetteten Mächte.
      trapping: { path: 'system.trapping', converter: 'scifiPowerTrapping' },
      // Eigene Feldnamen: Unter einem Namen, den auch ein anderes Modul für
      // Item.power vergibt, bliebe nur die zuletzt registrierte Zuordnung übrig.
      scifiPowerRank: { path: 'system.rank', converter: 'scifiPowerRank' },
      scifiPowerRange: { path: 'system.range', converter: 'scifiPowerRange' },
      scifiPowerDuration: { path: 'system.duration', converter: 'scifiPowerDuration' },
    },
  });

  // Quellenangabe und verliehene Items für ALLE Typen - als Basis-Zuordnung,
  // damit sie auch dort greift, wo die Pack-Datei keine eigene hat.
  babele.registerMapping({
    Item: {
      scifiSource: { path: 'system.source', converter: 'scifiSource' },
      scifiGrants: { path: 'system.grants', converter: 'scifiGrantsTranslation' },
      // Ladungs-Namen aller Item-Typen; der Converter fasst nur eigene Packs
      // an, im GRW-Pack übersetzt dessen chargeNames-Converter.
      scifiCharges: { path: 'system.charges.charges', converter: 'scifiCharges' },
    },
    Actor: {
      scifiSource: { path: 'system.source', converter: 'scifiSource' },
      // Überschreibt den gleichnamigen Standard-Eintrag, dessen Converter den
      // hinterlegten Token-Namen ignoriert. Der Feldschlüssel muss "tokenName"
      // bleiben - so heißt das Feld in den Übersetzungsdateien.
      tokenName: { path: 'prototypeToken.name', converter: 'scifiTokenName' },
      scifiRank: { path: 'system.advances.rank', converter: 'scifiRank' },
      scifiPowerPoints: { path: 'system.powerPoints', converter: 'scifiPowerPoints' },
      scifiAddStats: { path: 'system.additionalStats', converter: 'scifiAdditionalStats' },
    },
  });

  babele.register({
    module: MODULE_ID,
    lang: 'de',
    dir: 'compendiums',
  });
});

// Die 16 Banner sind waagerechte Streifen EINES Bildes und ergeben das Motiv
// nur in der Reihenfolge 01…16. Foundry hängt jedes Banner aber fest an sein
// Pack, sodass das Bild bei jeder anderen Sortierung zerfällt. Deshalb werden
// die Streifen beim Zeichnen nach der ANGEZEIGTEN Position neu vergeben.
// 17 Packs, 16 Streifen: die letzten beiden Zeilen teilen sich Streifen 16.
// Rein kosmetisch - geändert wird nur das src-Attribut im Sidebar-DOM.
const ARGA_BANNER_DIR = `modules/${ORIGINAL_ID}/assets/slices`;
const ARGA_BANNER_COUNT = 16;

function argaBannerSrc(pos) {
  const n = Math.min(pos, ARGA_BANNER_COUNT);
  return `${ARGA_BANNER_DIR}/scifi-companion-banner-${String(n).padStart(2, '0')}.webp`;
}

function argaResortScifiBanners(root) {
  let pos = 0;
  for (const row of root.querySelectorAll(`li[data-pack^="${ORIGINAL_ID}."]`)) {
    const img = row.querySelector('img.compendium-banner');
    if (!img) continue;
    pos += 1;
    const src = argaBannerSrc(pos);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  }
}

// Alphabetische Sortierung nach den DEUTSCHEN Namen. Foundry sortiert nach
// `pack.metadata.label`; Babele setzt das Label zwar deutsch, baut den
// Sortierbaum der Sidebar aber nicht neu auf - der steht zu diesem Zeitpunkt
// längst mit den englischen Labels. Angezeigt werden deutsche Namen, sortiert
// wird nach englischen, die Liste wirkt willkürlich. Deshalb wird beim Zeichnen
// im DOM nachsortiert. Rein kosmetisch: es werden <li>-Elemente umgeordnet.
//
// Die deutsche Reihenfolge gilt nur, wenn die Ebene der Zeile auf
// „alphabetisch" steht; bei manueller Sortierung bleibt die gezogene
// Reihenfolge stehen.
function argaSortsAlphabetically(row) {
  const folderId = row.closest('li.folder[data-folder-id]')?.dataset?.folderId;
  if (folderId) {
    const folder = game.folders?.get(folderId);
    if (folder) return folder.sorting === 'a';
  }
  try { return game.packs?.sortingMode === 'a'; } catch (e) { return false; }
}

// Der Kompendium-Ordner des Originals steht ab Werk auf „manuell". Er wird
// einmalig auf „alphabetisch" gestellt; der Merker ist eine Welteinstellung,
// damit eine spätere Umstellung durch den Nutzer bestehen bleibt. Ordner darf
// nur der SL ändern.
async function argaVoreinstellungOrdnerSortierung() {
  try {
    if (!game.user?.isGM) return;
    if (game.settings.get(MODULE_ID, 'ordnerSortierungVoreingestellt') === true) return;
    const folder = game.packs?.get(ARGA_BOOK_PACK)?.folder;
    if (folder && folder.sorting !== 'a') await folder.update({ sorting: 'a' });
    await game.settings.set(MODULE_ID, 'ordnerSortierungVoreingestellt', true);
    ui.compendium?.render();
  } catch (e) {
    console.warn(`${MODULE_ID} | Ordner-Sortierung konnte nicht voreingestellt werden`, e);
  }
}

Hooks.once('ready', () => {
  if (!argaActive()) return;
  argaVoreinstellungOrdnerSortierung();
});

function argaSortScifiDirectory(root) {
  const collator = new Intl.Collator(game.i18n.lang);
  const titleOf = (li) => (li.querySelector('.compendium-name, .entry-name')?.textContent ?? '').trim();

  // Zeilen nach ihrem Elternelement gruppieren (Ordner bzw. Wurzelebene).
  const byParent = new Map();
  for (const row of root.querySelectorAll(`li[data-pack^="${ORIGINAL_ID}."]`)) {
    if (!row.parentElement) continue;
    if (!byParent.has(row.parentElement)) byParent.set(row.parentElement, []);
    byParent.get(row.parentElement).push(row);
  }

  for (const [parent, items] of byParent) {
    if (items.length < 2) continue;
    if (!argaSortsAlphabetically(items[0])) continue;
    if (items.some((li) => !titleOf(li))) continue;
    const sorted = items.slice().sort((a, b) => collator.compare(titleOf(a), titleOf(b)));
    if (items.every((li, i) => li === sorted[i])) continue;
    // An genau der Stelle wieder einsetzen, an der die Gruppe stand – Packs
    // anderer Module in derselben Liste bleiben dadurch, wo sie sind.
    const anchor = items[0].previousSibling;
    for (const li of items) li.remove();
    const ref = anchor ? anchor.nextSibling : parent.firstChild;
    for (const li of sorted) parent.insertBefore(li, ref);
  }
}

// „Savage Tales of Science Fiction" immer ans Ende - alphabetisch stünde das
// Pack unter „S" mitten in der Liste. Nach dem Sortieren ans Ende der Gruppe
// verschieben; die Banner werden danach neu vergeben.
const ARGA_ADVENTURES_PACK = `${ORIGINAL_ID}.adventures`;

function argaMoveSavageTalesLast(root) {
  for (const adv of root.querySelectorAll(`li[data-pack="${ARGA_ADVENTURES_PACK}"]`)) {
    const parent = adv.parentElement;
    if (!parent || !argaSortsAlphabetically(adv)) continue;
    // Nur innerhalb der eigenen Gruppe, Packs anderer Module bleiben stehen.
    const sibs = Array.from(parent.children).filter(
      (li) => li.matches?.(`li[data-pack^="${ORIGINAL_ID}."]`)
    );
    const last = sibs[sibs.length - 1];
    if (last && last !== adv) parent.insertBefore(adv, last.nextSibling);
  }
}

// „Regeln" immer an den Anfang - alphabetisch stünde das Pack unter „R" mitten
// in der Liste. Gegenstück zu argaMoveSavageTalesLast.
const ARGA_BOOK_PACK = `${ORIGINAL_ID}.book`;

function argaMoveRulesFirst(root) {
  for (const book of root.querySelectorAll(`li[data-pack="${ARGA_BOOK_PACK}"]`)) {
    const parent = book.parentElement;
    if (!parent || !argaSortsAlphabetically(book)) continue;
    // Nur innerhalb der eigenen Gruppe, Packs anderer Module bleiben stehen.
    const sibs = Array.from(parent.children).filter(
      (li) => li.matches?.(`li[data-pack^="${ORIGINAL_ID}."]`)
    );
    const first = sibs[0];
    if (first && first !== book) parent.insertBefore(book, first);
  }
}

Hooks.on('renderCompendiumDirectory', (app, html) => {
  if (!argaActive()) return;
  const root = html instanceof HTMLElement ? html
             : html?.[0] instanceof HTMLElement ? html[0]
             : app?.element instanceof HTMLElement ? app.element
             : null;
  if (!root) return;
  argaSortScifiDirectory(root);       // erst die Reihenfolge …
  argaMoveSavageTalesLast(root);      // … „Savage Tales" ans Ende …
  argaMoveRulesFirst(root);           // … „Regeln" an den Anfang …
  argaResortScifiBanners(root);       // … dann die Banner auf die neuen Positionen
});


// Das Originalmodul hat seine Einstellungstexte fest im Programmcode stehen -
// Babele übersetzt Kompendien, nicht Programme. Sie werden deshalb hier
// nachgetragen, und zwar über die Einstellungs-Registratur mit dem vollen
// Schlüssel „<Modul-ID>.<Name>" statt über Textersetzung im DOM. Benennt das
// Original einen Schlüssel um, greift der Eintrag einfach nicht mehr.
const argaOriginalSettingText = {
  'distraction-free': {
    name: 'Ablenkungsfreier Modus',
    hint: 'Deaktiviert Animationen und andere ablenkende Gestaltung in den Journaleinträgen dieses Moduls.',
  },
  enableStrain: {
    name: 'Stress aktivieren',
    hint: 'Fügt den zusätzlichen Wert „Stress" hinzu.',
  },
  heavyMetal: {
    name: 'Schwermetall aktivieren',
    hint: 'Versieht Waffen und Fahrzeuge mit Klassenbezeichnungen',
  },
  applyThemedIcons: {
    name: 'Symbole einfärben',
    hint: 'Auf die Standardsymbole des Systems werden automatisch Filter angewendet, damit sie zu den '
        + 'verschiedenen SciFi-Motiven passen. Wenn du die Standardbilder durch eigene im gleichen Stil '
        + 'ergänzt, wähle „Alle", damit die Einfärbung auch auf deine Bilder angewendet wird. Um die '
        + 'Einstellung ganz abzuschalten, wähle „Aus".',
    choices: { off: 'Aus', system: 'Nur System', all: 'Alle' },
  },
};

function argaTranslateOriginalSettings() {
  if (!argaActive()) return;
  for (const [key, texte] of Object.entries(argaOriginalSettingText)) {
    const eintrag = game.settings?.settings?.get(`${ORIGINAL_ID}.${key}`);
    if (!eintrag || eintrag.namespace !== ORIGINAL_ID) continue;   // Sicherheitsnetz
    if (texte.name) eintrag.name = texte.name;
    if (texte.hint) eintrag.hint = texte.hint;
    if (texte.choices) {
      // Je nach Feldtyp liegen die Auswahlwerte direkt am Eintrag oder am DataField.
      for (const ziel of [eintrag.choices, eintrag.type?.choices]) {
        if (!ziel || typeof ziel !== 'object') continue;
        for (const [wert, beschriftung] of Object.entries(texte.choices)) {
          if (wert in ziel) ziel[wert] = beschriftung;
        }
      }
    }
  }
}

// Das Originalmodul registriert seine Einstellungen im „init"-Hook.
// „setup" läuft danach und noch vor jeder Anzeige des Einstellungsfensters.
Hooks.once('setup', argaTranslateOriginalSettings);


// Das Originalmodul schreibt die Beschriftung seiner zusätzlichen Akteurswerte
// bei JEDEM Weltstart in die Welt-Einstellung „swade.settingFields" - eine
// Korrektur von Hand hielte nur bis zum nächsten Start. Angesprochen wird
// ausschließlich der Pfad actor.<Schlüssel>.label, und ersetzt wird nur, wenn
// dort exakt der englische Originalwert steht; eine eigene Beschriftung bleibt
// damit stehen. Geschrieben wird nur bei echter Änderung, sonst löste der
// eigene Schreibvorgang den Hook erneut aus.
const argaZusatzwertText = {
  clashTokens: { en: 'Clash Tokens', de: 'Konfliktmarker' },
  // „Strain" = Stress (book, Kap. 4 Cyberware: Stresswert, Stresslimit).
  strain: { en: 'Strain', de: 'Stress' },
};

async function argaUebersetzeZusatzwerte() {
  if (!argaActive()) return;
  if (!game.user?.isGM) return;             // „swade.settingFields" ist welt-weit
  let felder;
  try {
    felder = game.settings.get('swade', 'settingFields');
  } catch {
    return;                                  // Einstellung noch nicht registriert
  }
  const akteurswerte = felder?.actor;
  if (!akteurswerte || typeof akteurswerte !== 'object') return;

  const neu = foundry.utils.deepClone(felder);
  let geaendert = false;
  for (const [schluessel, texte] of Object.entries(argaZusatzwertText)) {
    if (akteurswerte[schluessel]?.label !== texte.en) continue;
    neu.actor[schluessel].label = texte.de;
    geaendert = true;
  }
  if (!geaendert) return;
  await game.settings.set('swade', 'settingFields', neu);
}

// Das Originalmodul schreibt die Werte im „ready"-Hook. Dieses Modul lädt
// alphabetisch vorher, sein eigener „ready"-Hook liefe also zu früh – deshalb
// zusätzlich auf den Schreibvorgang selbst reagieren. Beide Wege sind
// abgesichert: Es wird nur geschrieben, wenn dort der englische Text steht.
Hooks.once('ready', argaUebersetzeZusatzwerte);
Hooks.on('updateSetting', (setting) => {
  if (setting?.key !== 'swade.settingFields') return;
  argaUebersetzeZusatzwerte();
});


// Die fünf Bogen-Designs des Originalmoduls für die Einstellung „Design der
// Bögen" des GRW-Moduls. Das Original meldet je Design einen Charakter-, einen
// Fahrzeug- und einen Gegenstandsbogen an; der Gegenstandsbogen gilt für alle
// Gegenstandstypen. Ein Eintrag mit einem nicht angemeldeten Bogen wird vom
// GRW-Modul als Ganzes verworfen.
const ARGA_BOGEN_GEGENSTANDSTYPEN = ['weapon', 'armor', 'ancestry', 'shield', 'gear', 'edge', 'hindrance', 'skill',
  'power', 'ability', 'consumable', 'action'];

const argaBogenDesigns = [
  { id: 'scifi-cyberpunk', label: 'SciFi – Cyberpunk', klasse: 'Cyberpunk', ring: 'cyberpunk' },
  { id: 'scifi-militaer', label: 'SciFi – Militär', klasse: 'Military', ring: 'military' },
  { id: 'scifi-pulp', label: 'SciFi – Pulp', klasse: 'Pulp', ring: 'pulp' },
  { id: 'scifi-space-opera', label: 'SciFi – Space Opera', klasse: 'SpaceOpera', ring: 'space-opera' },
  { id: 'scifi-techno-horror', label: 'SciFi – Techno-Horror', klasse: 'TechnoHorror', ring: 'techno-horror' },
];

// Das GRW-Modul ruft den Hook in seinem „ready"-Hook auf; die Anmeldung muss
// deshalb schon beim Laden des Skripts stehen.
Hooks.on('argasBogenDesigns', (designs) => {
  if (!Array.isArray(designs) || !argaActive()) return;
  for (const design of argaBogenDesigns) {
    const gegenstandsbogen = `swade.SwadeSfcItem${design.klasse}`;
    designs.push({
      id: design.id,
      label: design.label,
      modul: ORIGINAL_ID,
      sheetClasses: {
        Actor: {
          character: `swade.SwadeSfc${design.klasse}`,
          vehicle: `swade.SwadeSfcVehicleV2${design.klasse}`,
        },
        Item: Object.fromEntries(ARGA_BOGEN_GEGENSTANDSTYPEN.map((typ) => [typ, gegenstandsbogen])),
      },
      tokenRing: `${ORIGINAL_ID}-${design.ring}`,
    });
  }
});


// ---------------------------------------------------------------------------
// Begrüßungsfenster
//
// Aufbau wie im GRW-Modul (argas-swade-translation-german), aber im SciFi-Look
// (siehe styles/welcome.css).
//
// Voraussetzung: Dieses Modul setzt die laufende GRW-Übersetzung voraus. Es
// übersetzt bewusst NICHT, was dort schon übersetzt wird – etwa GRW-Aktionen
// in eingebetteten Items (siehe Kommentar bei argaActionNameByEn) –, weil zwei
// Module denselben Datenpfad nicht mit abweichenden Werten belegen dürfen.
// Ist die GRW-Übersetzung abgeschaltet, bleiben diese Stellen englisch; dazu
// kommt der gesamte Inhalt des Grundregelwerks (Fertigkeiten, Talente, Mächte),
// auf den die hiesigen Texte verweisen. Deshalb wird bei jedem Weltstart
// geprüft und das Fenster in diesem Fall auch dann gezeigt, wenn „Nicht mehr
// anzeigen" gesetzt ist.
//
// Besonderheit: Läuft das GRW-Modul mit, erscheinen zwei Begrüßungsfenster.
// Dieses legt sich dann bewusst HINTER das des GRW und ist etwas breiter und
// tiefer gesetzt, damit es an den Rändern hervorschaut und nicht übersehen
// wird. Ein Klick darauf holt es wie jedes Fenster nach vorn.
// ---------------------------------------------------------------------------

const ARGA_WELCOME_WIDTH = 620;          // GRW-Fenster: 520 -> 50 px Überstand je Seite
const ARGA_GRW_ID = 'argas-swade-translation-german';
const ARGA_GRW_TITEL = "Arga's SWADE Translation (German)";
const ARGA_GRW_DIALOG = '.arga-welcome-dialog';

let argaWelcomeOpen = false;

// Motive, deren Umriss in der Schließ-Animation erscheint (Klassen `arga-sfc-motiv-…` in
// welcome.css). Jedes Öffnen des Fensters nimmt das nächste der Reihe.
const ARGA_WELCOME_SCHATTEN = ['kampflaeufer', 'sternenkreuzer', 'roboter', 'leichter-jaeger', 'cyborg', 'patrouillengleiter'];

function argaModulVersion() {
  try { return String(game.modules.get(MODULE_ID)?.version ?? ''); } catch (e) { return ''; }
}

// Das Ausblenden gilt nur für die Modulversion, bei der es gesetzt wurde. Bei jeder anderen
// Version wird der Haken zurückgenommen, damit die Moduleinstellung den Zustand zeigt.
function argaWelcomeAusgeblendet() {
  if (game.settings.get(MODULE_ID, 'welcomeDismissed') !== true) return false;
  if (game.settings.get(MODULE_ID, 'welcomeDismissedVersion') === argaModulVersion()) return true;
  game.settings.set(MODULE_ID, 'welcomeDismissed', false);
  return false;
}

function argaNaechsterSchatten() {
  let stelle = 0;
  try {
    stelle = Number(game.settings.get(MODULE_ID, 'welcomeSchatten')) || 0;
    game.settings.set(MODULE_ID, 'welcomeSchatten', (stelle + 1) % ARGA_WELCOME_SCHATTEN.length);
  } catch (e) {}
  return ARGA_WELCOME_SCHATTEN[stelle % ARGA_WELCOME_SCHATTEN.length];
}

// Die Stilvorlage steht in module.json unter "styles". Foundry liest diese Datei
// aber nur beim SERVERSTART ein – wer das Modul aktualisiert und die Welt bloß
// neu lädt (F5), bekäme das Fenster unformatiert zu sehen. Deshalb hier prüfen
// und notfalls selbst nachladen. Das Warten auf das Laden ist wichtig: Foundry
// setzt das Fenster beim Öffnen mittig und misst dafür seine Höhe – bei noch
// nicht angewandtem Stil wäre die Messung falsch und das Fenster säße schief.
function argaEnsureWelcomeStyles() {
  return argaEnsureStylesheet('welcome.css');
}

// Allgemeine Fassung davon – wird auch für styles/anzeige.css gebraucht.
function argaEnsureStylesheet(datei) {
  const pfad = `modules/${MODULE_ID}/styles/${datei}`;
  try {
    const da = Array.from(document.styleSheets).some((s) => (s.href ?? '').includes(pfad));
    if (da) return Promise.resolve();
    if (document.querySelector(`link[href*="${pfad}"]`)) return Promise.resolve();
    return new Promise((fertig) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = pfad;
      link.addEventListener('load', () => fertig());
      link.addEventListener('error', () => fertig());
      document.head.appendChild(link);
      setTimeout(fertig, 2000);            // Notausstieg, falls kein Ereignis kommt
    });
  } catch (e) {
    return Promise.resolve();
  }
}

// Das sichtbare Begrüßungsfenster des GRW-Moduls, falls eines offen ist.
function argaGrwWelcomeElement() {
  try {
    return document.querySelector(`${ARGA_GRW_DIALOG}:not(.minimized)`) ?? null;
  } catch (e) {
    return null;
  }
}

// Ist das GRW-Modul überhaupt zugeschaltet (Modulverwaltung)?
function argaGrwModulAktiv() {
  try { return game.modules.get(ARGA_GRW_ID)?.active === true; } catch (e) { return false; }
}

// Übersetzt das GRW-Modul gerade wirklich? Es hat – wie dieses Modul – eine
// eigene Einstellung „Modul deaktivieren"; die zählt genauso wie ein
// abgeschaltetes Modul. Die Einstellung ist nur registriert, wenn das Modul läuft.
function argaGrwUebersetzungAktiv() {
  if (!argaGrwModulAktiv()) return false;
  try { return game.settings.get(ARGA_GRW_ID, 'moduleDisabled') !== true; } catch (e) { return true; }
}

async function argaShowWelcomeDialog() {
  if (argaWelcomeOpen) return;
  if (argaModuleDisabled()) return;

  const grwAktiv = argaGrwUebersetzungAktiv();
  // „Nicht mehr anzeigen" gilt nur, solange die Voraussetzung erfüllt ist.
  if (grwAktiv) {
    try {
      if (argaWelcomeAusgeblendet()) return;
    } catch (e) {
      return;
    }
  }
  await argaEnsureWelcomeStyles();

  const LOGO = `modules/${MODULE_ID}/assets/icons/Savage-Worlds-Fanprodukt-Logo.webp`;
  const ROT = '#ff9a9a';
  const GRUEN = '#8fdca0';

  const istSL = game.user?.isGM === true;
  const grwInstalliert = !!game.modules.get(ARGA_GRW_ID);
  // Ein nur per Einstellung abgeschaltetes Modul kann jeder für sich wieder
  // einschalten; ein in der Modulverwaltung abgeschaltetes nur der Spielleiter,
  // ein gar nicht installiertes niemand.
  const kannGrwEinschalten = grwInstalliert && (argaGrwModulAktiv() || istSL);

  const hinweis = grwAktiv ? '' : `
      <hr>
      <div class="arga-sfc-center" style="font-weight:bold;">Prüfung der Voraussetzung</div>
      <div class="arga-sfc-center"><span style="color:${GRUEN};">•</span> Arga's SWADE Translation (German) übersetzt
        <span style="color:${ROT};font-weight:bold;font-size:1.2em;">✗</span></div>
      <div style="color:${ROT};">Arga's Übersetzung des SciFi Companions funktioniert nur vollständig mit Arga's
        Übersetzung des Grundregelwerks. Liegt diese nicht vor, bleiben auch Teile der SciFi Texte englisch.</div>
      ${kannGrwEinschalten ? '' : `<div style="color:${ROT};">${grwInstalliert
        ? 'Zuschalten kann das Modul nur der Spielleiter.'
        : 'Das Modul ist nicht installiert und muss zuerst installiert werden.'}</div>`}`;

  // Wortlaut wie im Impressum des Regeln-Packs (book, Seite „Front Matter").
  const content = `
    <div class="arga-sfc-panel">
      <img src="${LOGO}" alt="" width="436" height="255" style="width:150px;height:auto;">
      <div class="arga-sfc-center">Danke für das Installieren von</div>
      <div class="arga-sfc-title">Arga's SWADE SciFi Companion (German)</div>
      <div>Es handelt sich um ein Fan-Produkt, welches mit ausdrücklicher Genehmigung von Ulisses Spiele das kostenpflichtige englische Originalmodul</div>
      <div class="arga-sfc-original">Savage Worlds Science Fiction Companion (swade-scifi-companion)</div>
      <div>mittels des Moduls <strong>Babele</strong> ins Deutsche übersetzt. Die Originaldateien werden dabei nicht verändert. Items, die bei aktivem Modul erstellt wurden, bleiben allerdings dauerhaft deutsch.</div>
      <div style="margin-top:0.4rem;">Englische Inhalte, die schon in deiner Spielwelt liegen, überträgt der Konverter des Moduls <strong><em>${ARGA_GRW_TITEL}</em></strong> bei Bedarf dauerhaft ins Deutsche (zu finden in den Moduleinstellungen).</div>
      <div class="arga-sfc-center" style="margin-top:0.4rem;">Viel Spaß – Arga.</div>
      ${hinweis}
      <hr>
      <label class="arga-sfc-dismiss">
        <input type="checkbox" name="dismiss"> Begrüßungsfenster nicht mehr anzeigen
      </label>
    </div>
  `;

  // Knopfbeschriftungen: DialogV2 setzt sie über `innerText`, ein "\n" wird
  // dadurch zum Zeilenumbruch.
  const buttons = [];
  if (!grwAktiv && kannGrwEinschalten) {
    buttons.push({
      action: 'grwAn',
      label: "Arga's SWADE Translation\nAKTIVIEREN",
      callback: async () => {
        let weltGeaendert = false;
        if (!argaGrwModulAktiv()) {
          // Gleicher Weg wie die Modulverwaltung: vorhandene Konfiguration
          // kopieren und nur diesen einen Eintrag setzen.
          try {
            const cfg = foundry.utils.deepClone(game.settings.get('core', 'moduleConfiguration') ?? {});
            cfg[ARGA_GRW_ID] = true;
            await game.settings.set('core', 'moduleConfiguration', cfg);
            weltGeaendert = true;
          } catch (e) {
            ui.notifications?.warn(`${ARGA_GRW_TITEL} konnte nicht zugeschaltet werden – bitte in der Modulverwaltung aktivieren.`);
          }
        } else {
          try { await game.settings.set(ARGA_GRW_ID, 'moduleDisabled', false); } catch (e) {}
        }
        if (weltGeaendert) {
          try { if (game.user?.can('SETTINGS_MODIFY')) game.socket?.emit('reload'); } catch (e) {}
        }
        location.reload();
      },
    });
  }
  if (!grwAktiv) {
    buttons.push({
      action: 'scifiAus',
      label: "Arga's SWADE SciFi Companion\nDEAKTIVIEREN",
      callback: async () => {
        try { await game.settings.set(MODULE_ID, 'moduleDisabled', true); } catch (e) {}
        location.reload();
      },
    });
  }
  buttons.push({ action: 'close', label: 'Schließen', default: true });

  // Das Fenster wird selbst erzeugt und angezeigt (statt über DialogV2.wait),
  // damit die Instanz zur Verfügung steht; ein Render-Hook führt die
  // Platzierung nicht zuverlässig aus.
  const einrichten = (app) => {
    const el = app.element;
    if (!el) return;

    const dismiss = el.querySelector('input[name="dismiss"]');
    if (dismiss) {
      dismiss.addEventListener('change', () => {
        try { game.settings.set(MODULE_ID, 'welcomeDismissed', dismiss.checked); } catch (e) {}
      });
    }

    // Platzierung ohne Rechnung: die Klasse zentriert per Stilvorlage. Damit
    // ist gleichgültig, wann Foundry die Höhe misst - es misst im Augenblick
    // des Öffnens, wodurch das Fenster sonst am unteren Rand landet.
    el.classList.add('arga-sfc-zentriert');
    el.classList.add(`arga-sfc-motiv-${argaNaechsterSchatten()}`);

    // Liegt ein GRW-Begrüßungsfenster darüber, legt sich dieses dahinter; es
    // ist breiter und schaut deshalb seitlich hervor. Beide bleiben mittig.
    const beachteGrw = () => {
      try {
        const grw = argaGrwWelcomeElement();
        if (!grw) return;
        const z = Number.parseInt(window.getComputedStyle(grw).zIndex, 10);
        if (Number.isFinite(z)) el.style.zIndex = String(Math.max(0, z - 1));
      } catch (e) {}
    };
    beachteGrw();
    // Das GRW-Fenster erscheint unter Umständen erst kurz nach diesem.
    setTimeout(beachteGrw, 400);

    // Wer das Fenster am Titel anfasst, will es verschieben: Dafür muss die
    // Zentrierung weichen. Damit es dabei nicht springt, wird die aktuelle Lage
    // vorher als feste Angabe übernommen.
    const kopf = el.querySelector('.window-header');
    if (kopf) {
      kopf.addEventListener('pointerdown', () => {
        if (!el.classList.contains('arga-sfc-zentriert')) return;
        const b = el.getBoundingClientRect();
        const l = Math.round(b.left);
        const o = Math.round(b.top);
        el.classList.remove('arga-sfc-zentriert');
        el.style.left = `${l}px`;
        el.style.top = `${o}px`;
        try { Object.assign(app.position, { left: l, top: o }); } catch (e) {}
      }, { capture: true });
    }
  };

  argaWelcomeOpen = true;
  try {
    const dialog = new foundry.applications.api.DialogV2({
      window: { title: "Arga's SWADE SciFi Companion (German)" },
      classes: ['arga-scifi-welcome'],
      position: { width: ARGA_WELCOME_WIDTH },
      content,
      buttons,
    });
    dialog.addEventListener('close', () => { argaWelcomeOpen = false; }, { once: true });
    await dialog.render({ force: true });
    einrichten(dialog);
  } catch (e) {
    argaWelcomeOpen = false;
    console.error(`${MODULE_ID} | Begrüßungsfenster konnte nicht geöffnet werden`, e);
  }
}

Hooks.once('ready', () => {
  // styles/anzeige.css steht ebenfalls in module.json; Foundry liest die Liste
  // aber nur beim Serverstart. Nach einem Modul-Update mit bloßem F5 fehlte die
  // Datei sonst – deshalb hier wie beim Begrüßungsfenster notfalls nachladen.
  argaEnsureStylesheet('anzeige.css');

  // Vor dem Öffnen der Fenster, weil Nachbarmodule die Einstellung `welcomeDismissed` lesen,
  // um ihr eigenes Fenster auszurichten.
  try { argaWelcomeAusgeblendet(); } catch (e) {}

  // Kurz warten: Dieses Modul lädt alphabetisch VOR dem GRW-Modul, dessen
  // Begrüßungsfenster gäbe es beim sofortigen Öffnen also noch nicht – das
  // eigene ließe sich weder dahinter legen noch daran ausrichten.
  setTimeout(() => { argaShowWelcomeDialog(); }, 700);
});

// Wird die GRW-Übersetzung im laufenden Spiel abgeschaltet, ist die
// Voraussetzung sofort wieder offen – dann erinnert das Fenster gleich daran.
// Client-Einstellungen lösen kein 'updateSetting' aus, sondern
// 'clientSettingChanged'.
Hooks.on('clientSettingChanged', (key) => {
  if (key !== `${ARGA_GRW_ID}.moduleDisabled`) return;
  if (argaGrwUebersetzungAktiv()) return;
  argaShowWelcomeDialog();
});
