"""Recipients beyond the companion app: other notify services and notify entities."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_mock_service


async def test_other_services_are_offered_but_not_on_by_default(hass: HomeAssistant, setup):
    notifier = setup["monitor"].notifier
    async_mock_service(hass, "notify", "telegram_family")
    async_mock_service(hass, "notify", "persistent_notification")
    hass.states.async_set("notify.discord_home", "unknown", {"friendly_name": "Discord home"})

    assert notifier.available_targets() == ["mobile_app_alex", "telegram_family", "notify.discord_home"]
    # Nobody picked yet: only the phone, as before
    assert notifier.default_targets() == ["mobile_app_alex"]
    assert notifier.targets() == ["mobile_app_alex"]


async def test_each_kind_gets_what_it_understands(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    notifier = monitor.notifier
    phone = setup["pushes"]
    telegram = async_mock_service(hass, "notify", "telegram_family")
    entity = async_mock_service(hass, "notify", "send_message")
    hass.states.async_set("notify.discord_home", "unknown")
    monitor.store.settings["targets"] = ["mobile_app_alex", "telegram_family", "notify.discord_home"]

    phone.clear()
    assert notifier.send_test() == ["mobile_app_alex", "telegram_family", "notify.discord_home"]
    await hass.async_block_till_done()

    assert len(phone) == 1 and phone[0].data["data"]["url"] == "/pulse"
    assert len(telegram) == 1 and set(telegram[0].data) == {"title", "message"}
    assert len(entity) == 1
    assert entity[0].data["entity_id"] == "notify.discord_home"
    assert set(entity[0].data) == {"entity_id", "title", "message"}
