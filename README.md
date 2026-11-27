<div align="center">

<img src="assets/img/shadebar-icon-256.png" alt="ShadeBar" width="112" height="112">

# ShadeBar

**Your notifications, always within reach.**

A notification center, a control center and a notification island at the top of your Windows 11 screen, using very little RAM.

### [🌐 Live: shadebar.app](https://shadebar.app) · [Get it from the Microsoft Store](https://apps.microsoft.com/detail/9NKSG8WZF7Q5) · [Changelog](https://shadebar.app/changelog)

</div>

---

## What is ShadeBar?

ShadeBar adds a pull-down panel and a small island to the top of your Windows 11 screen. Move the pointer to the top edge, press Ctrl+Alt+N (or any shortcut you like) or click the island, and your notifications and quick controls are one move away.

It's free, with every feature, no account, no ads and no tracking. Everything stays on your PC.

## Features

- **All your notifications, in order.** Cards grouped by app, each with its own icon. Swipe to dismiss, clear an app or everything at once, and click a card to open the app that sent it.
- **Notification island.** A small island at the top of the screen shows new notifications, the time and your widgets. Place it in 9 positions and keep it visible, minimized or hidden.
- **Control center.** Wi-Fi, Bluetooth, airplane mode, volume, microphone, brightness, energy saver and the music that's playing, in the order you choose.
- **History and snooze.** Bring back what you dismissed by mistake, or postpone a notification until it suits you.
- **2FA codes in one click.** Verification codes are detected and copied for you.
- **Links, ready to open.** If a notification brings a link, a button opens it straight away.
- **Widgets.** Time, weather, battery or music, always in sight on the island.
- **Private mode.** Hides what your notifications say while you share your screen or present.
- **Profiles and Do Not Disturb.** Work, gaming or rest: profiles change by schedule, app or Wi-Fi network and decide which apps can notify you.
- **Music, calendar and reminders** inside the panel.
- **Mail.** New Gmail emails with the sender's photo, without opening the browser.
- **Daily digest.** Less important notifications wait and arrive together at the times you choose.
- **AI activity.** See on the island when your AI assistants finish a task or need you.
- **Make it yours.** Glass effect, light or dark theme, blur, size, sounds, muted and urgent apps, keyboard shortcuts and the order of every control.

## Light by design

- Under 100 MB of RAM at rest and about 0 % CPU: it only wakes up when something happens.
- Steps aside when a game or app goes full screen.
- Built in Rust with Tauri: native code, no servers, and it works offline.

## Requirements

Windows 11, 64-bit. Available in English and Spanish.

## Support

- 🐞 Bugs, ideas or questions: [shadebar.app@outlook.com](mailto:shadebar.app@outlook.com)
- ☕ Like ShadeBar? [Buy me a coffee on Ko-fi](https://ko-fi.com/shadebar)
- 🔒 [Privacy policy](https://shadebar.app/privacy.html)

---

## About this repository

This repository holds the **website** at [shadebar.app](https://shadebar.app), served with GitHub Pages. It's plain HTML, CSS and JavaScript, with no build step.

| Path | What it is |
|---|---|
| `index.html` | Home page, with a live demo of the island and the panel |
| `changelog.html` | What's new in each version (shadebar.app/changelog) |
| `privacy.html` | Privacy policy (required by the Microsoft Store) |
| `version.json` | Latest published version, so the app can tell you when there's a new one |
| `assets/js/i18n.js` | English and Spanish texts; the language follows the browser and can be switched with ES/EN |
| `assets/js/main.js` | Page behaviour and pending links (`LINKS.exe`, `LINKS.donate`); an empty link hides its button |
| `demo/` | The real ShadeBar interface running in an iframe, with `demo/mock.js` as a fake backend |
| `CNAME` | Custom domain: shadebar.app |

Run it locally: open `index.html` in a browser, or run `python -m http.server` in this folder.

### Releasing a new version

1. In `version.json`, update `version`, `released`, `changelog` (`#vX.Y.Z`) and `notes`.
2. In `changelog.html`, add a `<section class="release">` at the top of each language (ids `vX.Y.Z-en` and `vX.Y.Z-es`) and move the "Latest"/"Última" tag to it.

### Updating the demo

1. Run `npm run build` in the app project.
2. Copy `dist/assets/index-*.js` to `demo/assets/app.js` and `dist/assets/index-*.css` to `demo/assets/app.css` (and the `.png` files from `dist/assets`).
3. In `app.js`, replace `` `/assets/ `` with `` `./assets/ ``.
4. If the app calls new commands on startup, add them to `handlers` in `mock.js`.

Note: the demo contains the app's compiled interface, which is public on the website.

---

<div align="center">

© 2026 ShadeBar · ShadeBar is not affiliated with Microsoft.

</div>
