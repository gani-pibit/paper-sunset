# Paper Sunset

A cut-paper sunset over a layered sea, as a theme for the Claude desktop app.

![Paper Sunset in light mode](docs/preview-light.png)

By day a three-ring paper sun sets on the right, five layers of sea drift at their own pace, a sailboat bobs by rose hills, clouds drift and gulls glide. By night the sky turns indigo with twinkling stars and a small paper moon. Every piece is cut paper with layered shadows, and the middle of the sky stays open for the chat.

Your messages are paper notes in two random sunset colours with a hard paper shadow; Claude's replies are plain white paper cards, so colour always means you. All motion is slow, and with reduced motion turned on the scene stays still.

![Paper Sunset in dark mode](docs/preview-dark.png)

## Install

At the prompt of a terminal session:

```
/plugin install paper-sunset --marketplace gani-pibit/paper-sunset
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```bash
claude plugin install paper-sunset --marketplace gani-pibit/paper-sunset
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `gani-pibit/paper-sunset`, then Add plugin.

The theme applies when a session starts. Light and dark follow the app's mode.

## Develop

```bash
claude plugin validate .
claude plugin test .
```

## Licence

MIT
