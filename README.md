# OpenFront.io - 1v1 Opponent Toast (Userscript)

Automatically displays the opponent's nickname in a toast notification when a 1v1 game starts on OpenFront.io.

## Screenshots

![Notification](assets/screenshots/notification.png)

## Features

- **Automatic detection**: Identifies when you've entered a 1v1 ranked game or a private match with a 2-player limit.
- **Visual Notification**: Shows a styled toast at the bottom right of the screen containing the opponent's name.
- **Extended Visibility**: The toast remains visible for 25 seconds, ensuring you don't miss who you're playing against during the initial deployment phase.
- **Native Integration**: Uses the game's internal data to accurately find the opponent even before they make their first move.

## Install

### From Greasy Fork (recommended)

Install from Greasy Fork (if available) to receive automatic updates.

### Manual install (developer)

1. Install a userscript manager:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome/Edge/Safari)
   - [Violentmonkey](https://violentmonkey.github.io/) (Firefox/Chrome)
2. Click on the script file:
   - `opentfront-1v1-opponent-toast.user.js`
3. Confirm the installation in your userscript manager.

## Supported sites

- `https://*.openfront.io/*`
- `https://*.openfront.dev/*`

## License

MIT
