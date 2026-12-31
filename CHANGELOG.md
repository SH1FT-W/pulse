# Changelog

After 1.1.0, releases use calendar versions `YY.M.N` (year, month, number of the release in that month), e.g. `26.10.4`. They count as newer than every 1.x version, so updates through HACS work as before.

## Unreleased

## 26.12.16 – 2026-12-31

### Added
- **Report times of a day** (#35). In the device detail, choose a day in the heartbeat calendar or open "Report times" to see when the device reported, and step from day to day. Pulse stores reports less than two minutes apart as one.
- **14 days in the heartbeat calendar** (#35), next to the 7 days so far. The bar above it covers the same days, and the choice is remembered in this browser. Nothing more is stored for this: Pulse has always kept reports for 14 days. Right after the installation there are at most 10, and for a very chatty device the days before its oldest stored report are hatched.

### Changed
- **The calendar shows when a device was reachable** (#35). A device that is reachable but has nothing to report had pale marks in the bar and empty days below it. The days now show the same pale marks, and the legend explains them.

## 26.12.15 – 2026-12-22

### Added
- **Group, sort and filter the device list by battery type and model** (#34). "Group by" also offers battery type and device model, "Sort" also battery type, device model and area. "Filter" opens a sheet with status, battery type, manufacturer and model. All of them combine, each choice shows how many devices it leaves, and every active filter is a chip you can remove. With more than 12 types or models the groups start collapsed, and "Expand all" / "Collapse all" opens or closes them at once.
- The search also finds the battery type ("CR2032"), and several words narrow it down ("aqara cr2032").
- **The coloured rhythm bar in the device detail** (#35), above the seven day calendar, with the same colours as in the device list. Times without data or without Pulse running stay hatched.
- Long choices (models, partner device) have a search field.

### Changed
- The device list remembers grouping and sorting in this browser. Filters start empty.

### Fixed
- **"New battery" for lamps and plugs** (#36). A mains powered Zigbee2MQTT device that joined its network again after it had not responded was reported as a battery change. That now happens only for devices with a battery, and changes recorded this way before are no longer shown.
- The diagnostics download no longer contains the switch that powers a device, the IDs of seasonal areas and labels, of ignored labels and of devices added by hand, or your own notification texts. It only says how many there are or which texts are changed.
- In French the device list was slightly wider than a phone screen and could be moved sideways.

### Internal
- Tests pin `habluetooth` to the version Home Assistant 2026.9.3 uses. Newer versions broke the setup of every test.

## 26.12.14 – 2026-12-20

### Fixed
- **Battery Notes import and the Ring/Eufy preset.** A battery type taken over from Battery Notes stayed hidden on a Ring or Eufy device preset as "built-in rechargeable" and still counted as taken over. The import now sets such a preset kind back to unknown so the type shows. A kind you chose yourself ("built-in rechargeable" or "no battery") stays, and the import neither takes a type over for it nor counts one. On devices that 26.12.13 already preset, the kind counts as yours, so nothing stored is reinterpreted. "Rechargeable" and "Irreplaceable" from Battery Notes become the kind "built-in rechargeable" instead of a battery type to buy, and its placeholder "MANUAL" is not taken over.
- A panel test failed in time zones west of UTC; it now uses a fixed time zone. The panel itself was right.

## 26.12.13 – 2026-12-20

### Added
- **Filter and sort the device list.** Next to "Group by" there is now "Sort" (name, status, battery level, last report) and "Filter" (status, important, battery, mains-powered, ignored), the same filters the overview tiles set.
- **Mark or ignore several devices at once.** The menu "Several" (formerly "Batteries") in the device list has a third entry: choose devices and set important yes or no, watched or ignored. Devices locked by a Pulse label in Home Assistant are left out.
- **Pause until a date.** The ⋮ menu offers "Pause until a date …" (up to 30 days). After a pause of a day or more, a notification says that Pulse is watching again; a pause without an end reminds you once a week at the summary time.
- **Seasonal areas.** Under Settings, a whole area (a holiday home, a garden shed) can be seasonal: its devices are treated like devices with a seasonal label.
- **Weekly overview** as a notification, off by default (Notifications > Times): how many devices are in rhythm, which need you, the battery changes of the week and what is due soon. Not while Pulse is paused.
- **"Why this status?"** in the device detail: what Pulse listens to, which integration or sensor says the device is reachable (and whether it is right now), and whether silence counts for this device.
- **Cloud device switch** in the device settings, for a cloud integration Pulse does not know. Only real changes of a value count then, not the polls.
- **Hint in the overview when many devices go quiet together:** three or more devices of one integration within half an hour probably mean a bridge, coordinator or hub, not the devices.
- **Battery attributes on the status sensor** for dashboards: `battery_type` (e.g. "2× AAA"), `battery_kind`, `battery_replaced` and `battery_until` (the day the forecast expects the battery to run low). They are not recorded in the history.

### Changed
- Battery devices of Ring and Eufy (doorbells, cameras, intercoms, also when Ring Plus brings most of their entities) start out as "built-in rechargeable", once and only while neither a battery type nor a kind is set. A kind you choose later stays.

## 26.12.12 – 2026-12-20

### Added
- **Settings show what ZHA and Matter already do.** A new section "Built-in signs of life" lists how many devices ZHA and Matter vouch for by themselves, so it is clear there is nothing to switch on there (unlike Zigbee2MQTT).
- **The battery notification names the battery.** It now reads for example "Bathroom · 2× AAA · Battery at 8 %." The new placeholder `{battery}` works in your own notification texts too.

### Changed
- **Quiet hours hint says exactly what gets through:** failures of important devices, unless Pulse is paused.
- **French and Polish texts reworked** after a review: French now always uses "vous" and "étiquette", Polish always "obszar", and several clumsy phrases are gone.
- **README:** notifications go to every notify service you switch on (not only the Companion app), plus notes on Battery Notes and Bluetooth devices.
- Watching mains-powered devices is no longer marked as beta: the "Beta" tag on the device sheet and the "still being tested" note in the settings are gone. Nothing else changes.

### Fixed
- **The dashboard tile opens Pulse with the space bar too**, like any button; keyboard focus is visible on switch rows and in search fields.
- Leak sensors and other battery devices on ZHA that only report on events no longer show as failed while ZHA still hears them. ZHA passes on only changed values, so a dry leak sensor at 100 % sends Pulse nothing for days although it checks in regularly. Pulse now treats such a device like a Matter device: as long as ZHA lists it as available (ZHA marks a battery device unavailable 6 hours after its last message), silence only means there is nothing to report. Once ZHA marks it unavailable, Pulse judges it as before. (#33)

## 26.12.11 – 2026-12-18

### Changed
- "Unavailable often" ends once the device has been reachable for a while, instead of staying for a week after one bad night. How long is a setting under Notifications, Special cases: after 6, 12, 24 (default) or 72 hours stable, or after 7 days as before.

## 26.12.10 – 2026-12-17

### Added
- Devices that are reachable but have nothing to report no longer look dead, e.g. Tado valves. The bar shows the times the integration vouched for the device as flat marks in pale violet; tall bars are still only real reports, and times the device was unavailable for 20 minutes or longer stay gray. A device that never reported says "Reachable" instead of a dash. The past days are read once from the history of Home Assistant. (#32)
- Recorded battery changes can be corrected and deleted. In the device detail under Battery changes, tap an entry to give it another date (up to a year back) or to delete it after a confirmation. All other entries of the device stay as they are. Deleting the change recorded last also gives its batteries back to the battery stock. The list shows all recorded changes on request, not only the last three. (#31)
- "No battery (USB or mains)" as a kind of battery, for a siren or sensor that could run on batteries but is powered by USB or a wall adapter. Pulse keeps watching the device and no longer expects a battery level from it: no "Battery level missing", no low battery, no forecast, no battery change, and it stays out of the battery stock and the shopping list. Set it under Battery > Kind in the device detail, or for several devices at once. Take the kind back and everything is as before. (#27)
- The diagnostics download shows per device what tells Pulse it is reachable (the integration's connectivity sensor, a router's tracker or Matter) with its current state. Such a sensor is no sign of life and was left out so far, so a Tado valve looked as if Pulse read only its battery sensor. (#26)

## 26.12.9 – 2026-12-13

### Added
- Battery stock: tap "13 in devices" to see which devices use that battery type, with area and number of batteries; tapping one opens its details. (#29)
- "Built-in rechargeable" as a kind of battery, for keypads or sirens that are charged in the device. Level, forecast and history stay, a battery type is no longer asked for. (#29)

### Changed
- Rechargeable batteries no longer count in the battery stock and the shopping list: they are charged, not bought. This also applies to IKEA PARASOLL, BADRING and VALLHORN, which Pulse knows as NiMH. If you use disposable batteries in them, set the kind to Alkaline in the device settings. (#29)

## 26.12.8 – 2026-12-13

### Fixed
- Home Assistant ran out of memory on every start when a watched device writes very many states, e.g. a presence radar with several per second. Pulse now reads the history in small pages and needs the same little memory however much there is. (#28)
- "New battery" although none was changed: a Zigbee2MQTT device that had been silent and joined the network again counted as a battery change. If the device reports its battery level or voltage, only these decide now.

## 26.12.7 – 2026-12-11

### Changed
- Battery stock: "Add a type" picks from the known battery types, like the battery settings of a device. "Other …" at the end opens a field for a type of your own.

## 26.12.6 – 2026-12-11

### Added
- Battery stock (#25). Under Overview > Battery stock you count spare batteries per battery type, optionally with a reserve to keep. Every battery change takes its batteries from the stock (Undo puts them back; a change dated back more than a week takes nothing), the shopping list of the dashboard card and the daily summary only name what is missing ("Buy: 3× CR2032"), and one notification comes when a counted type runs short, again only after it was enough in between. Actions `pulse.set_stock` and `pulse.add_stock` for automations. Types you do not count behave as before.

### Changed
- Repair notices in Settings name the area next to the device, "Motion sensor (Kitchen)", because device names need not be unique across rooms. Not when the name already contains the area. (#24)

## 26.12.5 – 2026-12-11

### Added
- Pause for maintenance. The ⋮ menu of the panel pauses Pulse for 1 hour, 4 hours or until you resume, and so do the actions `pulse.pause` (`hours`, without it until `pulse.resume`) and `pulse.resume`. While paused nothing is sent, critical alerts neither, a note at the top shows until when, and the paused time does not count as silence or as a gap in the rhythm. Messages held back go out when the pause ends, unless the device is fine again. A device without a report since the pause waits for its next one ("No report since the pause yet"), like after a restart.
- Notifications to any notify service or notify entity: Telegram, Discord, mail, notify groups and more show up under Notifications > Recipients next to the phones. They stay off until you switch them on and get title and text (the buttons stay on the phone).

## 26.12.4 – 2026-12-11

### Added
- A dashboard card. Choose **Add card** and **Pulse** on any dashboard and pick one of three variants in the card editor: a tile ("All in rhythm" or "3 devices need you"), an overview with the devices that need you and their last 7 days, or the batteries with a shopping list and what runs out next. A card can show only one area. Tap it to open Pulse, or a device to open its details. The card is a small module of its own and gets only the few numbers it shows, also for users who are not admins.
- Pulse speaks Italian, Polish and Portuguese (Brazil and Portugal): the panel, the notifications, the repair notices and the reasons. The language follows your Home Assistant profile as before.

## 26.12.3 – 2026-12-11

### Added
- Several devices at once (#13). **Devices > Batteries** offers two new sheets: **Record a battery round** records a battery change for every device you pick, and **Set battery for several** applies type, count and kind to every device you pick; settings you leave at "Leave as is" stay as they are on each device. Both have a search field and, once you pick a device, a button that adds all devices of the same manufacturer and model. A confirmation lists the devices before anything is saved. Each device keeps its own change history, and each change can still be undone from that device.
- The real date of a battery change (#13). The battery round and **Changed on an earlier day** in the device detail take a date up to a year back. A change dated before the device's last report no longer waits for a first report, because that report already came. The `pulse.mark_replaced` action takes the same date as `when`.
- Postponed problems get their own section (#18). A device whose reminder you postponed (Later, `pulse.snooze`) is still a problem and still watched, but it no longer counts as needing you: it moves into a folded **Postponed** section of the overview with the time of its reminder, and leaves the headline and the `sensor.pulse_problems` count (its attribute `postponed` lists them). Once the reminder is due and the problem is still there, it is back in the count.
- Labels that mean something to Pulse (#20). Under **Settings > Labels** every Home Assistant label can be set to Ignore (like `pulse_ignore`) or Seasonal. A seasonal device that is gone when it gets the label is off for the season and stays quiet. Once it reports again (the Christmas plug goes back into the socket), Pulse watches it as usual. When it goes away again, its notification offers **Off for the season**, and it is quiet until it reports again. The device detail has the same switch.
- Devices behind a switch or plug (#16). **Powered by** in the device detail links a switch, a light or a helper to a device. While it is off, Pulse expects nothing from the device: no problem, no notification, and the time it was off is left out of its rhythm and its silence. Once it is on again, silence counts from then.
- Battery Notes (#15). With Battery Notes installed, **Settings > Battery Notes** fills in battery type, count and the last change from Battery Notes, either only where Pulse knows nothing yet or for every device. A change recorded in Battery Notes (its button or action) is recorded in Pulse as well; this can be switched off.
- Battery types CR2430 (#17), CR2 (#21), CR2016 and CR2025. A type set elsewhere that is not on the list still shows in the device settings.

### Fixed
- Battery Notes no longer takes over a device (#15). It adds its own battery, battery low, battery type and last replaced entities to the device, often more than the device's own integration has, and Pulse then took Battery Notes for the device's integration and read its entities instead of the device's own reports. Entities of Battery Notes now never count as entities of the device.
- A HomeWizard Energy Socket with its switch lock on no longer shows as failed (#19). HomeWizard keeps the outlet switch unavailable while the lock is on, and Pulse judged mains devices only by that switch, although power and energy kept updating every few seconds. A mains device now also counts as there while one of its own measuring sensors (a sensor with a state class and no entity category) is available. A device whose measurements are gone as well is unreachable as before.
- The repair notice of a mains device no longer says that the battery is usually empty (#19). It now suggests checking power and network.

## 26.12.2 – 2026-12-10

### Fixed
- A battery device that sleeps most of the day no longer counts as failed between two reports (#11). Some integrations call a battery device unavailable after a fixed time without a message (ZHA after 6 hours, Zigbee2MQTT after 25). A sensor that wakes up only every 12 hours, such as a Shelly Flood on ZHA, was therefore unavailable for half of every day, and Pulse showed "Unreachable" and "Failed" although it reported exactly in its rhythm. Being unavailable is now no finding while it began at least an hour after the last report and the device is not yet overdue by its own rhythm. Once it is overdue, unreachable counts as before, from the time it began. A device that is gone right after a report (removed, integration failed), mains devices and devices watched only by their reachability are judged as before.
- "Battery level missing" goes away when the battery entity is disabled or removed (#12). A device on a wall adapter that still has a battery entity without a value (a water valve with an optional backup battery) showed the finding for good, also after that entity was disabled in Home Assistant.
- "Battery replaced, waiting for the first report" no longer stays for a device that has nothing to report (#13). A thermostat valve that only has a "battery low" warning sensor and is listed as reachable by its cloud would have waited until the battery runs low again. Where silence is no finding (reachable through its integration, or a mains device that reports only on use), a recorded change no longer waits for a report. Devices that report by themselves wait as before.

## 26.12.1 – 2026-12-02

### Added
- Devices added by hand can show one of their sensors as their battery (#9). A Tibber Pulse on two AA cells, for example, reports its battery only as a voltage, so Pulse did not find it as a battery device, and added by hand nothing showed its battery. Under **Device settings > Battery > Battery sensor** you can now choose a sensor of the device with the device class `voltage` or `battery`, or one without a device class whose unit is V or mV. Its value is only shown in the device and changes nothing: no battery status, no shopping list, no forecast and no battery change detection; whether the device is reachable decides as before. The choice follows the sensor when its entity ID changes. Choose "None" to go back.

## 26.11.12 – 2026-11-14

### Fixed
- A device you delete and pair again keeps its Pulse settings. Home Assistant brings a deleted device back with the same ID when it is paired again (Zigbee2MQTT or ZHA re-pair, an integration removed and set up again), but Pulse had already dropped its record a few seconds after the deletion: "Not monitored", important, battery type and count and partner were gone, and an ignored device started to notify again. Pulse now removes its entities at once as before, but keeps these settings for 30 days. Everything else starts over when the device comes back, as for a new device: its reports from before the deletion are not read back from the history, so the time in between never counts as silence.
- The status sensor no longer writes a new history row after nearly every report. Its `silent_since` attribute was the time of the last report while a device was in rhythm, so the state changed with every report, and Home Assistant's recorder stores a row for each change even for attributes it does not record. `silent_since` is now only set for a silence or an outage (not in rhythm and not for a low battery), and `typical_interval` is rounded to two significant digits. Use `sensor.<device>_pulse_last_report` for the time of the last report.
- `pulse.ignore`, `pulse.send_test` and `pulse.send_summary` now need an admin, like the same switches in the panel. A read only user could ignore a device through the action. Automations and scripts are not affected. `pulse.mark_replaced` and `pulse.snooze` stay open to everyone, like the actions in the notification.
- Overview: with devices that need you, "And N more" now counts the same devices as the headline (it said "6 devices need you", named two and then "And 7 more").
- Overview: when a cloud does not answer, the headline no longer says all devices are in rhythm next to the cloud notice, and no longer adds "All report as usual".
- Cloud names keep their spelling in the cloud notice (myStrom instead of MyStrom).
- "Yesterday" means the previous calendar day: a report 30 hours ago at 5 am reads "2 days ago", and 59 minutes 50 seconds no longer read "60 min ago".
- Lists keep each row with its device when a new state arrives. A device menu that was open while the list reordered could act on another device.
- The Zigbee2MQTT base topic field under Settings, Advanced no longer jumps back while you type.
- Turning off the last person for "When someone comes home" now turns the option off instead of leaving it on without anyone.
- A partner that is no longer monitored shows its name in the device settings instead of its device ID.
- Rooms in "In rhythm" fold from 12 devices on, as intended (it was 13).
- Screen readers read the chosen value of a picker ("Partner: Hallway motion"), not only its name.

### Changed
- Less work in the background, noticeable with many devices: the rhythm of a device that reports often is relearned when enough changed (or 15 minutes later), not on every report; the "no data" spans of the first week after setup are no longer merged from all reports every minute; the rhythm bars in the panel only redraw when their windows change; cached panel states are limited to 8 languages.

## 26.11.11 – 2026-11-12

### Changed
- An ignored device no longer keeps its Pulse entities (#8). Ignoring a device in the panel, with the `pulse.ignore` action or with the `pulse_ignore` label on the device or one of its own entities now removes its Pulse status, problem and last report entities at once, instead of leaving them unavailable for good, where they showed up in every check for unavailable entities. Watched again, they come back with the same entity IDs, and "last report" stays off if it was off. The device's history in Pulse is kept. Only a `pulse_ignore` label on one of the Pulse entities themselves keeps them (shown as unavailable), because removing them would also remove the label.

## 26.11.10 – 2026-11-11

### Fixed
- A Bluetooth device no longer looks alive after every Home Assistant restart (#5). When Home Assistant starts, its Bluetooth integration hands the last advertisement it remembers to every integration that registers (BTHome, Xiaomi BLE and others), and the entities write the same values again although the device sent nothing. Pulse counted that as a report, so a thermometer with an empty battery showed "just reported" after each restart. Now a value reported again unchanged in the first 5 minutes after Home Assistant starts is no sign of life, for every integration. A changed value still counts at once, and battery change detection is unchanged. (Also in 26.11.10-beta.1.)

## 26.11.9 – 2026-11-10

### Changed
- The diagnostics download now shows where a device's reports come from (#5). Per device it lists the times of the reports of the last 48 hours, for the latest ones the kind of entity (for example `sensor/temperature`) and whether the value changed or the same value was reported again, how many reports came from which kind of entity since Home Assistant started, which kinds of entities count as a sign of life, and when the battery entity last changed and was last reported. Home Assistant's history only shows changes, so a device can still report while its battery value stays the same. Device and entity names stay out of the download as before. The sources are kept in memory only, so they start empty after an update or restart.

## 26.11.8 – 2026-11-07

### Fixed
- Battery change detection rebuilt (#5). 26.11.6 and 26.11.7 tried to confirm a battery change, and a big fall, by the next report alone. That cannot work for every device: Bluetooth sensors such as the Shelly BLU H&T send single outliers (15 % between readings of 70 %), a value repeated by the integration looked like a confirmation, and after being unavailable a Zigbee2MQTT device first shows an old stored value and the real one about a minute later (or the other way round). Each of these could still end in a false "New battery", or a real change was missed. Pulse now keeps a short history of the battery level and voltage per device and replaces the pair confirmation of 26.11.6/26.11.7:
  - A change needs one step up of at least 25 points (or 150 mV and 15 %) from a low level that lasted at least an hour. The low level is the median of the last readings, so a single outlier is never the "before" value. Charging up in small steps never counts.
  - The new value has to be clearly above everything of the last three days (5 points or 50 mV). Coming back to a level the device already had, after a cold night, a defrost or a charge, is no new battery. In the first day after installing or updating Pulse no change is detected automatically.
  - The new level has to hold for 6 hours without a report against it, confirmed by a later report or by time alone (devices that only report on change are detected too). A single report back down during that time is taken as an outlier; only staying down drops the change.
  - A device that was silent or unavailable for days with a flat battery is compared with the last level Pulse knew, so the swap is detected after any length of silence. Bluetooth sensors that advertise every few seconds are stored as one value per minute.
  - The values in the first 3 minutes after "unavailable" are provisional: a stored old value followed by the real one is ignored. A battery swapped while the device was unavailable is detected with the next real report after those minutes, or after a calm day without another dropout.
  - The change is recorded at the time of the step, not of the confirmation, so the forecast and "New battery" start at the right time.
  - Level and voltage of one device, and a change you already marked by hand (within three days), count as one change. If you undo a mark, a real change that was taken for it counts after all.
  - In the first minutes after Home Assistant starts nothing is confirmed, but a battery changed while Home Assistant was off is still detected once it has run for a while.
- Pulse's stored data gets the new history; the battery values Pulse already knew are its first entries. Older versions (26.11.5 to 26.11.7) can still read the stored data.

## 26.11.7 – 2026-11-07

### Fixed
- 26.11.6 could miss a real battery change, and keep an old battery level as reference, on devices that report level and voltage in the same message (Zigbee2MQTT, ZHA and many others). Both shared one pending value, so the one that did not fall cleared the other's pending fall in every message. Now level and voltage each keep their own pending jump and fall, and one never clears the other's. This also fixes an older case where a voltage report cleared a pending level jump, so a new battery whose voltage rose by less than 15 % was not detected.
- A fall now only counts as confirmed when the next low report is close to the first one (within 10 points or 75 mV). Two different outliers in a row (15 %, then 45 %) no longer become the reference. In the first minutes after Home Assistant starts, a fall never becomes the reference, so an outlier from before the restart cannot come back as a "new battery" (#5).

## 26.11.6 – 2026-11-07

### Fixed
- A single battery report far below the usual level no longer leads to "New battery" when the next report is back to normal (#5). Some sensors, for example Shelly BLU H&T, report a level that wobbles between 60 and 75 % and now and then send one outlier of 15 %. Pulse took a fall at once as the new reference, so the return to 70 % looked like a battery change. Now a fall as big as a battery change (25 points, or 150 mV and 15 % of the voltage) only becomes the reference once a later report confirms it, also when the same value is reported again. A single outlier is dropped; a real fast fall followed by a new battery is still detected.

## 26.11.5 – 2026-11-05

### Fixed
- Renaming a device or changing an entity's settings in Home Assistant (name, icon, area, aliases, unit, entity ID) no longer counts as a report of the device. Home Assistant rewrites the entities' states right after such a change, and Pulse took that for a sign of life: a sensor that had been silent for five days showed "just now" after it was renamed, also after the next restart, because the recorder keeps the rewritten row. Pulse now remembers when each watched entity's registry entry (or its device's name) changed, for the last 10 days, and ignores what the entity writes in the 2 seconds after, live and when it reads the history after a restart. This also covers devices that send every report as a new state (Z-Wave, ESPHome, MQTT with `force_update`), a new unit (Home Assistant converts the value, live this even counted as an action), several changes in a row and a restart right after renaming. Pulse remembers these changes for every entity with a device, so a device added by hand (or watched later for another reason) does not count a rename from before, and changes made while Home Assistant is still starting count as well, as soon as Pulse is loaded. After a new entity ID, the first row of the re-added entity is ignored even if it comes a few seconds late (slow hosts, many renames at once). Changes made while Pulse was not running are not known; going back to an older version and updating again forgets the remembered changes, so renames from the last 10 days count once more after that.
- A mains device that suddenly drops out much more often than before is no longer taken for one that is often switched off. Pulse learns that a device which goes unavailable by itself again and again (a TV in standby, a lamp behind a wall switch) is off by habit, and then only keeps an eye on an outage. A smart plug that had been reliable for weeks and then lost its connection 15 times in six days was learned the same way, so its next outage was never reported. Now Pulse compares the last 7 days with the 7 days before: with at least 5 outages and twice as many as before, the device is getting worse, not off by habit. It shows "Keeps dropping out" (check) while it is back, and an outage counts like any device's again: check after 20 minutes, failed with a notification after two hours. A device Pulse has watched for less than eight days is not compared yet. Shared outages of the whole Thread or Zigbee network (every device at once, two or three times a week) stay below the threshold. (Also in 26.11.5-beta.1.)

## 26.11.4 – 2026-11-02

### Fixed
- Pulse now removes its own entities (problem, status, last report) when a device has no entities of its own left, for example after deleting it in Zigbee2MQTT. Before, they stayed behind as "unavailable", and the empty device could not go away either, because Home Assistant's MQTT integration only removes a device once no entities are attached to it, Pulse's included. Pulse keeps the shortened record; if the device comes back, its entities return with the same IDs. Leftovers from earlier versions are cleaned up an hour after Pulse starts. The empty device itself stays in Home Assistant until you delete it.
- Pulse now waits an hour before it cleans up a device that is still in Home Assistant but no longer monitored, because Zigbee2MQTT (renaming a device with new entity IDs) and ESPHome briefly remove and recreate all entities of a device. Before, such a moment could cost a device its Pulse entities and most of its learned reports. Changes you make yourself (Mains devices beta, devices added by hand) still apply at once to the devices they concern. A disabled device keeps its (disabled) Pulse entities, so they come back enabled with the device.

## 26.11.3 – 2026-11-02

### Added
- **Remind later for longer** (#7). "Remind later" in the device sheet and in the device menu now offers tomorrow, in a week or in a month instead of only tomorrow. Notifications get a second action "Remind in a week" next to "Remind tomorrow" (three actions with "Battery replaced", the most Android shows). The `pulse.snooze` action already took up to a year. "New in Pulse" says so.

## 26.11.2 – 2026-11-02

### Fixed
- Setup no longer stops at the first step with "Unknown error" when an integration registers device identifiers with more than two parts, as the core HVV Departures integration does (#6). Pulse only reads the first two parts and leaves such devices alone.

## 26.11.1 – 2026-11-01

### Added
- **Choose when an unreachable important device is reported** (#4). Under *Settings → Special cases* you set how long an important device may be unreachable before Pulse says *Check*: 2, 5, 10 or 20 minutes (default 10, as before). *Failed* stays at one hour, other devices keep 20 minutes and two hours. "New in Pulse" says so.
- The status sensor has a new attribute `problem_since`: since when Pulse reports the current problem (status and reason), kept across restarts, empty without a problem. `silent_since` stays the start of the silence or outage. Dashboards use it as the time of the notice; Casora's bell (26.11.2) shows a Pulse notice as new even when the outage began before the bell was last opened.

## 26.10.16 – 2026-10-31

### Added
- **More devices found by themselves** (follow-up to #2). Voice assistants of local hardware (ESPHome, for example the Home Assistant Voice PE) are watched as mains-powered devices: their media player decides whether they are there, playing, idle or off is fine. Media players of cloud integrations and battery devices with a media player stay out as before. SMLIGHT coordinators (SLZB) are watched as local hardware. "New in Pulse" says so.

### Fixed
- Connectivity sensors that only tell which link a device uses (Ethernet, Wi-Fi, WLAN, VPN) no longer decide whether it is reachable, for found and added devices alike. An SMLIGHT coordinator on Wi-Fi has its Ethernet sensor off and stayed "not reachable".

## 26.10.15 – 2026-10-31

### Added
- **Add any device by hand** (#2). Under *Settings → Added by hand → Add device* you pick a device Pulse does not watch by itself: a camera, an Echo or HomePod, a TV, a robot vacuum, a NAS or any other network device. Pulse then tells you when it is no longer reachable. What decides: a connectivity sensor of the device (not a "mop attached" or "cloud" link) or a router's device tracker (UniFi, FRITZ!Box, Nmap; `not_home` = offline, a GPS tracker's only means away), otherwise its camera, media player, vacuum, mower or alarm panel, else its lamp, plug or remote, else all its entities, and only when all of them are unavailable at the same time. Playing, idle or off is no outage. Silence only counts for devices that usually report regularly, cloud devices keep their calmer rules, the battery of such a device is ignored (a charging vacuum is no battery change), and ignoring (switch or `pulse_ignore` label) works as for every device. It works whether or not mains-powered devices are watched, and a newly added device learns its rhythm and past outages from the recorder right away. The minus button in the same list removes it again, its Pulse entities go with it. "New in Pulse" says so.

### Fixed
- Ready for Home Assistant 2026.11: some integrations (Tuya, Z-Wave, ESPHome, MQTT, Reolink dual-lens cameras) now file a device's channels, endpoints or lenses as *child devices*. Pulse counts the entities of child devices for their parent device again, so a sensor keeps its contact or button as an action, a power strip keeps its sockets in the mains beta, and labels on a child device apply to the device. Child devices never show up as devices of their own. Nothing changes for older Home Assistant versions.
- Connectivity sensors that say nothing about a device being reachable (a Shelly's cloud link, a router's WAN or internet, a mop attached) no longer decide whether an automatically found device is reachable. A Shelly with its cloud switched off stays fine, and a router counts as gone only when it is offline, not when the internet is down.

## 26.10.14 – 2026-10-26

### Fixed
- An unreachable device that is also silent showed *silent* as its reason. Being unreachable explains the silence, so at the same level Pulse now says *unreachable*; a worse silence still wins.
- Device icons come from what a device is: Pulse looks at its regular entities first and at diagnostic or settings entities only if nothing else fits. An ESPHome camera no longer gets a thermometer from its chip temperature sensor, a smoke detector whose smoke sensor is filed under diagnostics keeps its icon. Cameras get a camera icon, room thermostats a radiator.

## 26.10.13 – 2026-10-26

### Fixed
- 26.10.12 could drop days of real reports of a mains-powered device and show it as *Silent for 10 days* for a moment after a restart. It took one entity that is often unavailable on its own (a camera's siren, whose normal state is "unknown") for the whole device, and did not count "unknown" as being there. Now only "unavailable" means gone, and a device counts as gone only while all of its deciding entities (lamp, plug, siren …) are unavailable at the same time. Stored reports are removed only for such outages of the whole device. The dropped reports come back from the recorder on the next start.

## 26.10.12 – 2026-10-26

### Changed
- The room next to a device name is right-aligned against the rhythm bar, so names and rooms each form a clean column. On phones it stays below the name.

### Fixed
- While a mains-powered device itself is unreachable, what its other entities still report is no longer counted as a sign of life. Some integrations rewrite every entity on each poll, also when the lamp is gone (Govee's "connection mode" diagnostic sensor), which drew a healthy-looking rhythm bar through the outage. On start Pulse also removes such reports it had already stored for outages it finds in the recorder. This is a general rule, not a list of integrations: a lamp that works keeps all its reports.

## 26.10.11 – 2026-10-26

### Fixed
- An unreachable device showed the time of its last report instead of when it went: a Govee lamp gone for five days read *Failed · 2 min ago*, because its diagnostic sensors keep reporting on every cloud poll. Row time, rhythm bar ("Unreachable for 5 days", the bar stops where the outage began) and the device headline now start at the outage. The status sensor's `silent_since` is the start of the outage for unreachable devices (dashboards like Casora show the right time), and the new attribute `unavailable_since` has it on its own.

## 26.10.10 – 2026-10-26

### Fixed
- A battery device that was already unreachable before Home Assistant restarted (a Matter leak sensor, a lock, a Zigbee sensor with availability on) counted as unreachable only since the restart, as mains-powered devices did before 26.10.9. Pulse now takes the real start from the recorder for every device that is unreachable at start, also when Zigbee2MQTT reports it offline only after the history was read. Most battery devices were already caught by their silence; this matters for devices without a learned rhythm and for the reason shown ("unreachable" instead of "silent").

## 26.10.9 – 2026-10-26

### Changed
- **Watching mains-powered devices is on by default**, also in existing installations (once, with the update). Switch it off under *Settings*; it then stays off. "New in Pulse" says so.
- **Mains-powered devices from any integration.** Besides every device of the local integrations as before (Zigbee, Matter, ESPHome, Shelly …), Pulse now watches every device without a battery whose own integration gives it a lamp, plug, switch, cover, fan, thermostat, valve or lock (Govee cloud, Bluetooth aquarium lamps, Tuya local, VeSync …). Helpers on top of a device (template, group, powercalc, switch_as_x …) and service devices don't count; a helper's entities no longer decide which integration a device belongs to.
- **Learned availability.** Pulse remembers when a mains device went unavailable by itself and came back (live and from the recorder; outages that begin at a Home Assistant start, while integrations are still loading, don't count). With at least three such outages of 20 minutes or more in two weeks, being gone is that device's habit: *Watch* ("Normal for this device, it is often off or in standby"), no notification. Only when it stays away for more than twice its longest outage (at least a day) does it become *Check*. Replayed on a real home's last ten days: a Bluetooth aquarium lamp went from 5 alarms to 0, a camera from 11 to 3.

- **Own tab for settings.** *Notifications* is only about notifications now; watching mains-powered devices and the Zigbee2MQTT options moved to a new *Settings* tab. On a narrow phone the tab bar scrolls sideways instead of overflowing.
- **Rooms stand out.** In the overview and the device list, room headers are their own band with a count, no longer looking like a device row; devices under a room header no longer repeat the room name.

### Fixed
- An offline Govee lamp was never reported. Pulse did not know the Govee cloud integration, and a mains device only counted as unreachable when all of its entities were: diagnostic sensors that keep reporting (Govee's "last update" on every cloud poll) and a connectivity sensor that stays "on" kept it "reachable" forever. Now the lamp or plug itself decides (not its diagnostic sensors or config switches).
- A device that was already unreachable before Home Assistant restarted counted as unreachable only since the restart and showed *In rhythm* for the first 20 minutes. Pulse now takes the real start from the recorder, so a lamp gone for days is *Failed* right after the restart.

## 26.10.8 – 2026-10-19

### Added
- Home Assistant labels `pulse_important` and `pulse_ignore` on a device or one of its entities mark it important or ignored, without opening the panel. A label wins over the panel switch (shown as "Set by the Home Assistant label …"); `pulse_ignore` wins over `pulse_important`.
- Action `pulse.send_summary` sends the daily summary right away (response `sent`), e.g. from a button or a "good morning" automation.
- **Beta: mains-powered devices.** A switch under *Notifications → Beta* (off by default) lets Pulse also watch devices without a battery from local integrations (Zigbee via ZHA or Zigbee2MQTT, Z-Wave, Matter, Hue, deCONZ, ESPHome, Shelly, Tasmota, TP-Link, WLED and others). Mains-powered devices hang too: Pulse reports one that is no longer reachable, and one that usually reports regularly (e.g. a plug with a power meter) but went silent. A lamp or plug that only reports when used is *OK* while it is reachable. Turning the switch off removes them again.
- **Own notification texts.** Under *Notifications → Texts* each kind of notification about one device (Failed, Check, Battery, Back again) gets its own title and text, starting from Pulse's sentence. Placeholders `{name}`, `{area}`, `{reason}`, `{model}`, `{manufacturer}`, `{integration}`, with a live preview on one of your devices. Empty values disappear together with their " · " separator.
- **Five languages.** Panel, notifications, reasons and the integration's texts in English, German, French, Spanish and Dutch. Pulse follows the language of your profile (panel) and of Home Assistant (notifications).

### Changed
- **Less strict at night.** Pulse now also learns each device's daily pause: the longest gap that comes back on most days (at least three days of data). A sensor that reports every ten minutes by day but not at all at night (a light sensor in the dark, a presence sensor in an empty room) no longer becomes *Watch*, *Check* or even *Failed* every night; its limits start from that pause. A device that stays silent much longer than its usual pause is still reported. Replayed on a real home's last five days: the nightly false alarms of a Matter motion sensor (5× *Failed*, 6× *Check*) and the hourly *Watch* flicker of several sensors are gone, real outages remain.
- Notifications about a single device start with its room (e.g. "Kitchen · Silent for 7 hours …"), unless the device name already contains it. Helps when several rooms have a device with the same name.

## 26.10.7 – 2026-10-18

### Changed
- Reachable devices that report on their own all the time (longest normal gap up to three hours, e.g. a Matter presence sensor or a Netatmo outdoor module) are judged by silence again. If such a device stays silent much longer than usual while the integration still reports it reachable, Pulse shows *Check* ("still on the air, but no values"), never *Failed*. Reachable devices that only report on events (leak sensor, lock, window contact, rain gauge) stay *OK* as in 26.10.6.

## 26.10.6 – 2026-10-18

### Changed
- Devices that their integration reports as reachable (Matter, cloud connectivity sensor) are never judged by silence anymore, not even after a week. A leak sensor without water has nothing to report, so 26.10.5's *Watch* ("not used") after seven days was wrong. Such devices are *OK*, also before Pulse has learned a rhythm; an outage still shows as unreachable.

## 26.10.5 – 2026-10-18

### Changed
- Devices whose integration knows if they are reachable (Matter devices and cloud devices with a connectivity sensor, e.g. Netatmo) are no longer judged by silence. A lock that is only used now and then, or a rain gauge on a dry day, stays *OK* as long as the integration reports it reachable; after a week without use it becomes *Watch* ("not used"). When the integration loses the device, Pulse reports it as unreachable as before.
- The device sheet grows smoothly when *Settings* are opened (where the browser supports it), scrolls them into view and may be taller on large screens.
- Devices without a learned rhythm (they only report on actions) become *Watch* after two days of silence and *Check* only after a week. They no longer show up in the daily summary after two quiet days; the README and the panel's learning hint say so.
- `sensor.<device>_pulse_last_report` is disabled by default: every report would be a recorder row. Enable it in the entity settings if an automation needs it.
- Stored data is written far less often: the uptime stamp is saved every five minutes instead of every minute, new reports wait ten minutes, settings and actions one minute. Stopping still saves immediately.
- Non-admin users no longer receive notification recipients or persons in the panel's live data.
- The diagnostics download no longer contains device IDs of partners or dismissed partner suggestions.
- `pulse.snooze` accepts up to 8760 hours (one year) in the actions UI as well, matching the service schema.
- Log messages are in English.

### Fixed
- After every Home Assistant restart, the state rows HA rewrites on start were read back from the recorder as reports, so a silent device looked alive again ("last report" at the restart time). They are ignored now, and stored ones are removed once.
- Cloud devices still carried the reports of every cloud poll from before 1.1, so Pulse expected a report every few minutes (a Netatmo rain gauge went to *Watch* within an hour without rain). Their reports are rebuilt once from real value changes.
- `pulse_device_status_changed` fired for the first evaluation after a start when the recorder history changed the verdict.
- A battery or "battery low" entity provided by another integration (for example a template sensor) counted as a sign of life.
- Undoing an automatically detected battery change did not remove the report that had been inserted with it.
- Registry changes of Pulse's own entities and cosmetic entity changes no longer trigger a device rediscovery.

### Development
- CI: HACS validation runs on push and weekly, actions in the issue triage are pinned to commits, translations are checked for completeness, and a weekly job tests against the latest Home Assistant. Issue form for bug reports. Panel component tests with happy-dom.

## 26.10.4 – 2026-10-16

### New version numbers
- From now on Pulse uses calendar versions: **year.month.release of that month**. `26.10.4` is the fourth Pulse
  release in October 2026; the next month starts again at `.1` (e.g. `26.11.1`).
- The jump from `1.1.0` to `26.10.4` is intended. Home Assistant and HACS see `26.10.4` as newer than every `1.x`,
  so the update is offered as usual.
- The "What's new" sheet explains the new numbers once.

## 1.1.0 – 2026-10-16

### New
- **Battery forecast:** Pulse estimates how long a battery will last ("about 2–5 months") from Home Assistant's long-term statistics. Devices with coarse or unreliable levels honestly show no forecast. The battery card lists what is due in the next eight weeks.
- **"Radio, but no values":** with Zigbee2MQTT's health check (enabled only after you confirm in the panel), Pulse notices devices that still talk to the network but no longer send readings.
- **Missing battery entity:** a device whose battery sensor has been unavailable for a day while it keeps reporting gets its own reason.
- **Cloud outages:** when several devices of a cloud integration (e.g. Netatmo, Ring) go quiet together, Pulse sends one calm message instead of an alarm per device. A cloud's polling is no longer taken as a sign of life.
- **Partner suggestions:** Pulse suggests devices that are regularly active together; accept or dismiss them in the device sheet.

### Fixed
- A grouped notification was queued again every minute during quiet hours.
- Stored data was only written at shutdown while devices kept reporting.
- After a longer Home Assistant downtime all devices were reported as failed. The time Home Assistant was off no longer counts as silence.
- Zigbee2MQTT replays after a restart arrived later than expected and counted as signs of life, hiding real failures.
- A single Zigbee2MQTT message with battery and voltage could be taken as a battery change.
- A device's own "battery low" sensor now wins over a contradicting percentage.
- Devices no longer monitored keep no orphaned Pulse entities.
- Headline, rhythm bar and reason now agree on when a silence started; a single stray report after a long silence no longer counts as recovery, a real action does.
- Less work in the event loop with many or chatty devices.

### Panel
- The headline puts problems first ("3 devices need you") and only glows when everything is in rhythm.
- Times older than five days show a date; important devices carry a star and can be marked from the menu.
- "Battery replaced" is the main action only when the battery is the likely cause; clearer, consistent wording; better phone layout; empty and connection-lost states keep the last view.

## 1.0.1 – 2026-10-13

Checked against the Home Assistant Integration Quality Scale (self-assessed: Platinum, see
`custom_components/pulse/quality_scale.yaml`).

- **Download diagnostics** under *Settings → Devices & services → Pulse*: the state of every monitored device,
  Zigbee2MQTT and the settings, without device names, recipients or persons.
- README: known limitations, troubleshooting and removal.
- Platforms declare `PARALLEL_UPDATES`; type checking is now `mypy --strict`.

## 1.0.0 – 2026-10-08

First version: passive monitoring of battery devices, rhythm learning from history, Zigbee2MQTT signs of life,
cross-checks, battery change detection, configurable notifications, repairs, panel.

- A notification that was recorded as sent but never delivered (restart during quiet hours) is sent again
  after the quiet hours. A device that recovered while Home Assistant was off is reported again when it fails next.
- When three or more devices go silent in the same minute (hub or bridge down), Pulse sends one message instead of
  one per device, and never a critical one.
- The daily summary catches up when Home Assistant was down at summary time (up to two hours late) and survives a
  restart while it is waiting for quiet hours or someone coming home.
- Zigbee2MQTT is retried every five minutes when the MQTT broker was not ready at startup.
- Devices that only report "battery low" as on or off no longer get an invented percentage; they become *Check*
  with their own reason (`battery_low_flag`).
- The panel shows reasons in the user's language, not the server's, and follows the time format from the user's
  profile (12 h or 24 h).
- `pulse.snooze` rejects more than a year; removing the integration deletes its stored data; reading history no
  longer blocks the event loop for chatty devices.
- Battery change detection only from real reports: no more false “battery replaced” after a Home Assistant or
  Zigbee2MQTT restart (stricter voltage rule, confirmation by the next report, re-joins only after real silence).
  Change notifications only when the change fixed something; bursts are bundled or dropped.
- Sound bar accessories (e.g. battery rear speakers) are no longer monitored.
- A device that disappears for good (e.g. its integration was replaced) takes its Pulse entities and stored data
  with it, so a successor device gets the old entity IDs instead of `_2`.
- Times without data (Home Assistant not running) are hatched instead of looking like silence.
- “Battery replaced” from a notification no longer triggers the same alert again right away: silence is counted
  from the replacement.
- Zigbee2MQTT: a stale `last_seen` in payloads (option switched off) is ignored, friendly names with `/` work,
  and the base topic can be changed in the panel.
- Quiet hours: only the latest waiting notification per device is delivered; a device that failed and recovered
  during the night sends nothing.
- The daily summary is not sent twice after a restart; “due soon” uses the current battery level.
- Voltages reported in volts (e.g. ZHA) are converted to mV for display and change detection.
- Heartbeat calendar rows follow real calendar days (daylight saving time).
- Changing reasons are no longer written to the recorder every minute; history is read in small batches at startup.
- After *Battery replaced* the device shows “waiting for the first report”; *Undo* no longer re-sends the alert.
- Important devices send *Check* right away; critical alerts only when an important device fails; Android gets
  high priority and the alarm channel.
- The daily summary respects quiet hours and “only when someone is home” and mentions how many more devices need a look.
- “Only when someone is home” accepts several people.
- Attributes and events carry `reason_key`, `silent_since` and `device_id` for automations; entities are only
  written when something changed.
- The panel can be opened by every user (read only for non-admins), so tapping a notification works for everyone.
- Rhythm learning is cached, very chatty devices are thinned to one report per 2 minutes so 7 days fit.
- Reloading Pulse while it is still starting no longer leaves a second watcher behind.
- README: installation, how Pulse decides, notifications, Zigbee2MQTT, entities, events and an example automation.
