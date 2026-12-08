# Translating the Curriculum into Other Languages

Future consideration. No specific language targeted yet.

## What Docusaurus gives us

Docusaurus has built-in i18n support. You configure locales in `docusaurus.config.ts`, and it expects translated files in a parallel directory structure (`i18n/es/docusaurus-plugin-content-docs/current/` mirrors `docs/`). It handles locale switching, URL prefixes (`/es/activities/core/animal-o/`), and the UI chrome (sidebar labels, buttons).

## What needs translating

As of December 2026, about 110 public pages:

- 24 activity pages
- 32 lesson plans (23 school, 9 camp), including the grade band and camp index pages
- Frameworks (PE standards, state PE standards, OUSA skill levels, the Orienteering Development Model, SEL, Leave No Trace and the rest of `reference/frameworks/`)
- Equipment pages, including the Electronic Timing guide
- Glossary, Adaptations for All Learners, Resources, the Activities & Lesson Plans table
- About pages
- The educator course (8 units and its index)
- Landing pages: home, Quick Start, Kickstart, PD credit
- UI strings (nav labels, component text) and the data files behind the popovers and tables (`glossaryData.ts`, `materialsData.ts`, `activitiesData.ts`)
- Printables and images with words on them (clue sheets, checkpoint cards, setup diagrams), and video captions

An AI translation pass could produce a rough draft quickly, but orienteering vocabulary is specialized. "Checkpoint," "clue sheet," "control description," "thumb the map" all need someone who knows both the language and the sport to check them. Different countries have established orienteering terminology, and the translation should use it.

## Ongoing maintenance

Every time we edit an English activity or lesson, the translated versions need updating. Docusaurus doesn't track which translations are stale, so we'd need our own process for this. Some projects use a "translation freshness" system that flags pages where the English source has changed since the last translation.

## Realistic path

1. Pick one high-demand language (Spanish?)
2. AI-generate a first draft of all pages
3. Have a fluent speaker who knows orienteering review and correct it
4. Set up the Docusaurus i18n structure
5. Create a process for tracking which translated pages need updating after English changes

The initial setup is maybe a few days of dev work. The review pass will take the longest, since it needs someone who knows both the language and the sport.

## AI Lesson Plan Advisor and Educator Course Tutor

Both already answer in whatever language the person writes in (one line in each prompt, `ai-advisor/system-prompt.md` and `ai-advisor/tutor-prompt.md`). Their curriculum knowledge stays in English, and Claude translates on the fly. Until the pages themselves are translated, the advisor's links go to English pages and the course units are in English, so a teacher still reads English for the course itself. The tutor keeps its saved-answer labels in English because the course page reads them, and it offers to put a teacher's map answers into English for the OUSA map application. We haven't tried the tutor's read-aloud voice in another language.
