# Mind constellation

An animated dark theme for Claude Code, inspired by mindcorpus. The whole app turns black with white text and spectrum-coloured accents, and behind the conversation a cloud of about 2,000 coloured points turns slowly while fine sparks of colour fire between neighbouring points.

The artwork is original and generated in code. It takes the spirit of mindcorpus's brain view and copies none of its artwork.

## What you get

- **Colours:** pure black surfaces, white text, and red, orange, yellow, green, blue and violet for accents and code. The theme is dark-only and switches the app to dark mode while it is on.
- **Backdrop:** a point cloud that turns once every 80 seconds, with points dimming as they pass to the back, and around 125 fine threads that each carry a spark every 9 to 22 seconds.
- **Messages:** your own messages and tool call rows get a near-black box with squared corners.
- **Sound (optional):** a low hum, an occasional soft bell and faint crackle, plus short cues for send, tool call, done, question and error. It stays silent until you press the speaker in the session's title bar.

The theme draws in the Claude desktop and mobile apps. The terminal and editor extensions show no theme.

If you have asked your system for reduced motion, the cloud is drawn still.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install mind-constellation --marketplace jaal0609-wq/mind-constellation
```

Answer `y` to add the marketplace, then choose a scope (the user scope applies it to every session).

From a shell:

```
claude plugin install mind-constellation --marketplace jaal0609-wq/mind-constellation
```

In the desktop app: click + next to the prompt box, then Plugins, then Add marketplace with `jaal0609-wq/mind-constellation`, then Add plugin.

## Adjusting it

Everything is in `hooks/register.tsx`. The numbers near the top set the cloud's centre (`CX`, `CY`), the turn time in seconds (`TURN`) and how far it spreads (`BAND_WIDTH`). The `SOUND` and `STYLE` constants hold the sound and the message boxes.

The centre is set slightly right of the middle so the cloud sits behind the conversation whether the sidebar is open or closed.

## Licence

MIT. See `LICENSE`.
