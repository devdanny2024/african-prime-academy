# African Prime Academy — Brand Guideline v2

Updated after the client’s Phase 1 review: the meridian line and meridian wording are retired.

## 1. The idea

Practical skills, taught by African professionals. Say it plainly: visitors should never have to decode a line of copy.

**Headline:** *Learn a skill. Build your future.*

## 2. Logo

**Mark:** the African continent in gold on an indigo disc, inside a circle of coloured beads (after East and Southern African beadwork). Bead colours: Gold, Hibiscus, Malachite, Orchid, Indigo.

**Seal:** the mark with “AFRICAN PRIME” written above and “ACADEMY” below, inside the circle. Use it at 100px and larger (certificate, footer, print).

**Lockup:** mark, then `African Prime` in Bricolage Grotesque ExtraBold with `academy` below. Always show all three words, on phones too.

- Do not draw a line across the continent.
- Do not recolour, stretch or tilt the mark.

## 3. Colour

All colours come from West and Southern African dye, cloth, and house-painting traditions. None are defaults.

| Name | Hex | Source | Role |
|---|---|---|---|
| Adire Indigo | `#1A2370` | Yoruba indigo-dyed adire cloth | Primary. Text on light, large surfaces |
| Sun Gold | `#FFB400` | Kente and the equatorial sun | The one accent. Primary actions |
| Zobo Hibiscus | `#E4256B` | Hibiscus drink, a daily West African sight | Multimedia and creative courses, alerts |
| Malachite | `#0F9D76` | Central African copper-belt stone | Success, business courses, progress |
| Harmattan | `#EEF0F8` | Dry-season dust haze | Page background (cool, never cream) |
| Night Ink | `#0B1040` | Indigo at midnight | Dark surfaces, body text |

**Category colours**
- Technology: Adire Indigo
- Multimedia and creative arts: Zobo Hibiscus
- Business: Sun Gold
- Professional skills: Malachite

**Usage ratio:** 60% Harmattan and white, 25% Indigo and Ink, 10% category colours, 5% Gold. Gold is rare on purpose. Wherever you see it, something is the "prime" point: the primary action, the current lesson.

**Contrast:** body text is Night Ink on Harmattan (above 13:1). Gold is never used for text on light backgrounds. It carries Night Ink text when used as a fill.

## 4. Typography

- **Display and interface: Bricolage Grotesque** (variable, optical size and width axes). It is characterful and slightly irregular, like hand-cut type or painted shop signs on African streets. Headlines use the heavy, condensed end. Small UI uses the regular optical size.
- **Body: Hanken Grotesk**. It is clear and friendly, and holds up on slow screens and small phones.

**Scale (desktop):** 72 / 48 / 32 / 22 / 17 / 14. Line length stays under 70 characters. Headings are sentence case. There are no all-caps eyebrows and no decorative number labels.

## 5. The map is the interface

The Africa dot-map is the brand's signature object. It appears in three places and it always does something:

1. **Home:** the categories are regions of the map. Hovering a category lights its region and filters the course shelf below.
2. **Learner dashboard:** a "Continent of skills" map. Each completed course lights one country. The learner builds the continent as they learn.
3. **Certificates:** the learner's certificate shows their lit country and a unique verification number.

## 6. The route

Course modules are drawn as stops along a gold route, and progress moves along it. This is the only place a gold line is used.

## 7. Shape and motion

- **Shape:** the cards are not identical rounded boxes. Course cards have a cut corner at top-right (a nod to Ndebele geometry) and a coloured left edge for category. Pills are fully round. Corner radii: 4px (inputs), 14px (cards), 999px (pills).
- **Pattern:** one pattern only, a triangular zigzag drawn from mud-cloth (bògòlanfini) rhythm. Use it as a 6px band, never as a full background.
- **Motion:** one moment on first load (the map dots wake). After that, motion only answers user actions. `prefers-reduced-motion` turns all of it off.

## 8. Voice

Direct, warm, and specific. Plain verbs. Sentence case. No hype.

- Say "Start course", not "Unlock your potential".
- Say "You passed with 82%. Your certificate is ready", not "Congratulations!!!".
- Errors say what happened and what to do next.
- Use "learners" and "instructors". Use "lifetime access" where it is true.

## 9. Product rules taken from the brief

- Courses appear in the first viewport on the homepage. The hero is one compact band, then the course shelf starts.
- Access is for life. Say so on every price.
- Every course has a Telegram community button on the learner's dashboard and on the lesson page, with a visible rules notice.
- Videos stream only. No download buttons. Watch-offline is not offered (see notes in the delivery message).
- Certificates need a pass mark set by admin, and each carries a unique number that can be verified at `/verify`.
- Web-first, but components and data shapes are written so they carry over to a mobile app.
