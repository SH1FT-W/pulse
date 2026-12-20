# Pulse – Projektregeln

Home-Assistant-Integration (Python) + Seitenleisten-Panel (Lit). Pulse überwacht Batteriegeräte **rein passiv**:
es hört nur zu (Zustände, „gemeldet ohne Änderung“, Zigbee2MQTT-Nachrichten) und fragt nie ein Gerät ab.

## Aufbau

**Python** (`custom_components/pulse/`) – ein Eintrag „Pulse“ (single_config_entry):

- `__init__.py` Einstieg, `config_flow.py` ein Klick. `monitor.py` = der Wächter: Geräte finden, Meldungen sammeln
  (State-Events, state_reported, Z2M), aus dem Recorder lernen, jede Minute bewerten, Reparatur-Hinweise, Snapshot.
- Reine Logik ohne HA, hier zuerst testen: `rhythm.py` (Takt, Grenzen, Stille, Ausfälle, Status mit Begründung),
  `battery.py`, `replacement.py` (Batteriewechsel), `texts.py` (de/en – Panel, Push und Reparatur sagen dasselbe),
  `forecast.py`, `partners.py`, `snapshot.py`.
- `discovery.py` (welche Geräte: Batterie, Beta Netzgeräte, von Hand; Kind-Geräte zählen zum Elterngerät), `z2m.py`,
  `history.py` (Recorder), `notifier.py` (Mitteilungen), `store.py` (.storage/pulse.devices), `entity.py`/
  `binary_sensor.py`/`sensor.py` (hängen am Gerät der anderen Integration, kein eigenes Gerät), `services.py`,
  `ws.py` (Lesen für alle, Schreiben nur Admins), `panel.py`.

**Panel** (`frontend/src/`): Lit. Aufbau, Optik und Begriffe stehen in `frontend/CLAUDE.md` (lädt automatisch,
sobald Claude dort arbeitet).

## Warum es so ist (steht nicht im Code)

- Neustart-Echos zählen nie als Lebenszeichen: HA schreibt beim Start jeden Zustand neu in den Recorder, Z2M
  wiederholt nach Bridge-Neustart alte Nachrichten. Ohne Bridge-Option `last_seen` schickt Z2M einen eingefrorenen
  Stempel mit; ein neuer Stempel ist nie ein Echo. HA-Pausen zählen nie als Stille.
- Cloud-Geräte: nur echte Wertänderungen sind Lebenszeichen (state_reported kommt vom Abruf). Werden mehrere Geräte
  derselben Cloud gleichzeitig still, ist es ein Cloud-Ausfall mit einer gedämpften Mitteilung.
- Laut Integration erreichbare Ereignisgeräte: Stille zählt nicht – ein Lecksensor hat ohne Wasser nichts zu melden.
  Bei ZHA-Batteriegeräten ist das die Verfügbarkeit (#33): ZHA reicht nur geänderte Werte an HA weiter, `last_seen`
  ist für Pulse unsichtbar; „verfügbar“ heißt bei ZHA „in den letzten 6 h gehört“.
- Tagespause im Takt, weil Lichtsensoren nachts still sind.
- „Nicht verfügbar“ per Zeitablauf der Integration ist kein Befund (#11): ZHA meldet Batteriegeräte 6 h nach der
  letzten Nachricht ab, Z2M nach 25 h; ein Gerät, das länger schläft (Shelly Flood, alle 12 h), wäre täglich
  „ausgefallen“. Gilt nur, wenn die Abmeldung ≥ 1 h nach der letzten Meldung begann (`TIMEOUT_MIN`) und der eigene
  Takt noch nicht überschritten ist; gesprächige Geräte, Netzgeräte und nur über Erreichbarkeit bewertete nicht.
- Wo Stille kein Befund ist (erreichbar laut Integration, Netzgerät ohne Takt), wartet auch „Batterie gewechselt“
  nicht auf eine erste Meldung (#13: Tado-Ventil nur mit Warnsensor meldet erst wieder bei leerer Batterie).
- Netzgeräte gelten auch als da, solange ein eigener Messsensor (`state_class`, ohne Kategorie) verfügbar ist (#19):
  HomeWizard sperrt mit Tastensperre den Schalter dauerhaft auf `unavailable`, misst aber weiter.
- Battery Notes ist nie Teil des Geräts (`NOTE_PLATFORMS`, #15): es hängt bis zu fünf Entitäten an und übernahm
  sonst das Gerät. Pulse liest seine Notizen nur für die Übernahme und folgt seinem Wechsel-Ereignis.
- Bewusst aus (#16, #20) ist Status `learning` mit Grund `powered_off`/`season_off`: kein Problem, nicht gezählt,
  im Panel eigener Abschnitt „Bewusst aus“. Aus-Zeiten am Schalter sind Pausen für Takt und Stille (wie HA-Pausen).
  Saison: beim ersten Sehen des Labels weg = gleich Saisonpause; sonst fragt die Mitteilung; jede echte Meldung beendet sie.
- Batterieart `none` (#27, „Keine Batterie“): Gerät mit Batteriefach am USB-Netzteil. Bleibt ein Batteriegerät der
  Erkennung (Takt wie immer), nur alles zur Batterie ist aus (`Device.no_battery`): Stand, Warnsensor, „fehlt“,
  Vorhersage, Wechselerkennung, Vorrat. Der Typ bleibt gespeichert. Entitäten deaktivieren (#12) geht weiter.
- „Später“ (snooze) bleibt ein Problem, zählt aber nicht (`problems()`, Hub-Sensor, Panel-Abschnitt „Verschoben“, #18).
- Netzgeräte: Abrufe lassen sich nicht allgemein erkennen (kleine Integrationen nicht trennbar, ZHA meldet
  `local_polling`), manche Integrationen schreiben bei jedem Abruf alle Entitäten neu. Darum zählt nur `unavailable`
  als weg; `unknown` ist da (Sirene!).
- Batteriewechsel aus einem kurzen Verlauf je Größe (Prozent, mV; `replacement.py`, Feld-Daten im Docstring), nie
  aus Paaren von Meldungen (26.11.6/7 scheiterten daran, #5): BLE-Ausreißer, Z2M wiederholt den Batteriewert mit
  jeder Nachricht und zeigt nach `unavailable` erst einen alten Wert, manche Geräte schreiben nur bei Änderung.
  Gefüttert wird mit jeder echten Meldung (Änderung, `state_reported`, auch der Wert nach `unavailable`), nie mit
  Neustart-/Registry-Echos; der Minutentakt bestätigt einen gehaltenen Sprung. Gespeichert wird der Zeitpunkt des
  Sprungs, nicht der Bestätigung. > 3 Wechsel in 10 Min. sind ein Neustart-Artefakt (keine Mitteilung).
- Wechsel-Eintrag löschen/umdatieren (#31) ist kein „Rückgängig“: ein für diesen Wechsel geschluckter oder noch
  gehaltener Sprung der anderen Größe geht mit (`replacement.forget_absorbed`), sonst trägt der Minutentakt den
  gelöschten Wechsel wieder ein. Vorrat nur zurück, wenn `stock_taken` genau diesen Eintrag meint; beim neuesten
  gilt wie bei „Rückgängig“ wieder, was vorher gemeldet war (keine zweite Mitteilung).
- `async_delay_save` plant nur, wenn nichts ansteht: HA verschiebt sonst bei jedem Aufruf, es wurde nie gespeichert.
- Aufräumen nicht mehr überwachter Geräte erst nach `CLEANUP_GRACE` (Z2M/ESPHome legen Entitäten kurz neu an),
  deaktivierte Geräte nie (HA brächte die Entitäten deaktiviert zurück). MQTT löscht ein Gerät nicht, solange
  Pulse-Entitäten daran hängen.
- Entitäten schreiben nur bei Änderung, Attribute stabil, keine laufend wechselnden Sätze (Recorder).
- Aus HA gelöschte Geräte: Pulse-Entitäten sofort weg (sonst `_2`-IDs beim Nachfolger), der Datensatz bleibt
  `GONE_KEEP` (30 Tage, `gone_since`): HA bringt ein neu angelerntes Gerät mit gleicher ID zurück. Dann bleiben nur
  die Einstellungen (`GONE_KEEP_SETTINGS`), alles andere fängt neu an; `restored_at` hält ältere Recorder-Zeilen
  draußen (die Entitäten kommen mit alter ID und altem Verlauf zurück, die Löschzeit wäre sonst Stille).
- Aktionen: `ignore`, `send_test`, `send_summary` nur Admins (wie im Panel); `mark_replaced`/`snooze` offen, weil
  Mitbewohner Batterien tauschen (Casoras Popup ruft `mark_replaced`, Mitteilungs-Aktionen).
- Status-Sensor: Attribute ändern sich im Takt nicht (`silent_since` nur bei Stille/Ausfall, `typical_interval` gerundet),
  sonst schreibt der Recorder bei jeder Meldung eine Zeile. Takt wird bei gesprächigen Geräten gedrosselt neu
  gelernt (`RhythmCache`, `RELEARN_AFTER`).
- `problem_since` übersteht Neustarts, weil Casoras Glocke es als Zeitpunkt nimmt (sonst zählte ein Ausfall als
  schon gelesen).
- Von Hand hinzugefügte Geräte: der automatische Weg in `discover` darf sich dadurch nie ändern.
- Neuladen während des Starts darf keinen zweiten Wächter/Listener hinterlassen (`_stopped` + `_z2m_lock`).
- Offen: Z2M-Geräte ohne eingeschaltete Entität werden nicht erkannt, auch nicht von Hand wählbar.

## Regeln

- **Nie ein Gerät abfragen oder Funkverkehr auslösen.** Einzige Schreibzugriffe: Z2M-Bridge-Optionen
  `last_seen` + `availability` (`pulse/enable_z2m`) und die Health-Prüfung `health` (`pulse/enable_z2m_health`) –
  beides nur nach Bestätigung im Panel; die Bridge veröffentlicht dann nur eigene Stempel/Zähler.
- TypeScript strict, kein `any`, keine `as`-Casts (außer `as const`), keine IIFEs.
- Vor „fertig“: im Frontend `corepack yarn typecheck && corepack yarn test && corepack yarn check && corepack yarn build`;
  in Python `pytest` (Abdeckung ≥ 95 %), `uvx ruff@0.16.9 check . && uvx ruff@0.16.9 format --check .` (dieselbe
  Version wie in ci.yml), `uvx mypy@2.3.1 --python-executable <venv>/bin/python`,
  `python tools/pruefe-uebersetzungen.py` (strings.json gegen translations/*.json), hassfest per Docker.
- Tests laufen mit der Repo-venv: `LC_ALL=en_US.UTF-8 TZ=UTC .venv/bin/python -m pytest -q -p no:logging`.
- UI im eigenen Docker-Test-HA `pulse-test` (Port 8126, siehe ~/pulse-test/ZUGANG.txt) ansehen.
  flode-test, casora-test, evenlight-test gehören anderen Projekten.
- unique_ids nicht ändern (`<device_id>_problem|status|last_report`, Hub `<entry_id>_problems|monitored`). Entity-IDs
  werden nach dem Gerät vorgeschlagen (`binary_sensor.<gerät>_pulse_problem`, `entity.py` add_to_platform_start);
  schon registrierte behalten ihre ID (HA stellt auch gelöschte mit gleicher unique_id wieder her).
- Speicherformat nur über Minor-Version ändern. Nichts ungefragt ins Produktiv-HA kopieren, nicht ungefragt committen.

## Release

- Versionen `YY.M.N` nur über `tools/next-version` (Regeln in der globalen CLAUDE.md), nie führende Nullen.
- Version gleich in `custom_components/pulse/manifest.json` und `frontend/package.json`, Panel danach neu bauen
  (Version kommt über vite.config ins Panel), CHANGELOG-Abschnitt `## <version> – <datum>`, WHATS_NEW in
  `pulse-welcome.ts` (zeigt sich einmal pro Version).
- Tag und Release-Titel ohne „v“ (`gh release create 26.10.4 --title "26.10.4"`), Notizen englisch.
- Betas: `YY.M.NbK` (z. B. `26.11.11b1`, K ab 1) als GitHub-Vorabversion (`--prerelease`), ohne eigene
  Release-Nummer; das stabile Release danach heißt `YY.M.N`. Alte `-beta.K`-Tags bleiben. (`b` ist PEP 440, HA und
  HACS sortieren es richtig; `frontend/package.json` ist privat und wird nur als Text gelesen.)
- CHANGELOG: neue Einträge oben unter `## Unreleased`, beim Release wird daraus die Versionsüberschrift.
- Rhythmus (Daniel 15.12.2026, #30: neun stabile Releases bis 13.12. waren Nutzern zu viel): stabil nur freitags,
  unter der Woche Betas. Sofort stabil nur Dringendes (Sicherheit, Fehler, der Pulse am Arbeiten hindert).
- Nach dem Release die Workflows bis grün beobachten. Neue Funktionen und Fixes gehen wie in allen Repos erst als
  Beta raus (Daniel 20.11.2026: Regel „erst Prod, dann Release“ abgeschafft).
- **Trockenlauf:** Code, der gespeicherte Daten beim Start löscht, kürzt oder umdeutet (Store-Bereinigung, Migration,
  Zurückdatieren), vor dem Release gegen Daniels echte Prod-Daten trocken laufen lassen (Kopie im Scratchpad, echten
  Repo-Code importieren, ausgeben, was gelöscht würde; DB-Kopie mit `pragma quick_check` prüfen) und das Ergebnis
  nennen. Anlass: 26.10.12 löschte 10 Tage Meldungen einer Kamera, weil eine Sirene normal `unknown` ist.

## Issues

- Commits und PRs nennen Issues mit `Refs #n`, nie `Fixes/Closes/Resolves #n` (GitHub schließt sonst beim Push).
- Status-Labels (`geplant` → `in-arbeit` → `in-beta` → `erledigt` usw.) laut globaler CLAUDE.md selbstständig
  setzen.
- Nach einer Beta: behobene Issues auf `in-beta`, in der Sprache des Melders kommentieren (Link zur Beta, Bitte um
  Rückmeldung, Wiederöffnen erwünscht) und schließen. Nur diese Kommentare ohne Rückfrage, alle anderen erst nach
  Daniels OK. Nach dem stabilen Release auf `erledigt`.
- `docs/ha-annahmen.md` mitpflegen, wenn eine Änderung eine Annahme über HA hinzufügt oder ändert.
