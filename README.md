<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-title-dark.webp" />
  <img src="docs/images/readme-title-light.webp" alt="Pulse: notices when battery sensors go quiet. Listens, never polls. No battery wasted. In the Marketplace." />
</picture>

[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FSH1FT-W%2Fpulse%2Fmain%2Fcustom_components%2Fpulse%2Fmanifest.json&query=%24.version&label=version&style=flat-square&color=6D5DFC&labelColor=0E0D14)](https://github.com/SH1FT-W/pulse/releases/latest)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.9%2B-6D5DFC?style=flat-square&labelColor=0E0D14&logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![Marketplace](https://img.shields.io/badge/Marketplace-default-6D5DFC?style=flat-square&labelColor=0E0D14)](https://hacs.xyz)

<a href="https://sh1ft-w.github.io/pulse"><b>Website</b></a>&emsp;<a href="#get-started">Get started</a>&emsp;<a href="#notifications">Notifications</a>&emsp;<a href="#entities-events-and-actions">Entities</a>&emsp;<a href="CHANGELOG.md">Changelog</a>

</div>

<br/>

When a sensor dies, Home Assistant keeps showing the last state it heard: the door stays "closed", the battery stays at 94 %. Pulse looks at **how often each device talks**, learns its rhythm and tells you when one goes quiet, before an automation misfires. It reads 10 days of recorder history on the first start, so there is no learning week.

Pulse only listens. It never asks a device anything, so it costs no battery and no airtime. It notices that a device stopped talking, not that what it says is wrong: a sensor that keeps reporting the same wrong value counts as alive.

## When Pulse speaks up

| Status | Normal device | Important device (lock, leak, smoke, gas) |
|:--|:--|:--|
| **Good** | Reporting as usual | Reporting as usual |
| **Watch** | Silent for 2.5 × its typical gap (at least 45 min), or battery at 20 % or less | Silent for 2 × (at least 30 min) |
| **Check** | Silent for 4 × (at least 2 h), unreachable for 20 min, or battery at 10 % or less | Silent for 3 × (at least 1 h), unreachable for 10 min (2 to 20 min, you choose) |
| **Failed** | Silent for 8 × (at least 6 h), or unreachable for 2 h | Silent for 5 × (at least 3 h), or unreachable for 1 h |

Every status comes with a reason in plain words: *Silent for 5 days. Usually reports every 30 minutes.* Pulse needs about seven reports to know a rhythm; until then a device is *Learning*. **Why this status?** in the device detail shows how Pulse got there: what it listens to, which integration or sensor says the device is reachable, and whether silence counts for it. Failed devices also show up under **Settings > Repairs** and disappear on their own when they report again.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/overview-dark.png" />
  <img src="docs/images/overview-light.png" alt="The Pulse overview: the headline 3 devices need you, 9 of 12 in rhythm, the day with the summary at 18:00 and quiet hours, and the three failed devices with their rhythm strips over 7 days, where the silent stretches are red dashed lines." />
</picture>
</p>

**New in 26.12:** a battery stock with a shopping list, a dashboard card, sorting and filtering in the device list, pausing until a date, and devices that are reachable but have nothing to say no longer look dead. Every change is in the [changelog](CHANGELOG.md).

<a id="get-started"></a><a id="install"></a><a id="set-up"></a>
## Get started

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=SH1FT-W&repository=pulse&category=integration)

Pulse needs Home Assistant 2026.9 or newer and nothing else. The Companion app (notifications), Zigbee2MQTT (signs of life) and the recorder (history and forecasts) are optional.

1. **Install it.** Search for **Pulse** under **Settings > Marketplace** (called HACS before Home Assistant 2026.11), download it and restart Home Assistant.
2. **Add the integration.** **Settings > Devices & services > Add integration > Pulse**. One click, Pulse finds your devices itself.
3. **Open Pulse in the sidebar.** The welcome sheet offers one switch for Zigbee signs of life (see [Zigbee2MQTT](#zigbee2mqtt)). Admins can change everything, other users see the panel read only.
4. **Mark what matters.** A star makes a device important (tighter limits, see above). Ignore what you never want to hear about. The **Devices** tab groups, sorts and filters the list (area, status, battery type, manufacturer, model and more, all combined) and marks several devices as important or ignored at once.
5. **Send a test notification** under **Notifications** and check the recipients.

Which devices Pulse watches:

- **Battery devices:** every device with a battery sensor (`device_class: battery`), also one that only reports "battery low". Phones, tablets, vacuums, mowers and devices with power or energy sensors are skipped on purpose.
- **Mains-powered devices** (on by default, **Settings > Watch mains-powered devices**): every device of a local integration (ZHA, Zigbee2MQTT, Z-Wave, Matter, ESPHome, Shelly, Hue, TP-Link, WLED and a few more), and from any other integration every device with a lamp, plug, switch, cover, fan, thermostat, valve or lock. Pulse reports one that is no longer reachable, or one that usually reports regularly and goes silent. A device that is often gone by itself (a console in standby) learns that as its habit: *Watch* without a notification, until it stays away for more than twice its longest outage.
- **Anything else by hand** under **Settings > Added by hand > Add device**: cameras, speakers, TVs, robot vacuums, a NAS. A connectivity sensor or a router's device tracker (UniFi, FRITZ!Box, Nmap) decides whether it is there, otherwise its main entities, and it is gone only while all of them are unavailable.
  - **Its battery:** a device added by hand that reports its battery only as a voltage (a Tibber Pulse on two AA cells) or as a percentage Pulse skips on purpose: open it, **Device settings > Battery > Battery sensor**. Offered are its sensors with the device class `voltage` or `battery`, and sensors without a device class whose unit is V or mV. The value is only shown in the device and changes nothing: no battery status, no shopping list, no forecast, no battery change detection.

Pulse speaks English, German, French, Spanish, Dutch, Italian, Polish and Portuguese.

<details>
<summary>Install by hand</summary>

1. Download the [latest release](https://github.com/SH1FT-W/pulse/releases/latest).
2. Copy `custom_components/pulse` into `/config/custom_components/` and restart Home Assistant.

</details>

<a id="notifications"></a>
## Notifications

Through the Companion app (`notify.mobile_app_*`). New phones are added automatically as long as you don't change the recipient list.

**Pause for maintenance.** Rebuilding the Zigbee network, moving the router or on holiday with the power off? Pause Pulse in the ⋮ menu (1 hour, 4 hours, until a date up to 30 days ahead, or until you resume) or with `pulse.pause`. While paused nothing is sent, critical alerts neither, and the time does not count as silence. Messages held back go out afterwards, unless the device is fine again. A device that has not reported since the pause waits for its next report, like after a restart. After a pause of a day or more you get a note that Pulse is watching again, and a pause without an end reminds you once a week.

**Holiday home or garden shed?** Under **Settings > Seasonal areas** a whole area can be seasonal: when its devices go quiet, Pulse asks whether they are off for the season instead of reporting them as failed, like with a seasonal label.

**Telegram, Discord, mail or a group?** Every notify service and notify entity in Home Assistant shows up under **Notifications > Recipients**. Switch it on there; Pulse never turns these on by itself. They get title and text, the buttons and links stay on the phone. A notify group (Settings > Helpers > Group > Notify group) sends to several at once.

- **Failed, Check and Battery** each go right away, in a daily summary, or not at all. Important devices send Check right away.
- **Quiet hours and "only when someone is home".** Only the latest message per device is kept; a device that failed and recovered at night sends nothing.
- **Critical alerts** break through Do Not Disturb when an important device fails.
- **Buttons in the notification:** Battery replaced, Remind tomorrow, Remind in a week.
- **Battery stock.** Tap **Battery stock** in the overview and count your spare batteries per type, with a reserve if you like. Pulse takes them off with every battery change (and puts them back on Undo), the shopping list only shows what is missing, and you get one message when a type runs short. Tap the device count of a type to see where it is used. Rechargeable batteries (NiMH or built in, set in the device settings) are charged instead of bought and stay out of stock and shopping list.
- **Battery changes.** The device detail lists the recorded battery changes of a device. Tap an entry to correct its date or to delete it, for example a change recorded on the wrong day or only for testing. All other entries stay as they are.
- **One message for an outage.** Three or more devices silent in the same minute is a hub or bridge, not the batteries. The same for a cloud outage. The overview says so too when three or more devices of one integration went quiet within half an hour.
- **Weekly overview** (off by default, **Notifications > Times**): once a week at the summary time, how many devices are in rhythm, which need you, the battery changes of the week and what is due soon.

Under **Notifications > Texts** you can rewrite title and text of each kind, with a live preview and placeholders `{name}`, `{area}`, `{reason}`, `{model}`, `{manufacturer}`, `{integration}`.

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-screens-dark.webp" />
  <img src="docs/images/readme-screens-light.webp" alt="Left, the device sheet of a silent aquarium thermometer: Silent for 5 days, the menu Remind later open with tomorrow, in a week and in a month, and the heartbeat calendar with red dashed days. Right, the notification settings on a phone: times for the summary and quiet hours, and under Special cases the choice how long an important device may be unreachable, 2, 5, 10 or 20 minutes." />
</picture>
</p>

<a id="dashboard-card"></a>
## Dashboard card

Pulse brings its own card for any dashboard. Edit a dashboard, choose **Add card** and pick **Pulse**, then choose a variant in the card editor:

- **Tile**: one sentence and a heartbeat, "All in rhythm" or "3 devices need you".
- **Overview**: the headline of the Pulse panel, the devices that need you with their last 7 days, and the battery state.
- **Batteries**: what to buy and which batteries run out next.

You can limit a card to one area and choose how many devices it lists. Tap the card to open Pulse, or a device to open its details. In YAML: `type: custom:pulse-card` with `variant: tile`, `overview` or `batteries`, and optionally `area_id`, `rows` (1 to 10) and `show_watch: false`.

<a id="zigbee2mqtt"></a>
## Zigbee2MQTT

Many sensors only send when a value changes. With one switch Pulse turns on `last_seen` and availability in the Zigbee2MQTT bridge, so it also sees reports that changed nothing. A second switch turns on the health check of Zigbee2MQTT 2.x: Pulse then notices devices that still talk to the network but no longer send values (at most *Check*).

These bridge options are the only things Pulse ever writes, and only after you confirm them in the panel. With availability on, Home Assistant shows silent Zigbee devices as unavailable, and Zigbee2MQTT pings mains-powered routers.

<a id="entities-events-and-actions"></a>
## Entities, events and actions

Attached as diagnostic entities to the monitored device itself:

| Entity | Shows |
|:--|:--|
| `binary_sensor.<device>_pulse_problem` | On for Check or Failed. Attributes `status`, `reason_key` |
| `sensor.<device>_pulse_status` | `ok`, `learning`, `watch`, `check`, `failed`. Attributes `reason_key`, `silent_since` (start of a silence or outage, otherwise empty), `problem_since`, `typical_interval` (s, two significant digits), `critical`, `snoozed_until`, `battery_type` (e.g. "2× AAA"), `battery_kind`, `battery_replaced` (last change), `battery_until` (day the battery is expected to run low, from the forecast) |
| `sensor.<device>_pulse_last_report` | Time of the last report. Disabled by default (one recorder row per report) |
| `sensor.pulse_problems` | Number of problems, attribute `devices` with `device_id`, `name`, `status`, `reason_key`, `reason` |
| `sensor.pulse_monitored_devices` | Number of monitored devices |

<details>
<summary>Events, actions, labels and reason keys</summary>

- **Events:** `pulse_device_status_changed` (`device_id`, `name`, `status`, `previous`, `reason`, `reason_key`; not for the first evaluation after a start) and `pulse_battery_replaced` (`device_id`, `name`, `source`: `manual`, `auto` or `announce`).
- **Actions:** `pulse.mark_replaced`, `pulse.snooze` (`hours`, 0 cancels), `pulse.ignore`, `pulse.send_test`, `pulse.send_summary` (response `sent`), `pulse.pause` (`hours`, without it until resumed), `pulse.resume`, `pulse.set_stock` (`battery_type`, `count`, `minimum`) and `pulse.add_stock` (`battery_type`, `count`, negative takes out). `ignore`, `send_test`, `send_summary`, `pause`, `resume` and the stock actions need an admin, like the panel; automations and scripts can always call them.
- **Labels:** the Home Assistant label `pulse_important` or `pulse_ignore` on a device or one of its entities wins over the panel switch; `pulse_ignore` wins over `pulse_important`. Ignored devices have no Pulse entities; watched again, they get them back with the same entity IDs. A `pulse_ignore` label on one of the Pulse entities themselves keeps them, shown as unavailable.
- **`reason_key`:** `ok_rhythm`, `ok_reachable`, `learning`, `silent`, `silent_new`, `silent_strays`, `unavailable`, `partner`, `battery_low`, `battery_low_flag`, `battery_soon`, `battery_missing`, `radio_only`, `cloud_outage`, `startup_waiting`, `waiting_first`.

</details>

## Examples

Flash a light when a device fails, but not for a battery:

```yaml
triggers:
  - trigger: event
    event_type: pulse_device_status_changed
    event_data:
      status: failed
conditions:
  - condition: template
    value_template: "{{ not trigger.event.data.reason_key.startswith('battery') }}"
actions:
  - action: light.turn_on
    target:
      entity_id: light.hallway
    data:
      flash: long
```

## Your data

- **No cloud.** Pulse runs entirely inside Home Assistant: recorder, state changes, MQTT, Companion app. Nothing leaves your network.
- **Only listens.** It never causes radio traffic. The Zigbee2MQTT options are the only thing it writes, after you confirm.
- **Diagnostics without names.** The diagnostics download has the state of every monitored device, but no device names, recipients or persons.

## Good to know

- A device that only reports when something happens has no rhythm. It becomes *Watch* after two days without a report (no notification) and *Check* after a week.
- Devices added by hand only show whether they are there. A camera streaming a frozen picture looks fine.
- A voltage sensor without a device class and without a unit (V or mV) is not offered as a battery sensor: nothing tells it measures a battery. Its integration can usually be told the unit, or a template sensor with `device_class: voltage` on the same device works too.
- Notifications go to the Companion app and to every notify service you switch on under **Notifications > Recipients** (Telegram, mail, a notify group). For anything else, an Alexa announcement or a blinking light, use the `pulse_device_status_changed` event.
- **Battery Notes** can stay installed. Pulse takes over its battery types and counts once (**Settings > Battery Notes**) and can follow the changes you record there, but not the other way round. "Rechargeable" in Battery Notes becomes the kind "Built-in rechargeable"; a device you set to built-in or no battery keeps that and gets no type. Pulse warns by itself, so switch off the low battery warnings in Battery Notes if you don't want them twice.
- **Bluetooth devices** (SwitchBot, Shelly BLU, Xiaomi) are heard through Home Assistant's Bluetooth or a Bluetooth proxy. When one goes silent, check the distance to the nearest proxy as well as the battery.
- Forecasts need a battery level that falls in fine steps over at least two weeks. Coarse levels, NiMH rechargeables and "battery low" only devices get none, and the panel says why.
- Cloud integrations come from a fixed list (Netatmo, Ring, Nest, tado and others). For one that is not on it, switch on **Cloud device** in the device settings. Battery devices of Ring and Eufy start out as "built-in rechargeable".

<details>
<summary>Troubleshooting</summary>

- **A device is missing.** Check that it has an enabled battery entity and is not one of the skipped kinds. Any device except phones can be added by hand.
- **A device shows Failed although it works.** Open it in the panel; the reason says what Pulse saw. If it reports rarely, give it a few days, change whether it is important, or ignore it.
- **No notifications.** Use **Send test notification** (or `pulse.send_test`) and check recipients and levels.
- **Debug log:**

  ```yaml
  logger:
    logs:
      custom_components.pulse: debug
  ```

When you open an [issue](https://github.com/SH1FT-W/pulse/issues), attach the diagnostics (**Settings > Devices & services > Pulse > three dots > Download diagnostics**).

</details>

<details>
<summary>Remove</summary>

1. **Settings > Devices & services > Pulse > three dots > Delete**. This removes the panel, the Pulse entities, open repairs and the stored data (`.storage/pulse.devices`).
2. If you turned on Zigbee signs of life, `last_seen` and availability stay on in Zigbee2MQTT. Switch them off there under **Settings > Advanced** and **Settings > Availability** if you don't want them.
3. Remove Pulse in the Marketplace and restart Home Assistant.

</details>

<details>
<summary>How it decides</summary>

From the gaps between reports Pulse learns a typical gap and a longest normal gap per device, and a daily pause (a light sensor that is silent every night). The current silence is compared with them.

| Rule | What Pulse does |
|:--|:--|
| Restart echoes | Values Home Assistant or Zigbee2MQTT replay after a restart never count as a sign of life. Time Home Assistant was not running never counts as silence. |
| Recovery | After a long silence, one stray report is not enough. Two reports in the usual rhythm or a real action (a door opening) are. |
| Reachable devices | If the integration says a device is reachable (Matter, ZHA for battery devices, a cloud connectivity sensor), a device that only reports on events stays fine. |
| Cloud devices | Only a real change of value counts. Several devices of one cloud going quiet together is a cloud outage: *Watch* and one message. |
| Partners | Devices that fire together (a lock and its door contact) cross-check each other. Pulse suggests partners itself. |
| Battery | Changes are detected from a voltage or level jump or a Zigbee re-join. A device's own "battery low" sensor wins over its percentage. NiMH rechargeables get no percentage warning. The forecast comes from long-term statistics. A device that runs on USB or a wall adapter instead of batteries gets the kind "No battery" in its settings: Pulse keeps watching it and expects no battery level. |

</details>

<details>
<summary>Development</summary>

```bash
cd frontend && corepack yarn install && corepack yarn build   # panel, built into custom_components/pulse/www
python -m pytest -q                                          # needs pytest-homeassistant-custom-component
dev/deploy-test.sh                                           # copy into a Docker test instance
```

`dev/pulse_fake` simulates a Zigbee2MQTT bridge (with `last_seen`, availability, restart echoes and battery changes) plus a few non-MQTT devices. `dev/seed_store.py` writes ten days of history for them. Quality scale: platinum, [self-assessed](custom_components/pulse/quality_scale.yaml).

</details>

## License

[Apache 2.0](LICENSE). Copyright 2026 SH1FT-W.

<sub>Pulse is an independent project and is not affiliated with Home Assistant or Nabu Casa.</sub>

<br/>

<div align="center">
<a href="https://sh1ft-w.github.io"><img src="https://sh1ft-w.github.io/readme/footer.png" width="640" alt="All SH1FT-W projects"></a>
<br/>
<sub>More open source for Home Assistant and the Mac at <a href="https://sh1ft-w.github.io">sh1ft-w.github.io</a></sub>
<br/>
<sub>Like this project? <a href="https://buymeacoffee.com/sh1ft_w">Buy me a coffee</a></sub>
</div>
