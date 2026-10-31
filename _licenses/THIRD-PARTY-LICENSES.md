# 📜 Third-Party Licenses

This document lists every third-party component the **Countdown** extension for EspoCRM builds
upon, together with the license each one is distributed under.

> [!NOTE]
> **No third-party code is vendored into this repository.**
> The extension ships only its own PHP, JavaScript, Handlebars and JSON files. Every component
> listed below is either the host application the extension is installed into, or a library that
> the host application already ships and that the extension merely references at runtime.
> The license texts are reproduced here so that the legal terms are available inside the
> repository without an internet connection.

---

## 📦 Overview

| Component | Role | Redistributed here | License |
|---|---|---|---|
| [EspoCRM](https://www.espocrm.com/) | Host application; PHP base classes, metadata system, client framework, quick-create dialog | No | GPL-3.0-only, with additional terms under section 7 |
| [jQuery](https://jquery.com/) | DOM helper reached through Espo's view layer (`this.$el`) | No — provided by EspoCRM | MIT |
| [Backbone.js](https://backbonejs.org/) | View, model and router base classes Espo's client framework derives from | No — provided by EspoCRM | MIT |
| [Underscore.js](https://underscorejs.org/) | Utility library required by Backbone | No — provided by EspoCRM | MIT |
| [Handlebars.js](https://handlebarsjs.com/) | Template engine that compiles the extension's `.tpl` file | No — provided by EspoCRM | MIT |
| [Font Awesome Free](https://fontawesome.com/) | Icon classes used in the navigation tab, page header and cards (`fas fa-hourglass-half`, `fas fa-stopwatch`, …) | No — provided by EspoCRM | Icons: CC BY 4.0 · Fonts: SIL OFL 1.1 · Code: MIT |

Deliberately **not** in this list, because the extension does not use them:

* No date or countdown library. The time left is computed in
  `client/custom/modules/countdown/src/countdown-util.js`, and dates are formatted with the
  browser's built-in `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat`.
* No CDN, web font, tracking pixel, analytics endpoint or any other external request.
* No Composer or npm dependencies. There is no `composer.json`, no `package.json` and no
  `vendor/` or `node_modules/` directory to install.

---

## 🧩 EspoCRM

The Countdown extension is an EspoCRM extension. It extends `Espo\Core\Templates\Controllers\Base`,
writes configuration through `Espo\Core\Utils\Config\ConfigWriter`, opens EspoCRM's own
`views/modals/edit` dialog for quick create and edit, and registers client-side modules with
EspoCRM's AMD loader. EspoCRM itself is **not** contained in this repository and must be installed
separately.

* **Project:** EspoCRM
* **Homepage:** https://www.espocrm.com/
* **Source:** https://github.com/espocrm/espocrm
* **Copyright:** © 2014-present Yurii Kuznietsov, Taras Machyshyn, Oleksii Avramenko
* **License:** GNU General Public License, version 3, with additional terms permitted under
  section 7 of the GPL (the "EspoCRM" name and logo may not be removed from the interface).

Because this extension is derived work built against EspoCRM's GPL-3.0 codebase, it is itself
released under the **GNU General Public License v3**. The full text of the GPL-3.0 is included in
this repository as [LICENSE.md](../LICENSE.md).

---

## 🧩 jQuery

Reached indirectly: EspoCRM's `View` base class exposes `this.$el`, and the extension's countdown
view reads `this.$el.get(0)` as a fallback when `this.element` is unavailable.

* **Project:** jQuery
* **Homepage:** https://jquery.com/
* **Copyright:** © OpenJS Foundation and other contributors
* **License:** MIT — see [MIT License Text](#-mit-license-text) below.

---

## 🧩 Backbone.js

EspoCRM's client framework is built on Backbone. The extension's controller extends Espo's
`controller` module and its countdown page extends Espo's `view` module, both of which derive from
Backbone classes.

* **Project:** Backbone.js
* **Homepage:** https://backbonejs.org/
* **Copyright:** © 2010-2022 Jeremy Ashkenas and DocumentCloud
* **License:** MIT — see [MIT License Text](#-mit-license-text) below.

---

## 🧩 Underscore.js

A hard dependency of Backbone.js, loaded by EspoCRM alongside it.

* **Project:** Underscore.js
* **Homepage:** https://underscorejs.org/
* **Copyright:** © 2009-2022 Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
* **License:** MIT — see [MIT License Text](#-mit-license-text) below.

---

## 🧩 Handlebars.js

EspoCRM compiles `.tpl` files with Handlebars. This extension ships one template,
`client/custom/modules/countdown/res/templates/dashboard/index.tpl`, which is rendered by that
engine.

* **Project:** Handlebars.js
* **Homepage:** https://handlebarsjs.com/
* **Copyright:** © Yehuda Katz
* **License:** MIT — see [MIT License Text](#-mit-license-text) below.

---

## 🧩 Font Awesome Free

The extension references Font Awesome icon class names only — `fas fa-hourglass-half` for the
navigation group created on install, the Countdown page and its empty state, `fas fa-stopwatch`
for the Counter entity, and `fas fa-plus`, `fas fa-sync-alt`, `fas fa-list`, `fas fa-pencil-alt`
and `fas fa-trash-alt` for the buttons on the page. No icon, SVG, font file or stylesheet from
Font Awesome is contained in this repository; the glyphs are resolved by the Font Awesome release
that the EspoCRM installation already ships.

* **Project:** Font Awesome Free
* **Homepage:** https://fontawesome.com/
* **Source:** https://github.com/FortAwesome/Font-Awesome
* **Copyright:** © Fonticons, Inc.
* **Licenses:**
  * **Icons** (the SVG and glyph artwork) — Creative Commons Attribution 4.0 International
    (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
  * **Fonts** (the icon web fonts) — SIL Open Font License 1.1,
    https://scripts.sil.org/OFL
  * **Code** (CSS, LESS, SCSS, JS) — MIT, see [MIT License Text](#-mit-license-text) below.

Attribution as required by CC BY 4.0: *Font Awesome Free by @fontawesome —
https://fontawesome.com — License: https://fontawesome.com/license/free*.

The complete legal codes of CC BY 4.0 and the SIL OFL 1.1 are not reproduced here, because no
material under those two licenses is redistributed by this repository. They are available in full
at the URLs above.

---

## 📄 MIT License Text

jQuery, Backbone.js, Underscore.js, Handlebars.js and the Font Awesome code assets are all
distributed under the MIT license, reproduced here verbatim. Insert the respective copyright
holder listed in the sections above for `<copyright holders>`.

```
MIT License

Copyright (c) <year> <copyright holders>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## ⚖️ License of This Extension

The Countdown extension itself is licensed under the **GNU General Public License v3**, matching the
license of EspoCRM, the platform it is derived from. The full text is in
[LICENSE.md](../LICENSE.md) at the root of this repository.

🐟 Bugfish
