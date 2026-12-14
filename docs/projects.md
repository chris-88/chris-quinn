# /projects/: living plan and design pages

Every project Chris runs keeps two living documents on this site: a **plan** (where it stands) and a **design** (how it looks and works, with its components live and its screens by journey). They are hand-written static HTML, kept up to date by Chris's assistant.

## Layout

```
public/projects/
  index.html                 the list of projects
  _shared/projects.css       the chrome every project page uses: section 1 is a copy of the house
                             tokens and the chris palette (house version in its header), light only;
                             the faces are self-hosted from /fonts/
  _shared/projects.js        contents, filters, carousels, comments (no framework, no build)
  q3/                        one folder per project, lower case
    index.html               landing: what it is, live surfaces, the two documents
    plan.html                the living plan
    design.html              the living design document
    q3-components.css/.js    the project's own components, scoped under .q3
    fonts/, *.svg            assets the components need, self-hosted
    screens/, screens.json   written by scripts/project-screens.mjs, never by hand
  Q3/index.html              redirects /projects/Q3/ to /projects/q3/ (Pages paths are case-sensitive)
  house/                     the house design system: landing, plan, and design.html as a live specimen
                             (house-specimen.css, scoped under .hs); no backend
```

The chrome follows the house design system (github.com/chris-88/house): no eyebrows, no arrows on links, no uppercase labels, cards with a border and no shadow. When the house version changes, copy its palette and token blocks into section 1 of `projects.css` and bump the version in the header comment. Never style the chrome with a colour that is not a house token.

Vite copies `public/` as it is, so these pages are served at `https://chrisquinn.ie/projects/...` with no build step of their own. They are not linked from the home page.

## These pages are public

The repo and the URLs are public, even though the pages carry `noindex` and `robots.txt` disallows `/projects/`. Never put in a plan, design or screenshot:

- customer data, personal emails or phone numbers (the business's public contact details are fine);
- how trades are engaged or paid, legal, tax, VAT or accountant matters, ad budgets or spend, rate tables, cost or margin figures, or any percentage relating a business's prices to industry prices (published guide prices may appear);
- infrastructure beyond public URLs: no stack names, ports, internal hosts, secrets, or how the machine is set up (repo names are fine);
- people by name: say Chris, "Chris's father", or the role. Vault cards marked `sensitivity: private` are never used.

What cannot be said publicly stays in the vault.

Every page under `/projects/` must have `<meta name="robots" content="noindex, nofollow">` and must stay out of `public/sitemap.xml`.

## Adding a project

1. Copy `public/projects/q3/` to `public/projects/<name>/` (lower case, kebab-case). Keep `index.html`, `plan.html`, `design.html`; replace the content, keep the structure and the comment at the top of each file.
2. Set `<body data-project="<name>" data-doc="plan|design|landing">`.
3. Replace `q3-components.css/.js` with the project's own, scoped under its own class. Never let a product's styles reach the chrome or the chrome's reach the product.
4. Add a card to `public/projects/index.html`.
5. For comments, add the project's backend to `BACKENDS` in `_shared/projects.js` (its public anon key only) and give it a `doc_comments` table to the contract below. Without a backend the pages work and show no sign-in.

## Updating a plan

Each line of work is one `<li class="pj-item">` with an `id`, `data-surface` (space-separated surfaces, or `all`), `data-commentable`, a `.pj-item-date` (YYYY-MM-DD) and status chips. Move items between sections by moving the `<li>`. Decisions are newest first with a `.pj-item-why`. Update "Where we are now" and "Last updated" (also on the landing page). Do not rename an id that has comments: the id is the comment target `plan/<id>`.

## Updating a design

Part 1 is prose and tables. Part 2: one `<section class="pj-comp" id="c-<id>" data-comment-section="component/<id>">` per component, with the live component in a `.q3.q3-stage` marked `data-comment-surface`, behaviour wired by `data-q3="<name>"` in the project's components script, and Rules, States and (where it cannot match the product) `.pj-differs`. Copy real class values and tokens from the product repos. Do not rename a component id that has comments.

## Refreshing screens

Screenshots arrive as a folder with one subfolder per journey and a `<journey-id>.json` beside it:

```json
{ "id": "book-a-call", "title": "...", "description": "...", "surface": "...", "order": 2,
  "screens": [ { "id": "project", "file": "book-a-call/01-project.webp", "title": "...", "note": "...", "desktop": false } ] }
```

Then:

```bash
node scripts/project-screens.mjs q3 /path/to/screens
```

It replaces `public/projects/q3/screens/`, reads each image's real size (WebP or PNG) and writes CSS pixels using `deviceScale` from `scripts/project-screens.config.json`, and writes `screens.json`. Screens listed in that config's `exclude` are never copied; `publicNotes` adds a line to a journey saying what was left out. **Look at every new screenshot before publishing** and add anything non-public to `exclude`. Journeys named in `data-expected` on `design.html` with no screens show "Not captured yet". Desktop screens (`desktop: true`, or wider than 700 CSS px) get their own carousel under "On a laptop".

## Comments

Chris signs in on a plan or design page (top right) and leaves comments on a point of any screen or component, or on a plan item. The assistant reads them from the database and answers by setting `status` and `reply`.

- Base URL per project in `BACKENDS` (Q3: `https://api.chrisquinn.ie/q3-interiors`), with that backend's public anon key. 62 Lower has its own (`https://api.chrisquinn.ie/62lower`); its hub page also reads `decisions` and `activity` there (see "A hub page" below).
- Sign in: `POST /auth/v1/token?grant_type=password` with `apikey` and `{email, password}`. Tokens are kept in `localStorage` (`pj.auth.<project>`) and refreshed with `grant_type=refresh_token` when close to expiry or on a 401. Sign out forgets them.
- Table `doc_comments` through PostgREST at `/rest/v1/doc_comments`, headers `apikey` and `Authorization: Bearer <access token>`. Columns: `id`, `project`, `doc` (`design` or `plan`), `target`, `x`, `y` (0 to 1 within the target, null for the whole thing), `body` (1 to 2,000 characters), `status` (`open`, `picked_up`, `done`), `reply`, `created_at` (set by the server).
- Targets: a screen is `<journey-id>/<screen-id>`; a component `component/<id>`; a plan item `plan/<item-id>`.
- The page inserts `{project, doc, target, x, y, body}`, selects `?project=eq.<p>&doc=eq.<doc>&order=created_at.asc`, and deletes by `id` (open comments only). It never updates.
- Only a signed-in staff admin can read or write; RLS enforces it. 401, 403, 404 and network failures show a plain message; signed out, everything else works.

To read open comments as the assistant, query the table on the backend with a service connection (never from a browser), and set `status` to `picked_up` or `done` with a `reply`.

## A hub page (62 Lower)

`/projects/62lower/` is a workspace, not a plain landing page: a public shell that says where the project is going, and private detail that loads after sign-in. It is for reading, and for looking at something together when it needs to be seen; it does not collect answers. `62lower/hub.js` reads two tables on the project's backend through `window.Projects.api` (the signed-in call that `projects.js` exposes, with `Projects.signedIn()`, `Projects.signIn()` and a `pj:auth` event on `document` when the session changes):

- `decisions`: a question, its context, options, the assistant's recommendation and Chris's answer, shown read-only. Chris asked (2026-12-14) that questions are asked and answered in conversation, not on the page: answering there was a slower loop that cost tokens for nothing. The assistant writes the row after the answer, as the record to read.
- `activity`: what happened, newest first, written by the assistant.

Both are readable only by an administrator account (`app_metadata.role = 'admin'`), and the stack has public sign-up disabled. Anything that must not be public (figures, policy, names) goes in these rows, never in the HTML. The table definitions are in the private `chris-88/62-pages` repo, `supabase/migrations/`.
