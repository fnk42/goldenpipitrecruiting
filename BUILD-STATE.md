# Build state

Branch: `claude/v2-employer-path`, from `codex/website-v2-design-system`. Draft PR #2. Do not merge.

## Done
All three milestones are built. Nothing is published to production and no ads are running.

## Routes
| Route | Source | In sitemap |
|---|---|---|
| / | src/pages-core.mjs | yes |
| /hire-talent/ | src/pages-core.mjs | yes |
| /client-results/ | src/pages-trust.mjs | yes |
| /about/ | src/pages-trust.mjs | yes |
| /contact/ | src/pages-core.mjs | yes |
| /thanks/ (no-script form result) | src/pages-core.mjs | no, noindex |
| /404.html | src/pages-core.mjs | no, noindex |

Shared: src/parts.mjs, src/build.mjs, website.css, site.js, netlify.toml, robots.txt, sitemap.xml, scripts/check.cjs.
Removed: globe.js.

## Assets and icons
- images/logo-trim.png: the existing logo with its white margin cropped. images/logo.png is unchanged.
- images/map-dots.svg: land dots derived from Natural Earth (public domain).
- images/njenga.jpg: already in the repository.
- fonts/inter-latin.woff2: Inter, SIL Open Font License.
- Icons, inline from the free Untitled UI line set: arrow right, external link, mail, globe, map pin, briefcase, users, check, menu.

## Tested (local server)
`node src/build.mjs`, then `scripts/check.cjs`: PASS at 1440, 1024 and 390.
- Lone words, split words, card rows, sideways scroll, marker overlap, text contrast, phone menu.
- Status codes and internal links, unique titles, descriptions and canonicals, heading order.
- Keyboard selection of each map marker, focus ring, motion ends by 3.8 s, none with reduced motion.
- No-script fallback. Page weight 93 to 198 KB, no layout shift. This is not a field performance test.
- Form: empty, unregistered, server error and accepted states, with simulated responses only.

## Search and preview
- Netlify adds `X-Robots-Tag: noindex` to deploy previews. No production page or config carries noindex except /thanks/ and /404.html.
- No deploy preview was created for PR #2 (its base is not main), so hosted headers, redirects and the form are untested.

## Form and measurement
- Netlify Forms, form name `employer-enquiry`, honeypot field `website`.
- Before it works: enable form detection in Netlify and set the email notification.
- A successful send pushes `employer_enquiry_submitted`. An email link pushes `contact_intent_email`, which is not a lead. No analytics tag is installed and no personal data is pushed.
- The form shows success only after Netlify has registered it and accepted the post.

## Open
- Hosted preview, then one test submission to a designated test address.
- Privacy notice before the form goes live.
- Owner approval of copy and the map direction.
- WhatsApp stays off until a business number is verified.

## Next task
Get a hosted preview of this branch, then check noindex, the hidden repository files and form detection on it.
