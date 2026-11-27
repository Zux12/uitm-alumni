# Publishing JALINAN

The Friday editor writes and publishes a complete UiTM alumni magazine in Bahasa Malaysia and English, including in weeks with no new announcements. Use Malaysia dates. Issue 01 is in the original reader. Issue 02 and subsequent editions are in the archive.

## Select four pieces

Read the main branch of Zux12/uitm-alumni and its archive. Read the pause switch and cleared briefs at https://uitm-alumni.com/api/jalinan/sources. Stop if paused. If the switch is unavailable, retry and flag a continuing failure to the owner. Check the current Malaysia week for an issue already published before writing again.

Look first for fresh, distinct, verifiable reporting since the last edition. Review UiTM NewsHub, branch campuses, faculties, alumni chapters, partners, original reporting and cleared portal briefs. Read the sources and check Issue 01 as well as the archive for repeats. Use only a brief’s released excerpt and cleared photo, with its public credit and stable source URL. If an individual source is unavailable, use another or an eligible reserve. Confirm the pause state and clearance again before release.

| Slot | First choice | When a fresh story is missing |
| --- | --- | --- |
| Cover story | A verified development of wide alumni interest | A dated heritage feature from the archives, or an explainer on a lasting question relevant to alumni. |
| Alumni spotlight | A new achievement or interview | A sourced profile of a real graduate or group from the archives, or a documented career path. Confirm the UiTM connection and date all past appointments or achievements. |
| Alumni in action | A new campus or community contribution | Revisit a documented alumni project with its original year, or write a practical guide showing how a graduate could make a similar contribution. Identify suggested steps separately from recorded events. |
| Follow-ups and opportunities | A documented development or confirmed opening with current dates | A useful guide to an actual alumni service, or a dated retrospective with a documented outcome. Recheck service instructions and active opportunities at release. |

Keep the four articles distinct. Prefer an unused verified angle from a different campus, field or cohort. Treat previous stories and sources as used. The single explicitly labelled JALINAN Revisit described below is the exception. Do not imply that an old event, post or award happened this week. Never invent a person, quote, outcome, open application or portal submission. Use the publisher’s source date for a dated report. For an undated official guide, use the access date and set dateType to accessed. Provide HTTPS links readers can open.

## Prepare the book

Keep the same eight sections in both languages, in this order: front cover, editor’s letter, clickable contents, cover story, alumni spotlight, alumni in action, follow-ups and opportunities, then credits and a separate back cover. The reader supplies the UiTM logo, issue number, date, lead, two teasers, contents, credits and back-cover links. Aim for about 16 A4 pages as the material warrants. Use Issue 01 as a guide to depth. Write the letter around the actual selection. For an all-alternative issue, introduce the theme and the time periods covered.

Supply four slots in the order above. The section keys are cover, profiles, campus/giving and followup/opportunities/guide. Use format report for fresh news, archive with its original numerical year for historical coverage, explainer for the cover, career for a sourced career path, practice for a contribution guide or guide for a service guide. Each supplied story has a unique key, BM and EN titles and paragraph arrays, and dated sources. Cleared photos also need a photo ID and public credit. The reader labels alternative formats in both languages.

1. Prefer current reports. For each remaining slot, write a new sourced alternative or use null to select an unused item automatically from scripts/jalinan-reserve.json. Use four nulls when all four sections need reserve articles. Run a preview with an input such as `{"outcome":"published","stories":[null,null,null,null]}`:
   `node scripts/jalinan-publish.js YYYY-MM-DD draft.json --preview`
2. Read the selection and check its sources. Keep sound historical material, recheck changeable details, and replace any unsuitable item explicitly. Write an original bilingual letter about the actual articles and supply it as `"letter":{"ms":"…","en":"…"}`. Run the same command without --preview. The publisher validates bilingual copy, order, unique sources, dates and one edition per Monday–Sunday Malaysia week.
If fresh reporting, reserves and newly researched alternatives for a section are exhausted, use at most one JALINAN Revisit in the whole book. Set its format to revisit, give it a new story key and cite the original evidence. Supply the original issue number, publication date, one-based article position in its printed order and an original bilingual note explaining why this feature matters now. For example, the metadata is `"revisit":{"issue":1,"article":2,"date":"2026-11-12","note":{"ms":"…","en":"…"}}`. The reader links directly to the original feature. Do not revisit a prior Revisit or use it as a routine reserve. Use it only when needed.

3. Maintain at least one unused, publication-ready piece for each slot. After drawing a reserve, research and add a different replacement for that slot to scripts/jalinan-reserve.json. An exhausted reserve calls for fresh research and writing in that run. Never reuse a spent piece or record a quiet/held week merely because news is scarce. If replenishment fails after a full issue is ready, release the verified book and flag which reserve to replenish.
4. Run `npm test`, inspect the changes, recheck the pause switch and any clearance, and commit the archive plus any reserve updates atomically to main with its original parent. Use a non-forced Git update or the connected GitHub tree/commit/ref update with the expected parent SHA. Reload and reapply if main changed. Verify the resulting archive and https://uitm-alumni.com/api/jalinan/desk after its cache refresh.
5. If publication or source verification is genuinely blocked despite retries and alternatives, report the specific blocker privately. Leave the successful release date and issue number intact. The portal’s editorial controls still support pausing, corrections and withdrawal of released excerpts.
