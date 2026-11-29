# Language switcher comparison

Run `pnpm dev`, then open `/en/language-switchers` to compare the button and dropdown designs.

The first section pairs the preferred type-tile menu with seven button styles:
**Outlined**, **Soft fill**, **Text only**, **Globe only**, **Language code**,
**Warm accent**, and **Split button**. Each can be tried in the actual
header using `?languageMenu=tiles&languageButton=outline` (or `pill`, `minimal`, `globe`, `code`, `accent`, `split`).
Filled and text buttons retain the current language label on small screens.
The existing square keyboard-focus treatment is shared by every button.

The second section retains the original dropdown comparison:

- **Classic list:** the current lightweight menu, retained as the default.
- **Language cards:** bordered rows with native and translated language names.
- **Type tiles:** three compact tiles with EN / FR / FA language codes and a dark selected state.

The comparison also supports `/fr/language-switchers`, `/fa/language-switchers`,
and the unprefixed route. Every card has a link to try its design in the homepage
header. In development, `?languageMenu=list`, `?languageMenu=cards`, or
`?languageMenu=tiles` selects a design. Language changes preserve that query and
the current page/anchor. The blog's English-only control stays unchanged.

The comparison route and query override are development-only. Production retains
the classic menu; selecting a permanent design is a separate decision. To adopt
one later, set the `LanguageSwitcher` variant or change its default. The route is
excluded from production bundles, sitemaps and site navigation.

All variants use the owned Radix dropdown and shared language-routing, preference,
theme and focus behavior. Tiles add horizontal arrow-key navigation that follows
the interface direction; Up/Down, Home/End, Enter, Escape and typeahead remain
provided by Radix. Controls stay at least 44px tall, and the native names remain
visible in every design.
