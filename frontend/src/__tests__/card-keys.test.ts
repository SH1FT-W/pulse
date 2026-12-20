// @vitest-environment happy-dom
/** The tile is a role="button": it opens Pulse with Enter and with Space, like a real button. */
import { afterEach, describe, expect, it } from 'vitest';
import '../pulse-card';

async function tile(): Promise<HTMLElement> {
  const card = document.createElement('pulse-card');
  Reflect.apply(Reflect.get(card, 'setConfig'), card, [{ variant: 'tile' }]);
  Reflect.set(card, '_data', { loaded: true, summary: { problems: 0, monitored: 3 }, devices: [] });
  document.body.append(card);
  await Reflect.get(card, 'updateComplete');
  const button = card.shadowRoot?.querySelector('[role="button"]');
  if (!(button instanceof HTMLElement)) throw new Error('no tile');
  return button;
}

afterEach(() => {
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

describe('card tile keys', () => {
  it.each(['Enter', ' '])('opens Pulse with %j', async (key) => {
    const button = await tile();
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    button.dispatchEvent(event);
    expect(window.location.pathname).toBe('/pulse');
    // Space must not scroll the dashboard
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores other keys', async () => {
    const button = await tile();
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(window.location.pathname).toBe('/');
  });
});
