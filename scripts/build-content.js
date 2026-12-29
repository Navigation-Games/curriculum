#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const yaml = require(require.resolve('js-yaml', { paths: [path.join(__dirname, '..', 'site')] }));
const { buildTraining } = require('./build-training.js');
const { collectLessonSummaries, writeLessonSummaries } = require('./lesson-summaries.js');

const REPO_ROOT = path.join(__dirname, '..');
const DIRS = {
  activitiesContent: path.join(REPO_ROOT, 'content', 'activities'),
  activitiesOutput:  path.join(REPO_ROOT, 'site', 'docs', 'activities', 'core'),
  lessonsBase:       path.join(REPO_ROOT, 'content', 'lessons', 'school'),
  lessonsOutputBase: path.join(REPO_ROOT, 'site', 'docs', 'lessons', 'school'),
  campLessonsBase:       path.join(REPO_ROOT, 'content', 'lessons', 'camp'),
  campLessonsOutputBase: path.join(REPO_ROOT, 'site', 'docs', 'lessons', 'camp'),
};


// ===========================================================================
// Main
// ===========================================================================

// Windows checkouts have CRLF line endings, and the patterns below assume LF.
function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
}

function main() {
  const errors = [];
  const warnings = [];

  const activityMaterials = collectActivityMaterials(DIRS.activitiesContent);
  cleanGeneratedFiles(DIRS.activitiesOutput);
  buildDir(DIRS.activitiesContent, DIRS.activitiesOutput, 'activity', errors, warnings, activityMaterials);
  writeActivitySummaries(collectActivitySummaries(DIRS.activitiesContent));

  // Process school lessons
  if (fs.existsSync(DIRS.lessonsBase)) {
    for (const band of fs.readdirSync(DIRS.lessonsBase)) {
      const contentDir = path.join(DIRS.lessonsBase, band);
      if (!fs.statSync(contentDir).isDirectory()) continue;
      const outputDir = path.join(DIRS.lessonsOutputBase, band);
      if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
      cleanGeneratedFiles(outputDir);
      buildDir(contentDir, outputDir, 'lesson', errors, warnings, activityMaterials, band, 'school');
    }
  }

  // Teacher-facing lesson summaries, for <LessonSummary> in tables and lists
  const lessonSummaries = collectLessonSummaries();
  console.log(`  lesson summaries -> ${writeLessonSummaries(lessonSummaries)}`);
  for (const [key, l] of Object.entries(lessonSummaries)) {
    if (!l.summary && /^grade-/.test(key)) warnings.push(`${key}.md: No 'summary' in frontmatter (the teacher-facing one-liner)`);
  }

  // Process camp lessons
  if (fs.existsSync(DIRS.campLessonsBase)) {
    for (const prog of fs.readdirSync(DIRS.campLessonsBase)) {
      const contentDir = path.join(DIRS.campLessonsBase, prog);
      if (!fs.statSync(contentDir).isDirectory()) continue;
      const outputDir = path.join(DIRS.campLessonsOutputBase, prog);
      if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
      cleanGeneratedFiles(outputDir);
      buildDir(contentDir, outputDir, 'lesson', errors, warnings, activityMaterials, prog, 'camp');
    }
  }

  // Teacher course (content/training/), built by its own script
  errors.push(...buildTraining());

  writeAdvisorSiteMap();
  writeAdvisorTimingGuide();

  if (warnings.length) {
    console.log(`\n  ${warnings.length} warning(s):`);
    for (const w of warnings) console.log(`    ${w}`);
  }

  if (errors.length) {
    console.error(`\n  ${errors.length} error(s):`);
    for (const e of errors) console.error(`    ${e}`);
    process.exit(1);
  }
}

function collectActivityMaterials(contentDir) {
  const map = {};
  if (!fs.existsSync(contentDir)) return map;

  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  for (const file of files) {
    const raw = readText(path.join(contentDir, file));
    const titleMatch = raw.match(/^# (.+)\n/);
    const fmMatch = raw.match(/---\n([\s\S]*?)\n---/);
    if (!titleMatch || !fmMatch) continue;
    const fm = yaml.load(fmMatch[1]);
    const title = titleMatch[1].trim();
    if (fm.materials?.length) {
      map[title.toLowerCase()] = fm.materials;
    }
  }
  return map;
}

// Data for the <ActivityLink> popovers on lesson pages: slug -> summary.
// Written as a generated TS module (gitignored) so the component can import it.
function collectActivitySummaries(contentDir) {
  const summaries = {};
  if (!fs.existsSync(contentDir)) return summaries;

  for (const file of fs.readdirSync(contentDir).filter(f => f.endsWith('.md'))) {
    const slug = path.basename(file, '.md');
    try {
      const { fm, sections } = parseContentFile(
        readText(path.join(contentDir, file)), 'activity');
      const firstPara = (sections.description || '')
        .split(/\n\s*\n/)[0]
        .replace(/\n/g, ' ')
        .trim();
      summaries[slug] = {
        title: fm.title,
        tagline: fm.tagline || '',
        time: fm.time,
        space: fm.space,
        description: firstPara,
        companions: {
          ...parseAdaptationBullets(sections.adaptations || ''),
          ...parseCompanions(sections.companions || ''),
        },
      };
    } catch {
      // Parse errors are reported by buildDir; skip here.
    }
  }
  return summaries;
}

// Parses an activity's raw "## Companions" markdown body into per-companion
// summaries (### Name *(tag)*, followed by a description paragraph), so a
// lesson can link to a companion by name (e.g. Basketball-O, which lives on
// the Geometric-O page) and the popover shows that companion's own summary
// instead of the parent activity's.
function parseCompanions(text) {
  const companions = {};
  if (!text) return companions;

  const blocks = text.split(/^### /m).slice(1);
  for (const block of blocks) {
    const newlineIdx = block.indexOf('\n');
    if (newlineIdx === -1) continue;
    const headingLine = block.slice(0, newlineIdx).trim();
    const body = block.slice(newlineIdx + 1).trim();

    const tagMatch = headingLine.match(/^(.+?)\s*\*\(([^)]+)\)\*\s*$/);
    const title = (tagMatch ? tagMatch[1] : headingLine).trim();
    const description = body.split(/\n\s*\n/)[0].replace(/\n/g, ' ').trim();
    const timeMatch = description.match(/Takes ([0-9][0-9-]*\s*minutes)/i);

    companions[title.toLowerCase()] = {
      title,
      description,
      ...(timeMatch ? { time: timeMatch[1] } : {}),
    };
  }
  return companions;
}

// Named "- **Name**: description" bullets inside "## Adaptations" (e.g.
// Animal Relay, inside Animal-O's Adaptations) get the same popover-by-name
// treatment as Companions, since lessons link to them by that name too.
// Companions win on a name collision (checked second, so it overwrites).
function parseAdaptationBullets(text) {
  const items = {};
  if (!text) return items;

  for (const line of text.split('\n')) {
    const m = line.match(/^-\s*\*\*(.+?)\*\*:\s*(.+)$/);
    if (!m) continue;
    const title = m[1].trim();
    items[title.toLowerCase()] = { title, description: m[2].trim() };
  }
  return items;
}

function writeActivitySummaries(summaries) {
  const outDir = path.join(REPO_ROOT, 'site', 'src', 'components', 'ActivityLink');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'activitySummaries.ts');
  const content =
    '// AUTO-GENERATED by scripts/build-content.js from content/activities/ — do not edit directly\n' +
    '\n' +
    'export interface CompanionSummary {\n' +
    '  title: string;\n' +
    '  description: string;\n' +
    '  time?: string;\n' +
    '}\n' +
    '\n' +
    'export interface ActivitySummary {\n' +
    '  title: string;\n' +
    '  tagline: string;\n' +
    '  time?: string;\n' +
    '  space?: string;\n' +
    '  description: string;\n' +
    '  companions: Record<string, CompanionSummary>;\n' +
    '}\n' +
    '\n' +
    `const activitySummaries: Record<string, ActivitySummary> = ${JSON.stringify(summaries, null, 2)};\n` +
    '\n' +
    'export default activitySummaries;\n';
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`  activity summaries -> ${path.relative(REPO_ROOT, outPath)}`);
}

// ===========================================================================
// Advisor site map
// ===========================================================================
// One line per public page (title, URL, description), written to
// ai-advisor/site-map.md. app.py appends it to the system prompt so the
// advisor can route people to real pages instead of guessing URLs.
// NOTE: changes only reach the live advisor after a Cloud Run redeploy
// (see ai-advisor/README.md).

const SITE_BASE_URL = 'https://curriculum.navigationgames.org';

// Standalone pages in site/src/pages that are not under site/docs.
const STANDALONE_PAGES = [
  { title: 'Home', url: `${SITE_BASE_URL}/`, desc: 'Landing page with entry points for schools, camps, and quick start.' },
  { title: 'Quick Start', url: `${SITE_BASE_URL}/quick-start/`, desc: 'Run a first orienteering activity today with minimal preparation.' },
  { title: 'Lesson Plan Advisor', url: `${SITE_BASE_URL}/plan-my-lessons/`, desc: 'AI chat that helps plan orienteering lessons for any group.' },
  { title: 'Kickstart Orienteering', url: `${SITE_BASE_URL}/kickstart/`, desc: 'Navigation Games program for schools: online teacher training, a teaching kit, a school map and consultations, with costs and the application link.' },
  { title: 'Funding for Kickstart Orienteering', url: `${SITE_BASE_URL}/kickstart-funding/`, desc: 'Where teachers can find money for orienteering: local education foundations, PTOs, PD budgets, DonorsChoose and physical activity grants.' },
  { title: 'Applying for a Grant for Kickstart Orienteering', url: `${SITE_BASE_URL}/kickstart-grant-application/`, desc: 'Questions education foundation grant applications usually ask, with example answers and a budget for Kickstart Orienteering.' },
  { title: 'PD Credit Course Description', url: `${SITE_BASE_URL}/pd-credit/`, desc: 'One-page description of the Kickstart Orienteering teacher course, for whoever approves a teacher\'s PD hours.' },
];

// ===========================================================================
// Advisor electronic timing guide
// ===========================================================================
// The full text of the Electronic Timing pages, written to
// ai-advisor/electronic-timing-guide.md. app.py appends it to the advisor's
// system prompt so the advisor can walk someone through setup and
// troubleshooting step by step. Image lines are dropped; page URLs are kept.
// NOTE: changes only reach the live advisor after a Cloud Run redeploy.

const TIMING_DIR = 'reference/equipment/electronic-timing';
const TIMING_PAGE_ORDER = ['index', 'equipment', 'installing', 'running-easygecng', 'troubleshooting', 'maintenance'];

function writeAdvisorTimingGuide() {
  const dir = path.join(REPO_ROOT, 'site', 'docs', ...TIMING_DIR.split('/'));
  const baseUrl = `${SITE_BASE_URL}/${TIMING_DIR}/`;
  const sections = [];
  for (const name of TIMING_PAGE_ORDER) {
    const file = path.join(dir, `${name}.md`);
    if (!fs.existsSync(file)) continue;
    const pageUrl = name === 'index' ? baseUrl : `${baseUrl}${name}/`;
    let body = readText(file)
      .replace(/^---[\s\S]*?\n---\n/, '')           // frontmatter
      .replace(/^import .*$/gm, '')                  // MDX imports
      .replace(/^\s*!\[.*\]\(.*\)\s*$/gm, '')        // images
      .replace(/^\s*<YouTube[^>]*\/>\s*$/gm, '')     // video embeds
      .replace(/^:::tip Ask the advisor[\s\S]*?^:::\s*$/gm, '') // note pointing to the advisor itself
      .replace(/^\s*<Pic [^>]*\/>\s*$/gm, '')        // <Pic> pictures
      .replace(/^\s*<\/?(PhotoRow|Steps)>\s*$/gm, '') // picture rows, step tables
      .replace(/^\s*<\/Step>\s*$/gm, '')
      // <Step n="4" title="Check the COM port" ...> -> 4. **Check the COM port**
      .replace(/^\s*<Step\b([^>]*)>\s*$/gm, (m, attrs) => {
        const n = (attrs.match(/\bn="([^"]*)"/) || [])[1];
        const title = (attrs.match(/\btitle="([^"]*)"/) || [])[1] || '';
        return `${n ? `${n}. ` : ''}**${title}**`;
      })
      // resolve relative links to full URLs
      .replace(/\]\(\.\.\/([^)#]+)(#[^)]*)?\)/g, (m, slug, hash) => `](${baseUrl}${slug}/${hash || ''})`)
      .replace(/\]\((?!https?:|mailto:|\/|#)([^)#]+)(#[^)]*)?\)/g, (m, slug, hash) => `](${baseUrl}${slug}/${hash || ''})`)
      .replace(/\]\(#([^)]*)\)/g, `](${pageUrl}#$1)`)
      .replace(/\]\(\/([^)]*)\)/g, `](${SITE_BASE_URL}/$1)`)
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    // demote headings one level so each page sits under the guide heading
    body = body.replace(/^(#{1,5}) /gm, '#$1 ');
    sections.push(`<!-- ${pageUrl} -->\nPage URL: ${pageUrl}\n\n${body}`);
  }

  const out =
    '<!-- AUTO-GENERATED by scripts/build-content.js from site/docs/reference/equipment/electronic-timing/ — do not edit directly. -->\n' +
    '<!-- Appended to the advisor system prompt by app.py. Redeploy the advisor to pick up changes. -->\n' +
    '\n' +
    '## Electronic timing guide (SPORTident and EasyGecNG)\n' +
    '\n' +
    'The full text of the site\'s Electronic Timing pages. Use it when someone asks about electronic timing, SPORTident, SI boxes, SI cards or EasyGecNG. ' +
    'For a problem, walk them through the Troubleshooting fixes one step at a time, in the order given, asking what they see after each step; don\'t list every fix at once. ' +
    'If SI cards don\'t read, start with trying each COM port in the COM Port menu, which is the most common fix. ' +
    'If a student gets a sad face, the most likely reason is that they really skipped a checkpoint, went out of order, or didn\'t hold the SI card in a box until it beeped: first have them run the course again with a reminder of how. ' +
    'Only if students who clearly did the course right keep getting sad faces, check box placement and then synchronize the boxes. ' +
    'You can\'t see or show pictures, but the pages have a picture for most steps (buttons, menus, error messages, SI boxes). ' +
    'When you walk someone through steps, give the link to the page section with those steps in your first reply and say they can see pictures of each step there; then give the link again every couple of messages so it stays on their screen. ' +
    'If someone asks for a picture, say you can\'t show one and give the link to the section that has it. ' +
    'Don\'t invent steps, menu names or settings that are not in this guide; if the guide doesn\'t cover the problem, suggest they email admin@navigationgames.org with a photo of the screen.\n' +
    '\n' +
    sections.join('\n\n') + '\n';

  const outPath = path.join(REPO_ROOT, 'ai-advisor', 'electronic-timing-guide.md');
  fs.writeFileSync(outPath, out, 'utf8');
  console.log(`  advisor timing guide (${sections.length} pages) -> ${path.relative(REPO_ROOT, outPath)}`);
}

function writeAdvisorSiteMap() {
  const docsRoot = path.join(REPO_ROOT, 'site', 'docs');
  const entries = [];

  const walk = (dir) => {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) { walk(full); continue; }
      if (!/\.mdx?$/.test(name)) continue;
      const rel = path.relative(docsRoot, full).replace(/\\/g, '/');
      if (rel.startsWith('editors/')) continue; // internal, not for the public
      const entry = siteMapEntry(rel, readText(full));
      if (entry) entries.push(entry);
    }
  };
  walk(docsRoot);
  entries.sort((a, b) => a.url.localeCompare(b.url));

  const lines = [...STANDALONE_PAGES, ...entries].map(e =>
    `- [${e.title}](${e.url})${e.desc ? ` — ${e.desc}` : ''}`);

  const out =
    '<!-- AUTO-GENERATED by scripts/build-content.js — do not edit directly. -->\n' +
    '<!-- Appended to the advisor system prompt by app.py. Redeploy the advisor to pick up changes. -->\n' +
    '\n' +
    '## Site map\n' +
    '\n' +
    'Every page on the curriculum site, with a one-line summary. This is the complete, authoritative list of what the site contains. When someone asks whether the site covers a topic, check this list before saying it does not; if a page here answers their question, mention it and link to it. When routing someone to a page, use these URLs exactly; do not invent or guess URLs that are not in this list.\n' +
    '\n' +
    lines.join('\n') + '\n';

  const outPath = path.join(REPO_ROOT, 'ai-advisor', 'site-map.md');
  fs.writeFileSync(outPath, out, 'utf8');
  console.log(`  advisor site map (${lines.length} pages) -> ${path.relative(REPO_ROOT, outPath)}`);
}

function siteMapEntry(relPath, raw) {
  // URL: strip extension, drop trailing /index, strip Docusaurus number prefixes
  let segs = relPath.replace(/\.mdx?$/, '').split('/');
  if (segs[segs.length - 1] === 'index') segs.pop();
  segs = segs.map(s => s.replace(/^\d+-/, ''));
  const url = segs.length ? `${SITE_BASE_URL}/${segs.join('/')}/` : `${SITE_BASE_URL}/`;

  // Title: frontmatter title, else first H1, else slug
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---/);
  let title;
  if (fmMatch) {
    const fm = yaml.load(fmMatch[1]) || {};
    if (fm.draft === true || fm.unlisted === true) return null;
    title = fm.title;
  }
  if (!title) {
    const h1 = raw.match(/^# (.+)$/m);
    title = h1 ? h1[1].trim() : segs[segs.length - 1] || 'Home';
  }

  return { title: String(title), url, desc: siteMapDescription(relPath, raw) };
}

function siteMapDescription(relPath, raw) {
  // Generated lesson pages are hard to scrape; use the content source's
  // teacher-facing summary, or its tagline if it has none
  const contentSource = path.join(REPO_ROOT, 'content', relPath.replace(/\.mdx?$/, '.md'));
  if (relPath.startsWith('lessons/') && fs.existsSync(contentSource)) {
    const srcFm = fs.readFileSync(contentSource, 'utf8').replace(/\r\n/g, '\n').match(/---\n([\s\S]*?)\n---/);
    if (srcFm) {
      try {
        const lessonFm = yaml.load(srcFm[1]) || {};
        const desc = lessonFm.summary || lessonFm.tagline;
        if (desc) return String(desc);
      } catch { /* fall through to generic extraction */ }
    }
  }

  // Prefer the generated pages' description export
  const exp = raw.match(/export const description = `([\s\S]*?)`/);
  let text = '';
  if (exp) {
    text = exp[1].split(/\n\s*\n/)[0];
  } else {
    // First plain paragraph: skip frontmatter, imports, JSX, headings, tables
    const body = raw.replace(/^---\n[\s\S]*?\n---/, '');
    let blockquote = '';
    let inJsxTag = false; // inside a multi-line JSX tag like <iframe ...\n  attr\n/>
    for (const line of body.split('\n')) {
      const t = line.trim();
      if (!t) continue;
      if (inJsxTag) {
        if (t.includes('>')) inJsxTag = false;
        continue;
      }
      if (/^</.test(t) && !t.includes('>')) { inJsxTag = true; continue; }
      if (/^(import |export |#|<|\{|\||:::|---|\[|\/>)/.test(t)) continue;
      if (/^[A-Za-z][\w-]*=["{]/.test(t)) continue; // JSX attribute line
      if (/^\d+\. /.test(t)) continue;              // numbered step
      if (/^\*\*/.test(t)) continue;                // bold heading line
      if (t.startsWith('>')) { if (!blockquote) blockquote = t.replace(/^>\s*/, ''); continue; }
      if (/^[-*] /.test(t)) continue;
      text = t;
      break;
    }
    if (!text) text = blockquote;
  }

  // Strip markdown/JSX down to plain text and truncate
  text = text
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length > 180) {
    text = text.slice(0, 180).replace(/\s+\S*$/, '') + '…';
  }
  return text;
}

function cleanGeneratedFiles(outputDir) {
  if (!fs.existsSync(outputDir)) return;
  for (const file of fs.readdirSync(outputDir).filter(f => f.endsWith('.md'))) {
    const filePath = path.join(outputDir, file);
    const content = readText(filePath);
    if (content.includes('AUTO-GENERATED from content/')) {
      fs.unlinkSync(filePath);
    }
  }
}

function buildDir(contentDir, outputDir, type, errors, warnings, activityMaterials, band, category) {
  if (!fs.existsSync(contentDir)) return;

  const files = fs.readdirSync(contentDir).filter(f => f.endsWith('.md'));
  if (files.length === 0) return;

  for (const file of files) {
    const slug = path.basename(file, '.md');
    const raw = readText(path.join(contentDir, file));

    try {
      const parsed = parseContentFile(raw, type);
      validate(slug, parsed, type, errors, warnings);

      const mdx = type === 'activity'
        ? generateActivityMDX(slug, parsed)
        : generateLessonMDX(slug, parsed, activityMaterials, band, category);

      const outputPath = path.join(outputDir, `${slug}.md`);
      fs.writeFileSync(outputPath, mdx, 'utf8');
      console.log(`  ${slug} -> ${path.relative(REPO_ROOT, outputPath)}`);
    } catch (err) {
      errors.push(`${file}: ${err.message}`);
    }
  }
}


// ===========================================================================
// Parsing (shared)
// ===========================================================================

function parseContentFile(raw, type) {
  const text = raw.replace(/\r\n/g, '\n');

  const titleMatch = text.match(/^# (.+)\n/);
  const titleFromHeading = titleMatch ? titleMatch[1].trim() : null;

  const fmMatch = text.match(/---\n([\s\S]*?)\n---/);
  if (!fmMatch) throw new Error('No frontmatter block found (need --- delimiters)');
  const fm = yaml.load(fmMatch[1]);

  if (titleFromHeading) fm.title = titleFromHeading;

  const bodyStart = text.indexOf(fmMatch[0]) + fmMatch[0].length;
  const body = text.slice(bodyStart).trim();

  const sections = parseSections(body);
  const goals = parseGoals(sections.goals || '', type);
  const vocabulary = type === 'activity'
    ? parseVocabulary(sections.vocabulary || '')
    : [];
  const steps = type === 'activity'
    ? parseSteps(sections.steps || '')
    : [];

  return { fm, sections, goals, vocabulary, steps };
}

function parseSections(body) {
  const sections = {};
  const parts = body.split(/^## /m);

  for (let i = 1; i < parts.length; i++) {
    const newlineIdx = parts[i].indexOf('\n');
    if (newlineIdx === -1) continue;
    const heading = parts[i].substring(0, newlineIdx).trim().toLowerCase();
    const content = parts[i].substring(newlineIdx + 1).trim();
    sections[heading] = content;
  }

  return sections;
}

function parseGoals(text, type) {
  if (!text) return { items: [], peStandards: '', notes: '' };

  // For lessons, split off PE Standards and orienteering goals subsections
  let goalsText = text;
  let peStandards = '';

  const peMatch = text.match(/### PE Standards[^\n]*\n([\s\S]*?)(?=###|$)/i);
  if (peMatch) {
    peStandards = peMatch[1].trim();
  }

  const oriMatch = text.match(/### Orienteering Goals\n([\s\S]*?)(?=###|$)/i);
  if (oriMatch) {
    goalsText = oriMatch[1].trim();
  }

  const items = [];
  const lines = goalsText.split('\n');
  const notes = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Short/Long format
    const shortMatch = line.match(/^-\s*Short:\s*(.+)$/);
    if (shortMatch) {
      const shortText = shortMatch[1].trim();
      i++;
      while (i < lines.length && lines[i].trim() === '') i++;
      const longMatch = lines[i]?.match(/^\s*Long:\s*(.+)$/);
      if (longMatch) {
        items.push({ short: shortText, long: longMatch[1].trim() });
        i++;
      } else {
        items.push({ short: shortText, long: shortText });
      }
      continue;
    }

    // Plain bullet (used in lessons)
    const plainMatch = line.match(/^-\s+(.+)$/);
    if (plainMatch && items.length === 0 || (plainMatch && !shortMatch)) {
      if (plainMatch) {
        items.push({ short: plainMatch[1].trim(), long: plainMatch[1].trim() });
        i++;
        continue;
      }
    }

    if (line.trim() === '') { i++; continue; }

    if (items.length > 0) {
      notes.push(line);
    }
    i++;
  }

  return { items, peStandards, notes: notes.join('\n').trim() };
}

function parseVocabulary(text) {
  if (!text) return [];
  const terms = [];
  const blocks = text.split(/\n\n+/).filter(b => b.trim());

  for (const block of blocks) {
    const lines = block.split('\n');
    if (lines[0]?.startsWith('- ')) {
      const term = lines[0].slice(2).trim();
      const definition = lines.slice(1).map(l => l.trim()).join(' ');
      terms.push({ term, definition });
    }
  }

  return terms;
}

function parseSteps(text) {
  if (!text) return [];
  const items = [];
  const lines = text.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Numbered step with Short/Long format: "1. Short: ..."
    const shortMatch = line.match(/^\d+\.\s*Short:\s*(.+)$/);
    if (shortMatch) {
      const shortText = shortMatch[1].trim();
      i++;
      while (i < lines.length && lines[i].trim() === '') i++;
      const longMatch = lines[i]?.match(/^\s*Long:\s*(.+)$/);
      if (longMatch) {
        items.push({ short: shortText, long: longMatch[1].trim() });
        i++;
      } else {
        items.push({ short: shortText, long: shortText });
      }
      continue;
    }

    // Plain numbered step: "1. Step text"
    const plainMatch = line.match(/^\d+\.\s+(.+)$/);
    if (plainMatch) {
      items.push({ short: plainMatch[1].trim(), long: plainMatch[1].trim() });
      i++;
      continue;
    }

    // Bold-paragraph step: "**1. Title.** Detail text..."
    // The title becomes a concise step for the one-pager; the full page
    // renders the section's raw markdown (see generateActivityMDX).
    const boldMatch = line.match(/^\*\*\d+\.\s*(.+?)\*\*/);
    if (boldMatch) {
      const title = boldMatch[1].trim().replace(/[.:]\s*$/, '');
      items.push({ short: title, long: title });
      i++;
      continue;
    }

    i++;
  }

  return items;
}


// ===========================================================================
// Validation
// ===========================================================================

function validate(slug, { fm, sections, goals, vocabulary }, type, errors, warnings) {
  const file = `${slug}.md`;

  function err(msg) { errors.push(`${file}: ${msg}`); }
  function warn(msg) { warnings.push(`${file}: ${msg}`); }

  // Required frontmatter
  if (!fm.title) err("Missing 'title' (add a # heading at the top of the file)");
  if (!fm.tagline) err("Missing 'tagline' in frontmatter");
  if (fm.sidebar_position == null) warn("No 'sidebar_position' in frontmatter");

  if (type === 'activity') {
    if (!fm.time) warn("No 'time' in frontmatter");
    if (!fm.space) warn("No 'space' in frontmatter");
    if (!sections.description) err("Missing required section: ## Description");
    if (!sections.goals) err("Missing required section: ## Goals");
    if (!sections.steps) warn("No '## Steps' section");
    if (!sections.delivery) warn("No '## Delivery' section (needed for one-pager)");
    if (!sections.adaptations) warn("No '## Adaptations' section");
    if (!sections.reflection) warn("No '## Reflection' section (needed for one-pager and Reflection tab)");
    if (goals.items.length === 0) err("No goals found in ## Goals section");
    if (vocabulary.length === 0) warn("No vocabulary terms found in ## Vocabulary");
  }

  if (type === 'lesson') {
    if (!fm.time) warn("No 'time' in frontmatter");
    if (!sections.goals) err("Missing required section: ## Goals");
    if (!sections.delivery) err("Missing required section: ## Delivery");
    if (goals.items.length === 0) err("No goals found in ## Goals section");
  }

  // Check goals format
  for (let i = 0; i < goals.items.length; i++) {
    const g = goals.items[i];
    if (!g.short || !g.long) {
      err(`Goal ${i + 1} is missing Short: or Long: text`);
    }
  }
}


// ===========================================================================
// Delivery markdown -> JSX conversion
// ===========================================================================

function mdToJsx(text) {
  // Strip markdown links, keep text: [text](url) -> text
  let result = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Convert bold: **text** -> <strong>text</strong>
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return result;
}

function deliveryToJsx(text) {
  if (!text) return '';

  const lines = text.split('\n');
  const chunks = [];
  let i = 0;

  function peekNextNonBlank() {
    let j = i;
    while (j < lines.length && lines[j].trim() === '') j++;
    return j < lines.length ? lines[j] : null;
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') { i++; continue; }

    // Numbered list with possible lettered sub-items
    if (/^\d+\.\s/.test(line)) {
      chunks.push('<ol>');
      while (i < lines.length) {
        if (lines[i] && lines[i].trim() === '') { i++; continue; }
        if (!/^\d+\.\s/.test(lines[i])) break;

        const itemText = mdToJsx(lines[i].replace(/^\d+\.\s*/, ''));
        i++;

        const next = peekNextNonBlank();
        if (next && /^[a-z]\.\s/.test(next)) {
          chunks.push(`  <li>${itemText}`);
          while (i < lines.length && lines[i].trim() === '') i++;
          chunks.push('    <ol type="a">');
          while (i < lines.length && /^[a-z]\.\s/.test(lines[i])) {
            chunks.push(`      <li>${mdToJsx(lines[i].replace(/^[a-z]\.\s*/, ''))}</li>`);
            i++;
          }
          chunks.push('    </ol>');
          chunks.push('  </li>');
        } else {
          chunks.push(`  <li>${itemText}</li>`);
        }
      }
      chunks.push('</ol>');
      continue;
    }

    // Standalone lettered list
    if (/^[a-z]\.\s/.test(line)) {
      chunks.push('<ol type="a">');
      while (i < lines.length && /^[a-z]\.\s/.test(lines[i])) {
        chunks.push(`  <li>${mdToJsx(lines[i].replace(/^[a-z]\.\s*/, ''))}</li>`);
        i++;
      }
      chunks.push('</ol>');
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^\d+\.\s/.test(lines[i]) &&
      !/^[a-z]\.\s/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    chunks.push(`<p>${mdToJsx(paraLines.join(' '))}</p>`);
  }

  return chunks.join('\n');
}


// ===========================================================================
// String helpers
// ===========================================================================

function esc(s) {
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$/g, '\\$');
}

function escSingleQuote(s) {
  return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function escAttr(s) {
  return s.replace(/"/g, '&quot;');
}


// ===========================================================================
// Activity MDX generation
// ===========================================================================

function generateActivityMDX(slug, { fm, sections, goals, vocabulary, steps }) {
  const L = [];

  // Frontmatter
  const activityTitle = `${fm.title} — Activity`;
  L.push('---');
  L.push(`title: "${escAttr(activityTitle)}"`);
  L.push(`sidebar_label: ${fm.title}`);
  L.push(`description: "${escAttr(fm.tagline)}"`);
  // Content headings live inside Tabs panels, so TOC anchors point at hidden
  // content and cannot scroll. The tabs themselves are the page navigation.
  L.push('hide_table_of_contents: true');
  if (fm.sidebar_position != null) L.push(`sidebar_position: ${fm.sidebar_position}`);
  if (fm.tags) L.push(`tags: [${fm.tags.join(', ')}]`);
  if (fm.time) L.push(`time: ${fm.time}`);
  if (fm.space) L.push(`space: ${fm.space}`);
  if (fm.materials?.length) {
    L.push('materials:');
    for (const m of fm.materials) L.push(`  - ${m}`);
  }
  if (fm.setup) L.push(`setup: ${fm.setup}`);
  if (vocabulary.length) {
    L.push('vocabulary:');
    for (const v of vocabulary) {
      L.push(`  - term: ${v.term}`);
      L.push(`    definition: ${v.definition}`);
    }
  }
  L.push('---');
  L.push('');

  L.push(`{/* AUTO-GENERATED from content/activities/${slug}.md — do not edit directly */}`);
  L.push('');

  // Imports
  L.push("import Tabs from '@theme/Tabs';");
  L.push("import TabItem from '@theme/TabItem';");
  L.push("import ActivityMeta from '@site/src/components/ActivityMeta';");
  L.push("import {ViewToggle, FullOnly, CompactOnly} from '@site/src/components/ViewToggle';");
  L.push("import OnePager from '@site/src/components/OnePager';");
  L.push("import Description from '@site/src/components/Description';");
  L.push("import VocabLink from '@site/src/components/VocabLink';");
  const hasVideos = fm.videos?.length > 0;
  if (hasVideos) {
    L.push("import YouTube from '@site/src/components/YouTube';");
    L.push("import CardGrid from '@site/src/components/CardGrid';");
  }
  L.push('');

  const desc = sections.description || '';
  L.push(`export const description = \`${esc(desc)}\`;`);
  L.push('');
  L.push('<ViewToggle />');
  L.push('');
  L.push('<FullOnly>');
  L.push('');

  // Floated images
  if (fm.images?.length) {
    L.push("<div style={{float:'right', margin:'0 0 1rem 1.5rem', maxWidth:'25%'}}>");
    for (const img of fm.images) {
      L.push("  <figure style={{margin:'0 0 0.75rem'}}>");
      L.push(`    <img src="${img.src}" alt="${escAttr(img.alt)}" style={{width:'100%', borderRadius:'6px'}} />`);
      if (img.caption) {
        L.push(`    <figcaption style={{fontSize:'0.85rem', color:'#666', marginTop:'0.25rem'}}>${img.caption}</figcaption>`);
      }
      L.push('  </figure>');
    }
    L.push('</div>');
    L.push('');
  }

  const subtitle = fm.subtitle ? ` (${fm.subtitle})` : '';
  L.push(`# ${activityTitle}${subtitle}`);
  L.push('');
  L.push(`**${fm.tagline}**`);
  L.push('');

  L.push('<ActivityMeta');
  L.push('  time={frontMatter.time}');
  L.push('  space={frontMatter.space}');
  L.push("  materials={frontMatter.materials}");
  L.push("  vocabulary={frontMatter.vocabulary.map(v => typeof v === 'object' ? v.term : v)}");
  L.push('/>');
  L.push('');

  if (fm.epigraph) {
    L.push(`> "${escAttr(fm.epigraph)}"`);
    L.push('');
  }

  L.push('<Description>{description}</Description>');
  L.push('');

  // Tabs. Each tab opens with a print-only heading: print CSS expands all
  // panels and hides the tab bar, so without these the printed sections
  // have no labels.
  const pushTabOpen = (value, label, isDefault = false) => {
    L.push(`<TabItem value="${value}" label="${label}"${isDefault ? ' default' : ''}>`);
    L.push('');
    L.push(`<h2 className="print-only">${label}</h2>`);
    L.push('');
  };
  L.push('<Tabs>');

  pushTabOpen('goals', 'Learning Goals');
  L.push('Students completing this activity will be able to:');
  L.push('');
  for (const g of goals.items) L.push(`- ${g.long}`);
  if (goals.notes) { L.push(''); L.push(goals.notes); }
  L.push('');
  L.push('</TabItem>');

  pushTabOpen('run', 'How to Run It', true);
  if (sections.setup) { L.push('### Setup'); L.push(''); L.push(sections.setup); L.push(''); }
  if (steps.length > 0) {
    L.push('### Steps'); L.push('');
    // Bold-paragraph steps carry detail and sub-bullets that a flat numbered
    // list would lose, so render the section's markdown as written.
    if (/^\*\*\d+\./m.test(sections.steps || '')) {
      L.push(sections.steps);
    } else {
      steps.forEach((s, i) => L.push(`${i + 1}. ${s.long}`));
    }
    L.push('');
  }
  if (sections.adaptations) { L.push('### Adaptations'); L.push(''); L.push(sections.adaptations); L.push(''); }
  if (sections.tips) { L.push('### Tips'); L.push(''); L.push(sections.tips); L.push(''); }
  L.push('</TabItem>');

  if (sections.reflection) {
    pushTabOpen('reflection', 'Reflection');
    L.push(sections.reflection);
    L.push('');
    L.push('</TabItem>');
  }

  if (sections.script) {
    pushTabOpen('script', 'Script');
    L.push(sections.script);
    L.push('');
    L.push('</TabItem>');
  }

  pushTabOpen('vocabulary', 'Vocabulary');
  L.push('{frontMatter.vocabulary.map(v => (');
  L.push('  <p key={v.term}><VocabLink term={v.term}><strong>{v.term}</strong></VocabLink>: {v.definition}</p>');
  L.push('))}');
  L.push('');
  L.push('See the [Glossary](/reference/glossary) for all curriculum terms.');
  L.push('');
  L.push('</TabItem>');

  if (sections.context || sections.companions) {
    pushTabOpen('related', 'Related Activities');
    if (sections.context) { L.push(sections.context); L.push(''); }
    if (sections.companions) { L.push(sections.companions); L.push(''); }
    L.push('</TabItem>');
  }

  L.push('</Tabs>');
  L.push('');

  if (fm.si_timing) {
    L.push(':::tip Electronic timing optional');
    L.push('Every step of this activity works without electronics. If you have SPORTident, see [Electronic Timing](/reference/equipment/electronic-timing) for setup, running EasyGecNG in class, and troubleshooting.');
    L.push(':::');
    L.push('');
  }

  if (hasVideos) {
    L.push('## Videos');
    L.push('');
    const videoProps = (v) => {
      let props = `id="${v.id}" title="${escAttr(v.title)}"`;
      if (v.start) props += ` start={${v.start}}`;
      if (v.end) props += ` end={${v.end}}`;
      // Our own preview image instead of YouTube's frame (see the YouTube component)
      if (v.poster) props += ` poster="${escAttr(v.poster)}"`;
      return props;
    };
    if (fm.videos.length === 1) {
      L.push(`<YouTube ${videoProps(fm.videos[0])} />`);
    } else {
      L.push('<CardGrid columns={3}>');
      for (const v of fm.videos) {
        L.push('  <div>');
        L.push(`    <YouTube ${videoProps(v)} />`);
        if (v.caption) L.push(`    <p style={{fontSize:'0.85rem', marginTop:'0.5rem'}}>${v.caption}</p>`);
        L.push('  </div>');
      }
      L.push('</CardGrid>');
    }
    L.push('');
  }

  L.push('</FullOnly>');
  L.push('');

  // Compact view
  L.push('<CompactOnly>');
  L.push('');

  const onepagerImage = fm.images?.find(img => img.onepager);
  L.push('<OnePager');
  L.push(`  title="${escAttr(activityTitle)}"`);
  L.push(`  tagline="${escAttr(fm.tagline)}"`);
  if (fm.epigraph) L.push(`  epigraph="${escAttr(fm.epigraph)}"`);
  L.push('  description={description}');
  if (onepagerImage) L.push(`  image="${onepagerImage.src}"`);
  L.push('  time={frontMatter.time}');
  L.push('  space={frontMatter.space}');
  L.push('  materials={frontMatter.materials}');
  L.push('  setup={frontMatter.setup}');
  L.push("  vocabulary={frontMatter.vocabulary.map(v => typeof v === 'object' ? v.term : v)}");

  L.push('  goals={[');
  for (const g of goals.items) L.push(`    '${escSingleQuote(g.short)}',`);
  L.push('  ]}');

  if (steps.length > 0) {
    L.push('  steps={[');
    for (const s of steps) L.push(`    '${escSingleQuote(s.short)}',`);
    L.push('  ]}');
  }

  // Delivery is deliberately omitted here: it duplicates Steps (both are
  // numbered walkthroughs of the same activity), and including both was
  // the main reason activity one-pagers overflowed onto a second page.

  emitStringArray(L, 'reflection', sections.reflection);
  emitStringArray(L, 'adaptations', sections.adaptations);

  L.push('/>');
  L.push('');
  L.push('</CompactOnly>');

  return L.join('\n') + '\n';
}


// ===========================================================================
// Lesson MDX generation
// ===========================================================================

function generateLessonMDX(slug, { fm, sections, goals }, activityMaterials = {}, band = 'grade-3-5', category = 'school') {
  // Merge materials from referenced activities into the lesson's materials list.
  // Deduplicate by canonical material type so "4 colored landmark cones" and
  // "4 colored cones (red, blue, green, yellow)" aren't both listed.
  const lessonMaterials = fm.materials ? [...fm.materials] : [];
  if (fm.activities?.length) {
    const existingKeys = new Set(lessonMaterials.map(m => materialKey(m)));
    for (const a of fm.activities) {
      const actMats = activityMaterials[a.title.toLowerCase()];
      if (actMats) {
        for (const m of actMats) {
          const key = materialKey(m);
          if (!existingKeys.has(key)) {
            existingKeys.add(key);
            lessonMaterials.push(m);
          }
        }
      }
    }
  }
  fm.materials = lessonMaterials;

  const L = [];

  // Frontmatter
  // "2 - Match the Code" -> "Lesson 2: Match the Code" (also "A - Indoor
  // Orienteering"). Titles without a number prefix pass through unchanged.
  const numbered = fm.title.match(/^([0-9]+|[A-Z]) - (.+)$/);
  const lessonTitle = numbered ? `Lesson ${numbered[1]}: ${numbered[2]}` : fm.title;
  L.push('---');
  L.push(`title: "${escAttr(lessonTitle)}"`);
  L.push(`sidebar_label: "${escAttr(fm.title)}"`);
  // Lesson pages have a fixed, predictable section order (Activities, Goals,
  // Delivery, Reflection, Extensions); the right-side TOC adds noise, not value.
  L.push('hide_table_of_contents: true');
  if (fm.sidebar_position != null) L.push(`sidebar_position: ${fm.sidebar_position}`);
  L.push('---');
  L.push('');

  const contentPath = `content/lessons/${category}/${band}/${slug}.md`;
  L.push(`{/* AUTO-GENERATED from ${contentPath} — do not edit directly */}`);
  L.push('');

  // Activity links in Delivery open a popover summary instead of leaving the
  // lesson page; the popover links on to the full activity page.
  const deliveryMdx = sections.delivery ? activityLinkify(sections.delivery) : null;

  // Imports
  L.push("import ActivityCard from '@site/src/components/ActivityCard';");
  L.push("import CardGrid from '@site/src/components/CardGrid';");
  L.push("import MaterialLink from '@site/src/components/MaterialLink';");
  L.push("import VocabLink from '@site/src/components/VocabLink';");
  L.push("import {ViewToggle, FullOnly, CompactOnly} from '@site/src/components/ViewToggle';");
  L.push("import OnePager from '@site/src/components/OnePager';");
  if (deliveryMdx?.includes('<ActivityLink')) {
    L.push("import ActivityLink from '@site/src/components/ActivityLink';");
  }
  L.push('');

  L.push('<ViewToggle />');
  L.push('');

  // ---- Full view ----
  L.push('<FullOnly>');
  L.push('');
  L.push(`# ${lessonTitle}`);
  L.push('');

  // The teacher-facing one-liner: what this lesson teaches
  if (fm.summary) {
    L.push(`<p className="lesson-summary">${mdToJsx(String(fm.summary))}</p>`);
    L.push('');
  }

  if (fm.epigraph) {
    L.push(`> "${escAttr(fm.epigraph)}"`);
    L.push('');
  }

  // Meta table
  L.push('| | |');
  L.push('|---|---|');
  if (fm.time) L.push(`| **Time** | ${fm.time} |`);
  if (fm.space) L.push(`| **Space** | ${fm.space} |`);
  if (fm.materials?.length) {
    const materialLinks = fm.materials.map(m => `<MaterialLink name="${escAttr(m)}" />`).join(', ');
    L.push(`| **Materials** | ${materialLinks} |`);
  }
  if (fm.setup) L.push(`| **Setup** | ${fm.setup} |`);
  if (fm.vocabulary?.length) {
    const vocabLinks = fm.vocabulary.map(v => `<VocabLink term="${escAttr(v)}" />`).join(', ');
    L.push(`| **Vocabulary** | ${vocabLinks} |`);
  }
  L.push('');

  // Activities
  if (fm.activities?.length) {
    L.push('## Activities');
    L.push('');
    const cols = fm.activities.length >= 3 ? 3 : 2;
    L.push(`<CardGrid columns={${cols}}>`);
    for (const a of fm.activities) {
      const parts = [`    title="${escAttr(a.title)}"`, `    description="${escAttr(a.description)}"`];
      if (a.link) parts.push(`    link="${a.link}"`);
      if (a.tag) parts.push(`    tag="${a.tag}"`);
      L.push('  <ActivityCard');
      for (const p of parts) L.push(p);
      L.push('  />');
    }
    L.push('</CardGrid>');
    L.push('');
  }

  // Extra content (appears between activities and goals in some lessons)
  if (sections['activities note']) {
    L.push(sections['activities note']);
    L.push('');
  }

  // Goals
  L.push('## Goals');
  L.push('');
  L.push('<details open>');
  L.push('<summary><strong>Orienteering Goals</strong></summary>');
  L.push('');
  for (const g of goals.items) L.push(`- ${g.long}`);
  L.push('');
  L.push('</details>');
  L.push('');
  if (goals.peStandards) {
    L.push('<details>');
    L.push('<summary><strong>PE Standards (SHAPE America)</strong></summary>');
    L.push('');
    L.push(goals.peStandards);
    L.push('');
    L.push('See [PE Standards alignment](/reference/frameworks/pe-standards) for the full framework.');
    L.push('');
    L.push('</details>');
    L.push('');
  }

  // Delivery (markdown, with activity links converted to popovers)
  if (deliveryMdx) {
    L.push('## Delivery');
    L.push('');
    L.push(deliveryMdx);
    L.push('');
  }

  // Reflection
  if (sections.reflection) {
    L.push('## Reflection');
    L.push('');
    L.push(sections.reflection);
    L.push('');
  }

  // Extensions
  if (sections.extensions) {
    L.push('## Extensions');
    L.push('');
    L.push(sections.extensions);
    L.push('');
  }

  L.push('</FullOnly>');
  L.push('');

  // ---- Compact view ----
  L.push('<CompactOnly>');
  L.push('');
  L.push('<OnePager');
  L.push('  variant="lesson"');
  L.push(`  title="${escAttr(lessonTitle)}"`);
  L.push(`  tagline="${escAttr(fm.tagline)}"`);
  if (fm.epigraph) L.push(`  epigraph="${escAttr(fm.epigraph)}"`);
  if (fm.time) L.push(`  time="${fm.time}"`);
  if (fm.space) L.push(`  space="${fm.space}"`);
  if (fm.materials?.length) {
    L.push(`  materials={[${fm.materials.map(m => `'${escSingleQuote(m)}'`).join(', ')}]}`);
  }
  if (fm.setup) L.push(`  setup="${escAttr(fm.setup)}"`);
  if (fm.vocabulary?.length) {
    L.push(`  vocabulary={[${fm.vocabulary.map(v => `'${escSingleQuote(v)}'`).join(', ')}]}`);
  }

  L.push('  goals={[');
  for (const g of goals.items) L.push(`    '${escSingleQuote(g.short)}',`);
  L.push('  ]}');

  // Compact delivery
  const compactDeliverySource = sections['compact delivery'] || sections.delivery;
  if (compactDeliverySource) {
    const jsx = deliveryToJsx(compactDeliverySource);
    L.push('  delivery={');
    L.push('    <>');
    for (const line of jsx.split('\n')) L.push('      ' + line);
    L.push('    </>');
    L.push('  }');
  }

  emitStringArray(L, 'reflection', sections.reflection);
  emitStringArray(L, 'extensions', sections.extensions);

  L.push('/>');
  L.push('');
  L.push('</CompactOnly>');

  return L.join('\n') + '\n';
}


// ===========================================================================
// Shared helpers
// ===========================================================================

const materialKeywords = [
  [/animal.*picture|animal.*checkpoint/i, 'animal-pictures'],
  [/checkpoint/i, 'checkpoint'],
  [/clue/i, 'clue-sheet'],
  [/landmark|colored.*cone/i, 'landmark-cones'],
  [/cone/i, 'cones'],
  [/geometric.*map|pattern.*map/i, 'geometric-maps'],
  [/master/i, 'master-map'],
  [/orienteering.*map/i, 'orienteering-maps'],
  [/scorecard/i, 'scorecards'],
  [/whistle|gathering.*signal|flag.*signal/i, 'whistle'],
  [/results.*whiteboard/i, 'results-whiteboard'],
  [/small.*whiteboard|whiteboard.*marker/i, 'small-whiteboard'],
  [/whiteboard/i, 'small-whiteboard'],
  [/pinnie|flag.*pinnie/i, 'pinnies'],
  [/basketball.*map|court.*map/i, 'basketball-maps'],
  [/start.*finish/i, 'start-finish'],
  [/route/i, 'route'],
];

// Convert markdown links to core activity pages into <ActivityLink> popover
// triggers. Links with anchors (e.g. /activities/core/boundary-run#hot-or-cold)
// are left as plain links since the popover summarizes the whole activity.
function activityLinkify(md) {
  return md.replace(
    /\[([^\]]+)\]\(\/activities\/core\/([a-z0-9-]+)\/?\)/g,
    (match, text, slug) => {
      // MDX inside inline JSX children is not reliably parsed; emit <strong> directly
      const plainText = text.replace(/^\*\*(.+)\*\*$/, '$1').trim();
      const inner = text.replace(/^\*\*(.+)\*\*$/, '<strong>$1</strong>');
      // `name` is the link's own display text (e.g. "Basketball-O"), which
      // may name a companion documented on the target slug's page rather
      // than the page itself (e.g. Basketball-O lives on Geometric-O). The
      // component prefers a matching companion summary over the parent's.
      return `<ActivityLink slug="${slug}" name="${escAttr(plainText)}">${inner}</ActivityLink>`;
    }
  );
}

function materialKey(name) {
  const lower = name.toLowerCase();
  for (const [pattern, key] of materialKeywords) {
    if (pattern.test(lower)) return key;
  }
  return lower;
}

function emitStringArray(L, prop, sectionText) {
  if (!sectionText) return;
  // The one-pager renders each item as plain text (no markdown), so strip
  // any inline **bold** markers carried over from the full-page version.
  const items = sectionText.split('\n')
    .filter(l => l.startsWith('- '))
    .map(l => l.slice(2).trim())
    .map(l => l.replace(/\*\*(.+?)\*\*/g, '$1'));
  if (items.length) {
    L.push(`  ${prop}={[`);
    for (const item of items) L.push(`    '${escSingleQuote(item)}',`);
    L.push('  ]}');
  }
}


if (require.main === module) {
  main();
}

module.exports = {
  parseContentFile,
  parseSections,
  parseGoals,
  parseVocabulary,
  validate,
  deliveryToJsx,
  mdToJsx,
  activityLinkify,
  generateActivityMDX,
  generateLessonMDX,
};
