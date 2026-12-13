# ClickBoost

ClickBoost is an independent digital studio in Ottawa. This is the English-language source for [clickboost.ca](https://clickboost.ca), including the portfolio, interactive Lab, service pages, journal, comparisons and Search & Conversion Review.

## Run locally

This checkout was tested with Node 24.16 and pnpm 10.28.2. It uses Next.js 16 App Router, React 19, TypeScript, plain CSS and local fonts. No CMS, database or email key is needed to review the site.

```sh
pnpm install --frozen-lockfile
CLICKBOOST_PREVIEW=1 pnpm dev --hostname 127.0.0.1 --port 43852
```

Visit [the local site](http://127.0.0.1:43852). Use sample details. In private preview mode the forms label themselves, validate the input and return a preview confirmation. The server stops before contacting the email provider.

For a production build, stop the dev server first and run the following commands.

```sh
pnpm build
CLICKBOOST_PREVIEW=1 pnpm start --hostname 127.0.0.1 --port 43852
```

On the shared development host, use the check wrappers described in the host instructions. Prefix a build or type generation with `HOST_CHECK_RESOURCE=checkout HOST_CHECK_RESOURCE_MODE=exclusive heavy-check`. A production server reading that checkout uses the same resource in shared mode. Stop that server before rebuilding in place. Use `light-check` for light verification and `heavy-check` for the browser suites.

## Where to edit

| Area | Source |
| --- | --- |
| Identity, contact details, public origin and metadata | [Site data](src/lib/site.ts), [layout](src/app/layout.tsx), [shared elements](src/components/shared.tsx) |
| Typography, spacing, focus, navigation and page layouts | [Styles](src/styles), [global imports](src/app/globals.css), [fonts and licences](src/app/fonts) |
| Homepage mascot, project photography and editorial art | [Boost](src/components/boost.tsx), [studio artwork](public/studio), [work](public/work) |
| Case studies and filters | [Project data](src/lib/portfolio-data.ts), [work components](src/components/projects.tsx) |
| Lab, 3D scenes, fallback illustrations and downloads | [Experiment list](src/lib/lab.ts), [players](src/components/lab), [Suit Studio](src/lib/suit-studio), [media](public/lab) |
| Showroom, cameras, wheel sets, paint and platform | [Taycan](src/components/lab/taycan), [GLB and stills](public/lab/taycan), [shared rendering](src/components/lab/graphics) |
| Services, industries and local examples | [Services](src/lib/services-data.ts), [industries](src/lib/industries-data.ts), [cities](src/lib/cities-data.ts) |
| Search review, sample audit and evidence | [Offer](src/app/search-review/page.tsx), [fictional data](src/lib/audit-sample.ts), [interactive report](src/components/sample-report.tsx) |
| Journal, bookmarks, comparisons and RSS | [Articles](src/lib/blog-data.ts), [old headings](src/lib/legacy-headings.ts), [guides](src/lib/comparisons-data.ts), [feed](src/app/blog/feed.xml/route.ts) |
| Contact, review and journal requests | [Forms](src/components/inquiry-form.tsx), [validation](src/lib/contact.ts), [drafts and analytics](src/components/studio-session.tsx), [endpoint](src/app/api/contact/route.ts) |
| Delivery and callbacks | [Mail](src/lib/mail.ts), [HTML receipts](src/lib/receipt.ts), [delivery events](src/app/api/mail-events/route.ts), [preview policy](src/proxy.ts) |
| Discovery and sharing | [Sitemap](src/app/sitemap.ts), [robots](src/app/robots.ts), [llms.txt](src/app/llms.txt/route.ts), [llms-full.txt](src/app/llms-full.txt/route.ts), [JSON-LD](src/lib/structured-data.ts), [social cards](src/components/social-card.tsx), [redirects](next.config.ts) |

The main content is rendered on the server. Search review findings can be read without scripts and print together on Letter or A4. Change the three illustrative outcomes in the audit data file. Never put private search data in this repository.

## Lab

The catalogue links to six curated standalone experiments (`taycan`, `suit-studio`, `product-viewer`, `store-pickup`, `brief-builder`, `page-redesign`), with permanent redirects from the retired `/lab/space-tour`, `/lab/motion` and `/lab/booking-path` routes. Static thumbnails keep 3D models and video files off the homepage. The bilingual Ottawa inbox triage studio, store pickup stock-race simulation and Follow the Click landing/booking comparison all run locally. The product viewer pairs interactive 3D models with studio stills, PNG export and High Ties campaign motion loops. A script-free visit still shows a description, illustration and related links.

The Mario Uomo Suit Studio uses a photograph, garment masks, a depth map and colour curves. WebGL 2 draws the relief. The Canvas fallback and PNG export use the same colour curves. Shoppers can pin and swap custom looks in Compare mode and preview a fitting request. Shared links encode jacket, tie, pocket square and shirt in that order.

The product viewer and car showroom share a rendering interface. The browser keeps HTML controls and input handling on the page. Where available, a worker draws the scene with WebGL 2 on an offscreen canvas and transfers only the most recent frame. Other browsers can draw directly on the page or use the still and SVG fallbacks. Keep the local Draco decoder, its licence and the matching Three.js version together when updating dependencies. The security policy also permits WebAssembly and locally created workers.

The independent Taycan study is an approximation based on six reference photos. The public assets contain an authored mesh and rendered images. Keep the originals, plate numbers and calibration material out of the site. The model shares vertex data between the full-detail scene, a lighter scene for movement and a smaller one for the reflection on the platform. Visitors can switch between four Porsche paint finishes (Dolomite Silver, Gentian Blue, Chalk and Carmine Red), both wheel sets and studio/dusk lighting, and export a paint-aware PNG. If 3D is unavailable, visitors can still use six camera presets, both wheel sets and both lighting setups, save a PNG or share a view in Dolomite Silver.

The **Copy view** control makes a same-origin link to the current camera, wheels, paint and lighting. For example, `/lab/taycan?wheels=winter&light=dusk&paint=blue&view=wheel` opens Gentian Blue on the gold 20-inch wheels at dusk. Free views encode bounded camera angles, zoom and pan. Drag or use the arrows to rotate. Use two fingers, Shift-drag or Shift and the arrow keys to pan when zoomed in. Space toggles spin and Home resets the camera. When the browser cannot enter native full screen, the existing canvas expands inside the tab. Press Escape or use the exit control to return. Only the showroom settings enter the link. A blocked clipboard offers a selectable address. Local files omit this control. The canonical page remains `/lab/taycan`.

## Contact and analytics

Set email variables only in the hosting environment. Never expose them to the client or put them in a source archive.

| Server variable | Purpose |
| --- | --- |
| `CLICKBOOST_PREVIEW=1` | Suppress mail, callbacks and analytics and send a no-index directive on page responses. Set for both build and runtime on private hosts. |
| `VERCEL_ENV=preview` | Applies the same protections to provider preview builds. |
| `RESEND_API_KEY` | Resend API key. The older lowercase `resend_api_key` is also recognized. |
| `RESEND_FROM_EMAIL` | Optional verified sender override. Defaults to the studio address. |
| `CONTACT_TO_EMAIL` | Optional recipient override. Defaults to the studio inbox. |
| `RESEND_WEBHOOK_SECRET` | Optional signing secret for the provider's delivery webhook. Without it the event endpoint returns 404. |
| `CLICKBOOST_OBSERVABILITY=1` | Enable structured mail logs on a non-Vercel host. These logs are enabled by default on Vercel and suppressed in previews. |

The endpoint accepts JSON and URL-encoded forms. It validates field lengths, caps the body at 48,000 bytes, filters a hidden bot field and allows five attempts per minute per address in each running instance. Keep the trusted proxy responsible for supplying client address headers. Configure any needed distributed rate limit at the hosting edge.

An unchanged retry reuses a keyed digest of the request ID and mail body as its provider idempotency key. Duplicate responses do not count as new client-side conversions. A process coalesces concurrent requests and remembers recent successes for up to 24 hours. Restarting loses local counters, receipt replay records and in-memory deduplication. Independent processes rely on the provider's idempotency window. Keep any durable lead count separate from the browser event stream.

The review form uses `/contact?service=search-review`. It asks for a public page, priority service, market and desired action. Only a normalized origin and path enter the email. The server never visits the address. Drafts stay in the open document's memory across client navigation. Successful submission, explicit discard or a reload clears the draft. If a visitor leaves while a request is in flight, the shared layout can report its result. A native HTML submission uses a signed, HTTP-only, 90-second receipt cookie. A bookmarked status query cannot generate a confirmation. With no provider key the preview signs receipts locally, so keep HTML-only preview testing on one instance.

Journal requests go to the studio for manual confirmation. Verify consent before enrolling an address, record the confirmation and honour opt-outs. A project inquiry grants no mailing-list permission.

### Monitoring

On the approved host, configure a Resend webhook to `/api/mail-events` for delivery, delay, bounce, failure, suppression and complaint events. Signature verification uses the raw request body, signed event ID and a five-minute timestamp window. The handler checks the configured recipient and the `origin=clickboost-form` tag. Set alerts for the `clickboost-mail` component's error logs in the chosen hosting tool. The application logs status, allowed service and site path where relevant. It omits addresses, form content, request IDs, provider explanations and webhook payloads. Keep the inbox and provider dashboard available for investigating delivery.

Vercel Web Analytics loads on a production Vercel build. Page views are limited to known public paths with queries and fragments removed. The browser records email and phone link intent, the first interaction on a Lab page and successful inquiry or journal acceptance. These events exclude visitor answers. Anonymous measurements of accepted forms cannot establish inbox delivery, qualification or revenue. The private local preview uses no analytics or mail credentials. Canonicals, RSS and share links intentionally reference the public site.

## Verification

Run the static checks with no other process writing this checkout's build output.

```sh
pnpm lint
pnpm test
pnpm typecheck
pnpm build
```

Install the desired [Playwright browsers](https://playwright.dev/docs/browsers) and their OS dependencies. The browser scripts default to installed Google Chrome. Set `CB_ENGINE=chromium` for the bundled Chromium build. For production copy and success-state checks, run the compiled site on loopback with blank email keys and preview mode off.

```sh
env -u VERCEL -u VERCEL_ENV CLICKBOOST_PREVIEW=0 RESEND_API_KEY= resend_api_key= RESEND_WEBHOOK_SECRET= pnpm start --hostname 127.0.0.1 --port 43852
```

From another shell, run the local checks. Set `CB_HOST` to an alternative loopback HTTP origin when using a different port.

```sh
pnpm check:site
# For a preview server, run CB_EXPECT_PREVIEW=1 pnpm check:site instead.
pnpm check:layout
pnpm check:browser
CB_ENGINE=webkit pnpm check:layout
CB_ENGINE=webkit pnpm check:browser
CB_ENGINE=firefox pnpm check:layout
CB_ENGINE=firefox pnpm check:browser
```

- The email unit tests mock the provider. Browser tests intercept form submissions, block other writes and reject unexpected third-party requests.
- The site crawler verifies old and new URLs, internal links and fragments, navigation reachability, canonical URLs, metadata, schema types, social images, public files, redirects, 404s, robots and RSS.
- Layout checks cover 320 to 2560 CSS pixels, enlarged text, expanded sections, image decoding and axe accessibility scans. Interaction checks cover keyboard and touch, reduced motion, filtering, form errors and recovery, printing, JavaScript-disabled paths, WebGL, fallbacks, downloads and video playback.
- Reports and screenshots are written under `output/review`, outside the public site. The crawler creates `urls.csv` for the canonical inventory and `migration.csv` for incoming links, status codes, destinations and fragment checks. Automated scans complement manual visual, assistive technology and real-device checks.

## URL continuity and release review

The [original sitemap inventory](scripts/public-paths.txt) retains 71 routes. Five existing comparison guides also have direct canonical URLs. Fifteen additions bring the sitemap to 91 pages, alongside machine-readable `/llms.txt` and `/llms-full.txt` references for AI search engines. The [journal bookmark list](scripts/journal-bookmarks.txt) protects 57 previously published fragment links. Keep the original inventories as a regression baseline. Update the [site checks](scripts/check-site.mjs) when adding or retiring pages.

Permanent aliases cover `/work`, project paths under `/work/`, `/services/search-review`, `/lab/space-tour`, `/lab/motion`, `/lab/booking-path`, the hyphenated High Ties POS spelling and the old icon paths. Main public URLs resolve directly. Filter and service query strings share the canonical page. Unknown routes return an HTTP 404 with a noindex directive.

Before a public release, confirm rights to client marks, images and demos, the agency details and legal copy, the sender domain and inbox, and the journal confirmation process. Review any additional legacy paths in the owner's authorized search or hosting records. After approval, test actual delivery with a controlled address, check analytics on the intended host, and repeat the URL audit after any routing changes. Local tests do not establish delivery, indexing, rankings or client outcomes.
