# Publishing JALINAN

The Friday editor writes and publishes a complete UiTM alumni magazine in Bahasa Malaysia and English, including in weeks with no new announcements. Use Malaysia dates. Issue 01 is in the original reader. Issue 02 and subsequent editions are in the archive.

## Open the weekly edition

Read the main branch of Zux12/uitm-alumni and its archive. Read the pause switch and cleared briefs at https://uitm-alumni.com/api/jalinan/sources. Stop if paused. If the switch is unavailable, retry and flag a continuing failure to the owner. Check the current Malaysia week for an issue already published before writing again.

## Search twice and revisit last week

1. Search the current reporting period in Bahasa Malaysia and English. The period begins the day after the previous issue date and includes publication day in Malaysia. Look directly in UiTM NewsHub, campus and faculty newsrooms, alumni chapters, partner sites, public press and cleared portal briefs. Search terms should cover alumni UiTM, graduan UiTM, bekas pelajar ITM, UiTM graduate and the full university name. Include specialist outlets as well as national news.
2. Before selecting features, run a separate search for omissions. Change the queries and sources. Search by people, events, campus locations, awards, faculties and industries, including queries without the word alumni. Follow new leads beyond the people already found. Open original reports and read the body for the UiTM connection. Where a report omits the affiliation, verify it independently. Retry unavailable sources or check another outlet.
3. Each Friday, repeat the search for the previous issue’s reporting period, including its publication day. Compare with its features, remembrance notes and briefs. Use the publisher’s original report date for edition placement. Distinguish an earlier event from a newly reported development. Merge syndication and repeated reporting on the same development. Select the four main features only after both current-period searches; give every other distinct, verified current report a bilingual brief. Add a missed previous-period report to its original edition in the same publication. A genuine new development may have its own dated story.

Use public credit, stable source links and only released portal excerpts and photos. Check the archive including Issue 01 for duplicates. Keep search working notes transient. The published record consists of the editorial material and its sources.

## Find photographs for each feature

For new features, promotions from briefs and revised stories, inspect the original report's images and gallery. Search again for the event title in BM and English, the organiser's public albums, campus and faculty pages, panellists, venue and date. Verify the depicted event against captions, signage and dates. Apply clearance to the specific story or asset. Use a matching cleared portal photo or publish original photos with credit, captions and dimensions through the existing sourceGallery format. Keep the full frame. Write captions that distinguish an advance poster or an archive image from coverage of the actual event.

When a usable original is unavailable, leave `illustration` unset to use the topic-matched pool. The reader rotates the least recently assigned illustrations across published issues and avoids repeats within an issue while alternatives remain. For a specific editorial fit, set `illustration` to a scene key from public/jalinan-illustrations.js (for example `arts-vfx`) or a legacy key in public/jalinan.js. Keep the bilingual AI label visible. These scenes illustrate a subject and must never be credited or captioned as photographs of named people or actual events. Continue publication without asking the owner to supply pictures. Recheck the previous issue's illustrated features for newly published originals during the weekly lookback. Verify the leading image and credit in each revised live feature in both languages.

## Select four features

| Slot | First choice | When a fresh story is missing |
| --- | --- | --- |
| Cover story | A verified development of wide alumni interest | A dated heritage feature from the archives, or an explainer on a lasting question relevant to alumni. |
| Alumni spotlight | A new achievement or interview | A sourced profile of a real graduate or group from the archives, or a documented career path. Confirm the UiTM connection and date all past appointments or achievements. |
| Alumni in action | A new campus or community contribution | Revisit a documented alumni project with its original year, or write a practical guide showing how a graduate could make a similar contribution. Identify suggested steps separately from recorded events. |
| Follow-ups and opportunities | A documented development or confirmed opening with current dates | A useful guide to an actual alumni service, or a dated retrospective with a documented outcome. Recheck service instructions and active opportunities at release. |

Keep the four articles distinct. Prefer an unused verified angle from a different campus, field or cohort. Treat previous stories and sources as used. The single explicitly labelled JALINAN Revisit described below is the exception. Do not imply that an old event, post or award happened this week. Never invent a person, quote, outcome, open application or portal submission. Use the publisher’s source date for a dated report. For an undated official guide, use the access date and set dateType to accessed. Provide HTTPS links readers can open.

## Newsletter from Issue 04 onward

The public issue link opens the responsive BM/EN newsletter. Choose the verified story most likely to interest UiTM alumni across all sections. Set draft.newsletterLead to its story key and write short, accurate newsletter.ms and newsletter.en teasers on each story. Use the same lead in both languages. Keep the existing story array in publication order for stable article links. The reader places the lead first, followed by two cards, a full-width story row and, where available, opportunities and briefs. The full magazine and the original article links remain available. Before release check the issue landing page in both languages, including the lead, visual credit, story links and mobile layout.

## Prepare the book

Keep the same eight sections in both languages, in this order: front cover, editor’s letter, clickable contents, cover story, alumni spotlight, alumni in action, follow-ups and opportunities, then credits and a separate back cover. The reader supplies the UiTM logo, issue number, date, lead, two teasers, contents, credits and back-cover links. Aim for about 16 A4 pages as the material warrants. Use Issue 01 as a guide to depth. Write the letter around the actual selection. For an all-alternative issue, introduce the theme and the time periods covered.

Supply four slots in the order above. The section keys are cover, profiles, campus/giving and followup/opportunities/guide. Use format report for fresh news, archive with its original numerical year for historical coverage, explainer for the cover, career for a sourced career path, practice for a contribution guide or guide for a service guide. Each supplied story has a unique key, BM and EN titles and paragraph arrays, and dated sources. Cleared photos also need a photo ID and public credit. The reader labels alternative formats in both languages.

For the optional **Berita Ringkas Alumni / Alumni News in Brief** section, supply a single draft-level `briefs` array covering both periods. Each item has a stable event `key`, a `source` with publisher `label`, original HTTPS `url` and publication `date` (YYYY-MM-DD), and `ms` and `en` objects each with a `title` and a short `summary`. Write one or two sentences in each language. Omit the array or use an empty array when every verified report is already featured. The publisher assigns briefs by date, preserves article links and issue numbers, and marks a revised earlier issue. Preview the assignments before committing. For the live check, open each affected issue’s contents and confirm the section and its source links.

1. Prefer current reports. For each remaining slot, write a new sourced alternative or use null to select an unused item automatically from scripts/jalinan-reserve.json. Use four nulls when all four sections need reserve articles. Run a preview with an input such as `{"outcome":"published","stories":[null,null,null,null]}`:
   `node scripts/jalinan-publish.js YYYY-MM-DD draft.json --preview`
2. Read the selection and check its sources. Keep sound historical material, recheck changeable details, and replace any unsuitable item explicitly. Write an original bilingual letter about the actual articles and supply it as `"letter":{"ms":"…","en":"…"}`. Run the same command without --preview. The publisher validates bilingual copy, order, unique sources, dates and one edition per Monday–Sunday Malaysia week.
If fresh reporting, reserves and newly researched alternatives for a section are exhausted, use at most one JALINAN Revisit in the whole book. Set its format to revisit, give it a new story key and cite the original evidence. Supply the original issue number, publication date, one-based article position in its printed order and an original bilingual note explaining why this feature matters now. For example, the metadata is `"revisit":{"issue":1,"article":2,"date":"2026-11-12","note":{"ms":"…","en":"…"}}`. The reader links directly to the original feature. Do not revisit a prior Revisit or use it as a routine reserve. Use it only when needed.

3. Maintain at least one unused, publication-ready piece for each slot. After drawing a reserve, research and add a different replacement for that slot to scripts/jalinan-reserve.json. An exhausted reserve calls for fresh research and writing in that run. Never reuse a spent piece or record a quiet/held week merely because news is scarce. If replenishment fails after a full issue is ready, release the verified book and flag which reserve to replenish.
4. Run `npm test`, inspect the changes, recheck the pause switch and any clearance, and commit the archive plus any reserve updates atomically to main with its original parent. Use a non-forced Git update or the connected GitHub tree/commit/ref update with the expected parent SHA. Reload and reapply if main changed. Verify the resulting archive and https://uitm-alumni.com/api/jalinan/desk after its cache refresh.
5. If publication or source verification is genuinely blocked despite retries and alternatives, report the specific blocker privately. Leave the successful release date and issue number intact. The portal’s editorial controls still support pausing, corrections and withdrawal of released excerpts.

### JALINAN email
The bilingual inbox preview for each published newsletter is at `/jalinan/email/4` (replace 4 with the issue number). Each email invites subscribers to read the linked issue in Malay and English. Only the issue number and destination change.

Verify `uitm-alumni.com` in Resend and create a dedicated JALINAN subscriber segment. Set `JALINAN_RESEND_API_KEY` and `JALINAN_RESEND_SEGMENT_ID` in private Heroku config. The key needs contacts, email and broadcast access. Signups open when `JALINAN_SIGNUP_ENABLED=true` is also set. Subscribers explicitly request an email, then confirm through the link within 24 hours. The newsletter footer shows the signup link once enabled.

Run `node scripts/jalinan-mail-draft.js 4` once to create the Issue 4 draft. This command creates a fresh draft each time. Use the draft in Resend for a private test. The web publishing schedule does not send emails.
