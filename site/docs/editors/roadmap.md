---
title: Roadmap
sidebar_position: 2
---

# Roadmap

What's done, what's next, and what's deferred.

## Next

### Kickstart Orienteering program (after the conference)

- **Kickstart action items live in the tracker.** The "To do" tab of the Kickstart Orienteering Tracker (Google Sheets, linked from CLAUDE.md) holds the current list, including what the first cohort needs (training, YMP guide, email templates, consultation agendas, kit contents) and the decisions deferred until later (pricing for remote schools, in-person add-ons, cohort size, funding plan). Keep it there rather than copying it here.

- **Repointing go/signin (done October 2026).** The sign-in link used a "SHAPE CO" tag for the conference and now goes to the plain form link. For a future conference, put a new tag in `site/static/go/signin/index.html` (the file's comment explains the three places to change). The printed QR codes never need to change, because they point at the go link and only its target changes.

- **Revisit Monday.com for local partner contacts.** For the first cohort, the Local partners and Contact log tabs in the Kickstart tracker (Google Sheets) hold the people who may help NG locally (RMOC and others) and our interactions with them. NG keeps its other contacts in Monday.com. Sheets is easier to work in for now, but once the partner list is stable, decide whether to move it to Monday. The Local partners columns mirror Monday's usual contact fields, so a CSV import should work. Note that the Contact log also feeds the applicant Tracker's Last contact and Minutes spent, so moving partner logging would mean keeping applicant logging in Sheets.

### Teacher course (Kickstart Orienteering online training)

The course design is in the Google Doc "2026 Curriculum Training" (syllabi, units, hours, certificates, accreditation options, staff time, platform options). October 2026: a prototype of the "app-like site" option is built. Units 1 to 5 are in `content/training/`, rendered as unlisted pages at `/training/`, with an AI tutor on each unit page (the `/tutor` endpoint in `ai-advisor/app.py`). Next:

- **Try it.** Staff and testers (Dave Yee) are working through Units 1 to 5 and noting what feels wrong.
- **"How to do this course" video or instructions (Barb, December 2026).** A short explanation at the start of the course of how a unit works: read the unit, talk it through with the tutor, check the box it writes, press Send to Navigation Games, come back after doing something away from the screen.
- **Separate the unit's information from the tutor (Barb, December 2026; raised before).** Picture a short title and summary at the top, then the tutor conversation on the left and everything else for the unit (page text, links, videos, assignments) on the right, side by side, plus a clearer tracker of where the teacher is in the unit and what's left before it's done. Phones need a different layout. Design options are being explored in a separate session (December 1, 2026).
- **Try the same Unit 1 on a course platform** (Thinkific or LearnWorlds free trial), embedding the tutor, and compare effort and feel. Decide on the platform before the first cohort.
- **Units 6 to 8 (first drafts, October 2026).** Unit 6 (your map and your courses), Unit 7 (a short reflection after each class, one conversation that continues from class to class) and Unit 8 (next year and beyond) are written. Try them with the first cohort. Still to write: the In-depth course additions, and the map-reading and course design guides Unit 6 leans on.
- **Sign-in and saved progress (live October 2026).** The tutor requires sign-in, with Google or an emailed sign-in link, and picks up each teacher's latest conversation per unit and their profile from the conversation log, on any device. Progress is matched by email address, so a teacher who uses two different addresses gets two separate records. Sign-in emails come from president@navigationgames.org until the course address exists (switching is one command, in `ai-advisor/README.md`). Later, if the course grows, move progress from the log sheet into a real datastore (for example Firestore), since rebuilding from the sheet reads every row. Renaming a unit file still orphans its saved conversations.
- **Submitting deliverables (built October 2026).** "Send to Navigation Games" emails the reviewer and the teacher, and logs a Submissions tab. Unit 5 offers a class calendar file. A weekly check-in email (`ai-advisor/course-checkin.gs`) lists who has gone quiet, for staff to follow up. Still to build: certificates, and reviewer replies inside the course instead of by email.
- **Tutor voice (built October 2026, needs setup).** Each tutor message has a Listen button, and a "Read the tutor's message out loud" switch (off by default) plays each new reply, in an ElevenLabs voice. Barb is making an instant clone of her voice. Setup is "Tutor voice setup" in `ai-advisor/README.md`, then a Cloud Run redeploy. The voice is labeled as an AI voice (`TUTOR_VOICE_LABEL`), only the tutor's own replies can be read, and each teacher has a daily character allowance. Next: a microphone button for speaking answers. Later idea: different staff voices (Ethan, Kieran, Melanie) for different kinds of communication or parts of the course.
- **Check that history caching works (Barb).** Commit `75cb855` caches the conversation history for the tutor and advisor, which should cut a teacher's Anthropic cost for the whole course from about $10 to $3–6. Cloud Run was redeployed with it on October 25, 2026. To check it, send the tutor 4 or 5 messages, a minute or two apart. Then open console.anthropic.com > Usage, group by token type, and look at today. "Cache read" tokens should be most of the input, and "Input" (uncached) should be small. If cache read is near zero, tell Claude.
- **Consider an existing course platform (future).** For easier maintenance, revisit platforms such as Thinkific, LearnWorlds or MoodleCloud once the course settles: they handle progress, reminders, certificates and payments, so NG would maintain only the tutor. Keep the content files as the source either way.
- **Massachusetts DESE PD provider registration (apply June 2027).** Registered providers can award PDPs to Massachusetts educators, for approved topics only. DESE takes applications once a year, June to early September (2026's window closed September 8), and decides in one to two months. To prepare: read DESE's provider guidelines and application template and ask provdev@mass.gov what it needs; map the course to the Massachusetts Standards for High Quality Professional Development; pick the topics (physical education, maybe social-emotional learning); keep evidence from the first cohort (hours, completion, feedback, sample work with permission); and set up attendance, completion and certificate records. Details in the course design doc under Certificates and accreditation.
- **Activities progression video and playlist (Barb).** Course Unit 3 (Teaching the Activities, November 2026; Units 3 and 4 were swapped so teachers see the activities before the lesson plans) walks through Boundary Run and Gathering, Explore & Find, Animal-O, Geometric-O, and courses (Score-O, Point-to-Point). Wanted: a 2-minute video showing that progression with kids doing each activity, and a YouTube playlist that queues the activity videos in order. Existing videos: Boundary Run and Gathering (lD0_AKjR_Ic), Animal-O with Cambridge Camping (DhSJ-nxsQiI), Animal Orienteering for Instructors (rok2Ghx3fq4, the Animal-O video in Unit 3 since November 2026), Geometric-O in action (-Nk2K_QQ89s), Basketball-O (HKYcVCUWYQ8). No footage on the site yet for Explore & Find, Score-O or Point-to-Point; check the Video and Photo Index. Once the playlist exists, add playlist support to the `<YouTube>` component and put it at the top of Unit 3.
- **Edit the captions on the Animal Orienteering for Instructors video (Barb).** The captions on YouTube video rok2Ghx3fq4 need a few changes. It is now the Animal-O video in course Unit 3, so teachers see it early.
- **Redo the Navigation Games video (soon).** Barb's video about Navigation Games, made during the pandemic, needs a new version. Meanwhile Unit 2 shows the IOF's competitive orienteering video, and the about-a-minute orienteering video (youtube.com/watch?v=DXww8ssF6uo) could go on the About Orienteering page.
- **Decide: a community for all Navigation Games educators.** Cohort groups close when the course ends (see "A cohort group from start to finish" in `ai-advisor/README.md`). Teachers from different cohorts, camps and earlier programs such as the 2026 MOOR schools have more to share than a cohort of six, so consider one place for all of them. Choices:
  - **One "Navigation Games Educators" Google Group (recommended to start).** Free, works with school email addresses, has a web forum view, and staff already run cohort groups the same way. Each cohort's closing email invites people in. Cost: an owner and 15 to 30 minutes a week of moderation, plus a monthly post from NG (a school photo, a new activity, a question) so it doesn't go quiet.
  - **A hosted forum such as Discourse.** Better for browsing and searching by topic, but it costs money each month and adds another login. Worth it only once the Google Group is busy enough that people can't find old threads.
  - **Facebook groups, Slack or Discord.** Not recommended: school networks often block them, and some teachers won't use personal social media for work.

  Decide who would own it before starting. A community nobody posts in is worse than none.
- **Check what Anthropic and ElevenLabs do with the data we send (Barb, December 2026).** Find the current terms for the API accounts: how long each keeps what we send, and whether either uses it to train models. The tutor sends full conversations, profiles and plans to Anthropic, and the tutor's reply text to ElevenLabs. Then update `site/src/pages/privacy.md` (the "Services that receive your text" list) to say what the terms are, and check that the cloned-voice consent is on file.
- **Automated deletion of a teacher's data (December 2026).** Today a deletion request means someone removing rows by hand from the log sheet, CourseAccess, Submissions, PageFeedback and the Kickstart Tracker, and from the Cloud Run logs. Build one process that, given an email address, finds and removes that person's rows everywhere (and removes them from the cohort Google Group), and records that it was done. The privacy notice promises an answer within 30 days; this makes that quick and reliable.
- **Check Cloudflare Web Analytics terms (December 2026).** The privacy notice says it sets no cookies and does not follow people from site to site, taken from our own README. Confirm that against Cloudflare's current documentation and fix the notice if it differs.
- **Certificates and the privacy notice (December 2026).** Certificates are not built yet. When they are, add what we record about them (name, date, units completed) to `site/src/pages/privacy.md`. Anything else new the course collects needs the same: update the notice and its date before it goes live.
- **Content the course needs** is listed under the Phase 1 table in the course design doc (training videos, model opening briefing, printables, map-reading and course design guides, PD credit request handout).

### Site navigation redesign

Design decisions in `notes/site-navigation-redesign.md`. The hub is done. July 2026: school landing page enriched (constraints, standards, one-setup-many-classes, year-over-year, administrators section, broader teacher audience); How to Use This Site got a site map tree and a broadened "For teachers" section; Quick Start and Home link to About Orienteering; sidebar now actually expands on landing pages (fixed a baseUrl bug that had silently disabled the path matching). Remaining:

- **Dedicated "teaching orienteering at school" page (maybe).** The school landing page now covers constraints, multi-grade days, and year-over-year progression at summary level. Decide whether a deeper standalone page is still needed, or whether the landing page treatment is enough. Future bridge to the Clubs audience.

### Completing Version 1 of the curriculum

- **Incorporate Kieran's feedback.** Kieran makes notes separately (not editing in GitHub or Google Docs). Barb works with Claude to incorporate his feedback into the content files.

- **Review all scripts and circle back to Erkan and Mikayla's scripts.** Compare the current activity and lesson content against the delivery scripts written by Erkan Sezgin and Mikayla Moss to make sure nothing important was lost or contradicted.

- **Compare all activities to edited one-pagers and full versions.** Where edited one-pagers or full activity write-ups exist (especially those developed by Kieran), compare them against the current activity pages and incorporate any missing content or corrections.

- **Review the updated video scripts.** The scripts were restructured in July 2026 to match the current Grade 3-5 lesson sequence (including new scripts for Map Symbols and Orienteering Course). They need a human read-through before video production. Scripts for K-2, 6+, and camp lessons do not exist yet.

- **Animal-O 2-minute video.** Draft beat sheet is in the [Animal-O video script](video-scripts/activities/animal-o.md) (October 2026). It complements the existing "Animal Orienteering for Instructors" video. Next steps: write out the final narration; find raw footage for the Tips and Reflection sections; make Google Slides diagrams with voiceover where there is no footage; produce it.

- **Short videos for other activities.** Use the same 2-minute format (Objective, Set up, How to play, Variations, Tips, Reflection, Key points, "Have fun navigating!") for the other core activities. The 2019/2023 planning doc ("Updated 2023 Third Grade Curriculum Videos", linked from the Animal-O video script) has outlines for Boundaries, Gathering, Score-O, and others. Needs a common 3-5 second intro and outro shared by all NG instructor videos (outro: "Navigation games teach useful life skills." plus links to the curriculum and website). For the Explore & Find video, use the Cambridge Camping clip at 1:13-1:32 of a camper describing where the animals are.

- **Animal-O with electronic timing video.** A separate video for teachers who have electronic timing. Reuse footage from the unfinished "Animal O Draft Video" and "How to play Animal Orienteering." Activity videos should otherwise not show electronic timing.

- **Fix the 2023 Navigation Games interview video (V0195, "NG Sponsors video").** Ethan Childs, Tony Siddall and David Landrigan on what kids get from orienteering, edited by Tom Dagicour (6:50). Being published as is (December 2026). When someone next edits it: correct "Ethan CHILD" to "Ethan Childs" in the credits, and finish the copyright line, which stops at "all rights". Also worth fixing then: the raw 360 camera footage at 3:35 to 3:52 and the near-silence around 3:30. Once it is on YouTube, consider embedding it on the curriculum [About](/about/) page.

- **Remove the stale `content/video-scripts/` copies.** The published scripts are in `site/docs/editors/video-scripts/`. The old copies in `content/` have drifted and are easy to edit by mistake.

- **More visuals.** Activity pages and lesson plans need more photos, diagrams, and setup images throughout the curriculum.

### Curriculum design

- **Consistent role vocabulary.** The progression defines roles (Finder, Hider, Helper, Spectator) and the lesson plans use Navigator and Checker, but the terminology is not yet consistent across all activities and lessons. We need to decide on a single set of role names, grounded in what matters for orienteering, and use them everywhere.

- **Year-over-year progression within a grade band.** Summary guidance now lives on the school landing page (July 2026): repeat the same lessons with harder variations; advance bands when ready. Still to do: per-lesson "second year" notes, or a returning-students page with concrete examples.

- **Single-setup, multi-grade teaching.** Summary guidance now lives on the school landing page (July 2026). Still to do: a concrete reference table of which activities share which setups (animal checkpoints + corner cones vs. Score-O markers), possibly on the equipment setup pages.

- **Outside resources.** Done at summary level (July 2026): "Beyond school and camp" section on About Orienteering and "Get Involved in Orienteering" links on Resources (clubs, OUSA, IOF, Rogaine, adventure racing; URLs verified July 2026). Could later add guidance on when students are ready for each.

- **Road Block online.** A version of the trail network game (`notes/map-games.md`) where real people play the dots online, each choosing their own route on the map. Builds on the November 2026 simulator (https://curriculum.navigationgames.org/games/road-block.html). Later.

- **District-wide progression across grades.** An administrators section on the school landing page (July 2026) sketches the vision: align with district goals, champion, workshops, maps and materials, co-teaching, ongoing consultation, after-school teams, parent involvement. Could grow into a dedicated administrators page with case studies (e.g., Cambridge Public Schools partnership).

### Content gaps

- **Companion activities without links.** Companion activities referenced in lesson plan cards should link to the parent activity page where they are described (as Animal Relay in 3-5 Lesson 2 now does). Still to check:
  - Geometric Readiness (3-5 Lesson 3, companion of Geometric-O)
  - Symbol-O (3-5 Lesson 4, companion of Map Walk)
  - Find the Cone (3-5 Lesson A and K-2 Lesson 6, companion of Geometric-O)

- **Background PDFs.** No source PDFs exist yet for Score-O, Map Walk, or several companion activities. Existing PDFs cover Boundary Run, Gathering, Animal-O, Geometric-O, Napkin-O, and Pacman-O.

- **Content alignment.** Goals, vocabulary, and delivery steps should be reviewed across activities and lessons to make sure they use consistent language and that short/long goal versions say the same thing. In particular, each lesson's orienteering goals should be consistent with (and traceable to) the goals of the activities it references. Currently there is no programmatic check for this; consider adding a build-time validation that cross-references lesson goals against the goals of their component activities.

- **PE standards audit after editing rounds.** After each major round of curriculum editing, verify that the SHAPE America standards mapping is still valid. Check both the reference page (`site/docs/reference/frameworks/pe-standards.md`) and the PE Standards section within each individual lesson. Lesson delivery changes can invalidate a standard citation (e.g., removing pair work removes the basis for a social skills indicator).

- **Camp activities still needing write-ups.** Written in July 2026: Vampire-O and Capture the Flag-O (standalone pages from the one-pager summaries), Description Relay (Symbol Relay variation), Memory-O (Point-to-Point variation), Compass Spider (Star Relay variation). Star-O confirmed as Star Relay under another name; the alias is noted on the page. Still without write-ups: Compass Segments (session 5), Friendship Relay (groups of 3 split checkpoints by ability, meet at a common point), and Poly-dot-O from Marius's June 2026 audit.

- **Symbol Relay cards.** Symbol Relay now has a standalone activity page, but still needs a complete set of symbol relay cards (only a partial set exists). Decision: use **ISSprOM** symbols, with a schoolyard-specific subset for schools (paths, buildings, fences, etc.) that camps would not need. The existing partial set (`background/symbol-relay-cards.pdf`) has 8 ISOM terrain symbols only. Plan is to export clean vector images from OCAD (SVG or PDF export from a legend), then isolate individual symbols for card printing. Waiting on Kieran for an OCAD source file.

- **Review camp lesson plans against source materials.** The 9 camp lessons are first drafts. Design Meeting #3 video transcript has been mined; remaining sources to check: Google Site content, slide deck details, and other Camp Belknap video transcripts (when available).

- **Course design reference content.** White/Yellow/Orange course difficulty levels are now described in Camp Lesson 6 delivery notes, but could become a standalone reference page or setup guide with diagrams showing checkpoint placement principles (controls must be on distinct features, progression from path junctions to off-trail locations).

- **Printable materials for Basketball-O and Geometric-O.** Teachers still need to make or find the maps/court diagrams for these. Provide downloadable PDFs (court layout for Basketball-O, pattern templates for Geometric-O) so teachers can print and go. (Basketball-O was removed from the Quick Start "easy setup" list in July 2026 for exactly this reason; it can return once printables exist.) Same need for Animal-O clue sheet PDFs, so people can print their own.

### From the June 2026 feedback round (see notes/2026-spring-summer-feedback-plan.md)

- **Print/one-pager fixes.** Done at CSS level July 2026 (print expands all tabs with print-only section headings; one-pager print styles tightened). Needs a real print test by Barb to confirm the one-pager now fits a page; further tightening if not.
- **Activity card and popover polish.** Show duration on activity cards; make popover behavior consistent everywhere; add a visual cue that a link opens a popover; consider a larger popover. Add images to MaterialLink and VocabLink popovers. (Large activity icons on cards done July 2026.)
- **K-2 vs 3-5 clue-sheet lesson differentiation.** Make the two lessons visibly different (K-2 slows Animal-O down; 3-5 moves to checking and partner roles faster).
- **Advisor frontend starter tips.** Show example prompts above the chat input ("Tell me your grade level, space, and how many sessions...").
- **Deferred by Barb, revisit later:** sidebar-collapse discoverability, Level 1/2/3 framing for the curriculum, camp "session" vs "lesson" naming.

- **Leave No Trace page.** The current draft needs a tone revision so it feels natural and confident rather than justifying orienteering's existence. The core message is simple: orienteering is low-impact, and here is what to teach when you are in wilder areas.

### Design system

- **Extract shared CSS into reusable classes.** Button styles, popover styles, and other visual patterns are currently duplicated across component CSS modules. Pull shared styles into a single stylesheet so components reuse the same classes.

### Camp curriculum (from the December 2026 comparison with the old Google Site)

- **Review and revise the relay cards.** First versions of the Symbol Relay and Description Relay cards are linked from the [Symbol Relay](/activities/core/symbol-relay) page (December 2026). Try them with a group, then check the choice of symbols. The clue sheet maker's Symbol-O set still says "Drinking Fountain" and "Bench"; consider "Water feature" and "Man-made object" there too. The full activity write-up on the old Google Site is a placeholder.
- **Vampire-O in the camp lessons**, as a variation on Score-O. It has an activity page but is not in any camp lesson.
- **All-Camp Team Treasure Hunt.** It is named as the culminating activity but has no plan.
- **Drop-in format.** Some camps let campers choose each day whether to come. Consider adding guidance for new and returning campers in the same session.
- **One camp shopping list** with quantities (20 checkpoint flags, 20 pin punches, compasses, flagging tape, 10 to 15 night controls).
- **Camp planning videos.** Review the three Camp Belknap meetings (#2 to #4, transcripts in Drive with the recordings) for material to add. Meeting #1 has slides but no recording found.
- **Why orienteering page.** Consider bringing over from the old page the shrinking "home range" study (Rissotto and Tonucci 2002), the hippocampus and navigation paper (Buzsaki and Moser 2013), the adventure education review (Lee and Zhang 2019), the screen time contrast, and the mention of testing curricula with schools in math as well as PE.

- **Clue sheet maker.** Finish it, including Symbol-O clue sheets, and get the word out.

### OUSA skill levels table

- **Make the [OUSA skill levels table](/reference/frameworks/ousa-skill-levels/) more accurate.** Show plainly what we don't cover, what the camp progression covers but the school one doesn't, and why. Check skills such as orienting the map with a compass, the safety procedures, and judging how much of a leg is completed.

### Old Google Site

- **Workshops we've delivered (Barb).** Move this information off the old Google Site to a site that is easier to maintain.

### Build and tooling

- **Test deployment for the advisor and course tutor.** Deploying with `gcloud` from a laptop sends whatever is in the folder to production, including another branch or uncommitted edits. Add a way to try changes first, such as a Cloud Run revision with no traffic (`--no-traffic --tag test`) or a second service, and a deploy script that stops unless the folder is on `main`, clean and up to date. A test copy should not write to the real conversation log or email real reviewers.

- **Automate content build on GitHub.** Right now, editing a content file on GitHub does not regenerate the site pages. The CI workflow runs the build, but the generated output is not committed back.

- **Content spec document.** Extract the rules content files must follow (required sections, frontmatter fields, goals format) into a standalone document. Use it as a reference for editors and as the source of truth for test generation.

### Site features

- **Grade band expansion.** K-2 and 6+ lesson plans exist but need further editing passes. Camp Intro and Skill Development curricula have first-draft lesson plans.
- **Search.** Docusaurus has built-in search (Algolia or local). Not yet configured.
- **Move videos to Vimeo (ad-free).** All site videos are YouTube embeds, and YouTube can run its own ads on them, even from a channel that isn't monetized. A paid Vimeo plan has no ads. This means re-uploading the videos and changing the `<YouTube>` component (or adding a Vimeo one). Since November 2026 the embeds set `rel=0`, so suggested videos at the end come only from NG's channel. The clips waiting to be uploaded are in the "For YouTube" tab of the Video and Photo Index; upload them straight to Vimeo if this happens first.
- **Downloadable materials (PDFs) with some access control.** Barb wants to work on the materials, especially PDFs NG can offer on the site (November 2026). Today people fill out a Google Form before they get access to the PDFs. To decide: which PDFs to offer, and how to gate them on the site (for example, the existing site sign-in or an email sign-in link instead of the form), and how the Materials Index and lesson pages link to them. Course Unit 3 (November 2026) asks teachers to do a dry run before their kit arrives, and for now tells them to write to admin@ for the animal markers, clue sheets and Geometric-O maps; link the PDFs there once they're on the site.
- **Print styles.** The one-pager view works but could use CSS refinement for clean printing.
- **AI lesson plan advisor enhancements.** The advisor is live at `/plan-my-lessons/`. Remaining work: follow-up survey link at end of conversations, curriculum Q&A mode (answer specific questions like "give me the script for Animal-O"). Done July 2026: generated site map (`ai-advisor/site-map.md`, rebuilt by the content build script) is appended to the system prompt so the advisor can route people to real pages; requires a Cloud Run redeploy to take effect. See the [detailed plan](https://github.com/Navigation-Games/curriculum/blob/main/notes/ai-lesson-advisor-plan.md).
- **Conversation review.** Live. Staff review advisor conversations and leave feedback at `/review-conversations/` (linked from For Editors). Periodically: review the accumulated feedback with Claude and update the advisor system prompt. Setup details in "Conversation review setup" in `ai-advisor/README.md`.
- **Page feedback.** Live. Every docs page has a "Was this page helpful?" widget (thumbs + optional comment) below the footer. Results go to the PageFeedback tab of the advisor log sheet. Future: curate the best comments into "From teachers" sections (see the advisor plan notes).

- **Site sign-in.** Done July 2026 (see CLAUDE.md "Site sign-in"): any Google account = viewer (100 advisor messages/day, unlimited verified feedback); navigationgames.org = manager (no advisor limit, For Editors visible). Remaining: verify the OAuth consent screen is External and published (required for non-staff sign-in), and redeploy the advisor backend.

- **Mine the Cambridge Grade 3 V6 lesson plans** (`background/cambridge-grade-3-lesson-plans-v6.md`, 2019). Do NOT use its SHAPE standards (outdated) or substitute its lesson content for current material. Worth mining from "About these lessons": the Observation and Mindfulness essay and "Maps tell you how to find things" (start with non-map ways of communicating location) could join the Progression concept notes or About > Concepts. Its isometric map introduction (Where's Waldo-style pictorial maps as a bridge before real maps) is not in the current curriculum and could become a readiness note on Geometric-O or Map Walk. Roles content is already captured in Progression concept #26.

- **Camp Belknap case study.** The one remaining item from the April 2026 ACA podcast prep (the safety checklist, ways-to-use list, budget guidance, three first steps, and Adapting for All Learners page were all written in July 2026). A short "how one camp built a program" story: YMP map, design meetings, tailored curriculum, staff training, multi-year progression. Could live on the camp landing page or as its own page.

## Deferred

These activities are set aside and not part of the current curriculum structure:

Corridor-O, Scooter-O, Tabletop-O, String-O, Tarzan-O

Maze-O now has a short write-up on the hand-maintained [More Games](/activities/more-games) page (November 2026), from the NG Maze-O one-pager and full description. The other deferred games could go there too, as short entries rather than full activity pages. The page embeds a YouTube video of Ethan running Maze-O.

## Done

- Electronic Timing moved into the curriculum (November 2026) from the Google Site and the EasyGecNG Operation Tutorial and installation Docs: overview, equipment and cone toppers, installing, running EasyGecNG, troubleshooting, and SI box maintenance, under Reference > Equipment & Materials > Electronic Timing. The full text is also generated into the advisor's prompt (`ai-advisor/electronic-timing-guide.md`). District logins and staff-only links stayed out. Still to do: point the Google Site's Electronic Timing pages to the new ones; ask the EasyGecNG team whether the release should come with the red "easy" Desktop icon (installing v1.1.2 doesn't create one, so the Running page doesn't show it); replace the photo of the "Erreur d'écriture" access denied message on the Troubleshooting page with a screenshot
- Animal-O videos (October 2026): Cambridge Camping video added to the activity page; tips for checking students go in order without electronic timing; video sources (videos, slide decks, planning doc) recorded in the video script; 2-minute video draft with a coverage check against the activity page
- Content build system: clean Markdown content files generate MDX site pages
- 8 core activity pages: Boundary Run, Gathering, Animal-O, Clothespin-O, Geometric-O, Map Walk, Score-O, Point-to-Point
- Symbol-O (7th core page, already existed)
- Vocabulary decision: use "checkpoints" consistently; glossary notes the orienteering term "control"
- 7 lesson plans (Grade 3-5): Boundary, Return, Explore & Find, Clue Sheets, Map Readiness, Maps, Indoor Orienteering
- Dual-view rendering: full page and printable one-pager from the same content file
- Test suite (80 tests) covering parser, validator, and MDX generation
- CI pipeline: GitHub Actions runs content build + tests before deploying
- README rewritten for human editors
- Component and build system docs in DEVELOPMENT.md
- 7 camp activity pages: Map Discussion, Checkpoint Copy Relay, Poison-O, Compass Basics, Line-O, Star Relay, Window-O
- Camp Intro curriculum (3 sessions): Animal-O, Find Your Way Home, Map Treasure Hunt
- Camp Skill Development curriculum (6 sessions): Getting Started through Courses and Relays
- Build system extended to process camp lessons from content/lessons/camp/
- trailingSlash fix for local dev server (relative links in index pages)
- Poison-O reconciled: standalone page is canonical; score-o.md companion trimmed to cross-reference
- Symbol Relay standalone activity page (was inline in symbol-o.md)
- Find Your Way Home standalone activity page
- Activities & Lessons table updated with all camp activities
- SEL PQA framework page: mapping curriculum to the Forum for Youth Investment's SEL PQA observation rubric
- Broken sibling links fixed; sibling link rule (`../` required) documented in CLAUDE.md
- Equipment merged into Reference: Materials Index, Maps, Controls and Punches, Navigation Games Kits, Geometric-O Setup, Electronic Timing pages created from Google Site content
- Equipment navbar tab removed; all equipment content now lives under Reference > Equipment & Materials
- Materials Index reorganized by category (Maps and Navigation Sheets, Checkpoint Supplies, Recording Tools, General Equipment) with right-side table of contents
- Vocabulary rename: "master map" replaced with "all-checkpoints map" across the entire curriculum
- ISSprOM chosen as the map symbol standard for the curriculum (sprint/urban maps match schoolyard and park settings)
- Activities & Lessons reference page updated with all 20 activities and all lesson plans (K-2, 3-5, 6+, Camp Intro, Camp Skill Development)
- Camp Belknap Design Meeting #3 video transcript mined for curriculum improvements
- Camp Belknap Design Meeting #4 video transcript mined: leader training section added to camp index, delivery tips added to camp lessons 1/2/4/6, answer key concept added to checkpoints-and-punches reference
- "control" replaced with "checkpoint" throughout curriculum content; page renamed to "Checkpoints"
- Camp landing page expanded with philosophy, growth mindset, and being-lost sections
- Growth Mindset and Being Lost added to About > Concepts
- Local search (docusaurus-search-local) added to site
- Home page camp link fixed to point to /lessons/camp/; duplicate camp.mdx removed
- Star Relay: added Compass Spider variation (whited-out map forces compass use), clothing-item precision variation, and teamwork/communication themes
- Compass Basics: added safety bearing concept and tip about compass role in orienteering
- Poison-O: added multi-variant progression (A/B/C/D maps then full Score-O), tip about forcing independence
- Camp Skill Development lessons: safety talks now have specific topics per session (boundaries, time management, safety bearing, relocation strategies, "it's OK to get lost")
- Camp Skill Development index: added setup strategy section (two-week checkpoint rotation, mixed-level group guidance, safety progression)
- Camp Lesson 2: added symbol recap step and note about keeping first Score-O checkpoints close
- Camp Lesson 6: added White/Yellow/Orange course difficulty level guidance
- Camp Belknap Design Meeting #2 video transcript mined: OUSA alignment noted, Memory-O descriptions captured, recognition system discussion (two levels preferred), relay variation (three simultaneous similar courses)
- All available Camp Belknap design meeting transcripts mined (Meetings #2, #3, #4; Meeting #1 recording not available)
- AI lesson plan advisor: live at `/plan-my-lessons/` with Claude Sonnet backend on Google Cloud Run, Google Sheets conversation logging, multi-language support, and community resource links (NEOC, OUSA, Navigation Games events)
- Skill-based lesson names across all three grade bands (June 2026): names describe the skill being learned, not the activity (e.g., Match the Code, Route Choice, Say Where). Page titles render as "Lesson 2: Match the Code"
- Grade 3-5 index page reframed around "ready to teach"; Activities Referenced section removed
- Activity summary popovers (ActivityLink) on lesson Delivery links: click shows tagline, description, time, and space without leaving the lesson; data auto-generated from activity sources
- Material popups deep-link to the matching section of the Materials Index (stable explicit heading anchors)
- Right-side TOC removed from generated activity and lesson pages; left sidebar hideable and collapsed by default
- Readiness activity cards now precede core cards in lessons (warm-up, readiness, core, variation, extension)
- Advisor chat markdown rendering fixed for nested bold/links and `*` bullets
- Lessons hub page (`site/docs/lessons/index.md`): explains school vs camp distinction, what's the same and different, cards to each program. Navbar "Lesson Plans" now lands here; hub is root breadcrumb on all lesson pages.
- Site sign-in (July 2026): Google sign-in for viewer/manager tiers; advisor limits per verified email, unlimited verified page feedback, For Editors soft gate with hidden navbar link
- Feedback widget fixes (July 2026): new submission allowed right after submitting; advisor intro discloses that conversations are recorded and reviewed
- Bottom prev/next navigation fixed (July 2026): grade and camp index pages set pagination_next to Lesson 1 instead of pointing at themselves
- Activity icons (July 2026): large icons on activity cards and in the Activities Table, looked up from activitiesData by title
- Print improvements (July 2026): all tabs print with print-only section headings; one-pager print styles tightened
- Advisor site map descriptions: multi-line JSX tags no longer leak attribute text (Resources page had "allowFullScreen" as its description); Resources got a real intro paragraph
