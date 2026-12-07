# Chrome Web Store submission – Zenith Dashboard 1.3

Copy each block into the matching field in the developer dashboard
(https://chrome.google.com/webstore/devconsole → Zenith Dashboard).

---

## 1. Package

Upload: `dist/zenith-dashboard-1.3.zip`

---

## 2. Store listing tab

**Title** (from manifest, fixed): `Zenith Dashboard`

**Summary** (manifest `description`, max 132 chars, shown as-is):
```
A personal productivity dashboard with live widgets for sports, weather, and custom shortcuts.
```

**Description:**
```
Turn every new tab into a calm, beautiful dashboard.

Zenith Dashboard replaces Chrome's new tab page with a frosted-glass workspace built from colorful tiles you arrange yourself.

SEARCH YOUR WAY
• Search with your browser's default engine, or pick Google, Bing, DuckDuckGo or Brave
• Ask an AI assistant directly: ChatGPT, Claude, Perplexity, Microsoft Copilot or Grok
• Switch providers from the icon in the search bar

WIDGETS
• Clock with optional live weather (bring your own free OpenWeather key)
• App shortcuts with crisp site icons
• RSS news reader
• Live sports scores: NBA, NFL, NHL, Premier League, FIFA World Cup, cricket and Formula 1
• Event countdowns

MAKE IT YOURS
• Tidy bento grid, or switch to free-floating cards you can place anywhere
• Six tile colors, four tile sizes and a side column for news and scores
• Drag tiles to reorder them
• Upload your own wallpaper and set the panel tint
• Personal greeting, workspace name and icon
• Export and import your setup as a backup

PRIVATE BY DESIGN
• No account, no analytics, no ads, no tracking
• Your settings stay in your browser
• Widgets only contact the services they need (weather, news, scores), and only when you add them

What's new in 1.3: a completely redesigned dashboard with a bento tile layout, colors, a widget rail and a greeting header.
```

**Category:** `Productivity` → `Workflow & Planning`

**Language:** `English`

**Store icon (128×128):** `icons/128.png`

**Screenshots (1280×800 or 640×400, 1–5 images):** take new ones of the 1.3 design, for example:
1. Grid layout with clock, shortcuts, countdowns, news and scores
2. Search engine / AI assistant picker open
3. Widget settings sidebar showing tile colors and sizes
4. Free layout
5. A custom wallpaper

**Small promo tile (440×280):** optional. Can be made from `logo.png`.

**Official URL:** leave as None (unless you have a verified site).

**Homepage URL:** `https://github.com/ST0RM-Z/Zenith-Dashboard`

**Support URL:** `https://github.com/ST0RM-Z/Zenith-Dashboard/issues`

**Mature content:** No

---

## 3. Privacy practices tab

**Single purpose:**
```
Zenith Dashboard replaces the new tab page with a customizable dashboard of widgets (clock and weather, shortcuts, news, sports scores, countdowns) and a search bar.
```

### Permission justifications

**storage**
```
Saves the user's dashboard layout, widgets, shortcuts, theme and search-engine choice locally in the browser so the new tab looks the same every time and stays in sync across open tabs.
```

**unlimitedStorage**
```
Users can upload their own wallpaper image, which is stored locally together with their dashboard settings; this can exceed the default local storage quota.
```

**favicon**
```
Shows website icons for the user's shortcuts using Chrome's built-in favicon cache, so no third-party icon service needs to be contacted.
```

**search**
```
When "Browser default" is selected in the search bar, the query is passed to the user's own default search engine with chrome.search.query, as required for new tab pages that include a search box.
```

**Host permissions** (`api.openweathermap.org`, `api.rss2json.com`, `site.api.espn.com`)
```
Each host is contacted only when the user adds the matching widget: api.openweathermap.org for the weather shown in the clock widget (using the city and API key the user enters), api.rss2json.com to read the RSS feed URL the user enters, and site.api.espn.com for the sports scores widget. No other sites are accessed.
```

**Remote code:** `No, I am not using remote code`
```
All JavaScript is bundled in the package. Network requests only fetch JSON data (weather, feed items, scores); no code is downloaded or executed.
```

### Data usage

Tick these categories (the data is handled by the extension and sent to a third-party API to make a widget work. The developer never receives it):

- [x] **Location**: the city the user enters for weather is sent to OpenWeather.
- [x] **Authentication information**: the user's own OpenWeather API key is sent to OpenWeather.

Leave unticked: Personally identifiable information, Health information, Financial and payment information, Personal communications, Web history, User activity, Website content.

(Search text typed into the search bar is a navigation to the search engine or AI assistant the user chose, the same as typing it on that site. It isn't stored or sent anywhere else by the extension.)

Tick all three certifications:
- [x] I do not sell or transfer user data to third parties, outside of the approved use cases
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:**
```
https://github.com/ST0RM-Z/Zenith-Dashboard/blob/main/PRIVACY.md
```
(This link only works once `PRIVACY.md` is merged into `main`.)

---

## 4. Distribution tab

- Payments: Free
- Visibility: Public
- Regions: All regions

---

## 5. Submit

Click **Submit for review**. Optionally untick "Publish automatically after review" if you want to choose when 1.3 goes live.
