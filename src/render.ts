/**
 * Page rendering. Runs at build time (see vite.config.ts), so every page ships as
 * complete HTML that search engines, link previews, and browsers without
 * JavaScript can read. Browser behaviour lives in main.ts.
 */
import { GOSPEL_CLARITY_CARDS } from './data/clarityCards';
import { CONTACT_EMAIL, CONTACT_LINKS } from './data/contact';
import { GOSPEL_STEPS } from './data/gospelJourney';
import { JESUS_IDENTITY_SECTIONS } from './data/jesusIdentity';
import PASSAGES from './data/kjv/passages.json';
import { SCRIPTURE_LIBRARY } from './data/library';
import { NEXT_STEPS } from './data/nextSteps';
import { PRAYER_PROMPTS } from './data/prayerPrompts';
import { JOHN_READING_PLAN } from './data/readingPlan';
import { SCARLET_THREAD_STOPS } from './data/scarletThread';
import { getScriptureById } from './data/scriptures';
import { STORIES } from './data/stories';
import { TOPICS } from './data/topics';
import { WHY_NEED_SAVING_SECTIONS } from './data/whyNeedSaving';
import { SHARE_TEXT, SITE_URL } from './site';
import type { SectionPoint, Story, Topic } from './types';

type NavItem = { page: string; href: string; label: string };
type PathCard = { href: string; title: string; text: string };

const primaryNav: NavItem[] = [
  { page: 'journey', href: './journey.html', label: 'Journey' },
  { page: 'who-is-jesus', href: './who-is-jesus.html', label: 'Who Is Jesus?' },
  { page: 'stories', href: './stories.html', label: 'Stories' },
  { page: 'questions', href: './questions.html', label: 'Questions' },
  { page: 'scarlet-thread', href: './scarlet-thread.html', label: 'Scarlet Thread' },
  { page: 'john', href: './john.html', label: 'Read John' },
  { page: 'respond', href: './respond.html', label: 'Respond' },
  { page: 'next-steps', href: './next-steps.html', label: 'Next Steps' },
  { page: 'talk', href: './talk.html', label: 'Talk With Us' },
];

const footerNav: NavItem[] = [
  { page: 'journey', href: './journey.html', label: 'Start the Journey' },
  { page: 'who-is-jesus', href: './who-is-jesus.html', label: 'Who Is Jesus?' },
  { page: 'why-saving', href: './why-saving.html', label: 'Why Do I Need Saving?' },
  { page: 'stories', href: './stories.html', label: 'Meet Jesus in the Gospels' },
  { page: 'questions', href: './questions.html', label: 'Honest Questions' },
  { page: 'scarlet-thread', href: './scarlet-thread.html', label: 'The Scarlet Thread' },
  { page: 'john', href: './john.html', label: 'Read John in 21 Days' },
  { page: 'scripture-library', href: './scripture-library.html', label: 'Scripture Library' },
  { page: 'prayer-response', href: './prayer-response.html', label: 'Turn Scripture Into Prayer' },
  { page: 'respond', href: './respond.html', label: 'Ready to Respond?' },
  { page: 'next-steps', href: './next-steps.html', label: 'New Believer Next Steps' },
  { page: 'talk', href: './talk.html', label: 'Talk With Us' },
  { page: 'about', href: './about.html', label: 'About &amp; Privacy' },
  { page: 'add-to-phone', href: './add-to-phone.html', label: 'Add to Your Phone' },
];

const storyHref = (id: string) => `./story-${id}.html`;
const topicHref = (id: string) => `./${id}.html`;

function find<T extends { id: string }>(items: T[], id: string, kind: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Missing ${kind}: ${id}`);
  }
  return item;
}

function getVerses(book: 'John' | 'Luke', chapter: number): string[] {
  const chapters: Record<string, string[]> = PASSAGES[book];
  const verses = chapters[String(chapter)];
  if (!verses) {
    throw new Error(`Missing passage: ${book} ${chapter}`);
  }
  return verses;
}

const scriptureList = (ids: string[]) =>
  ids
    .map((id) => {
      const scripture = getScriptureById(id);
      return `<li><strong>${scripture.reference}</strong> - ${scripture.text}</li>`;
    })
    .join('');

function renderCardVerses(ids: string[]): string {
  return `
    <ul class="card-verses">
      ${ids
        .map((id) => {
          const s = getScriptureById(id);
          return `
            <li>
              <strong class="verse-ref">${s.reference}</strong>
              <span class="verse-text">${s.text}</span>
              <span class="plain-meaning">${s.plainMeaning}</span>
            </li>`;
        })
        .join('')}
    </ul>`;
}

function renderPointCard(point: SectionPoint, className: string, link?: { href: string; label: string }): string {
  return `
    <article class="${className}">
      <h2>${point.title}</h2>
      <p>${point.summary}</p>
      ${renderCardVerses(point.verseIds)}
      ${link ? `<p class="card-link"><a href="${link.href}">${link.label}</a></p>` : ''}
    </article>`;
}

function renderPathCards(cards: PathCard[], headingLevel: 2 | 3 = 2): string {
  return `
    <div class="path-grid">
      ${cards
        .map(
          (card) => `
        <a class="path-card" href="${card.href}">
          <h${headingLevel}>${card.title}</h${headingLevel}>
          <p>${card.text}</p>
        </a>`,
        )
        .join('')}
    </div>`;
}

function renderPrayerCard(prayer: string): string {
  return `
    <article class="response-prayer-card">
      <h2>A Prayer You Can Pray</h2>
      <blockquote>${prayer}</blockquote>
      <p class="note">These are not magic words. Use your own if you like. God hears you.</p>
    </article>`;
}

function renderCrisisHelp(): string {
  return `
    <aside class="crisis-note" aria-label="Help right now">
      <p><strong>If you are thinking about ending your life, please talk to someone right now.</strong></p>
      <p class="crisis-actions">
        <a class="button button-ghost" href="tel:988">Call 988</a>
        <a class="button button-ghost" href="sms:988">Text 988</a>
      </p>
      <p>In the United States, call or text <a href="tel:988">988</a> at any hour. In other countries, find a number at <a href="https://findahelpline.com/">findahelpline.com</a>. If you are in immediate danger, call your local emergency number. Your life matters to God, and it matters to us.</p>
    </aside>`;
}

/** Hidden until main.ts confirms the browser can share or copy. */
function renderShareButton(label: string): string {
  return `<button class="button button-ghost" type="button" data-share hidden>${label}</button>`;
}

function renderNav(items: NavItem[], page: string, section: string): string {
  return items
    .map((item) => {
      const current = item.page === page ? ' aria-current="page"' : '';
      const className = item.page === page || item.page === section ? ' class="is-current"' : '';
      return `<a href="${item.href}"${current}${className}>${item.label}</a>`;
    })
    .join('');
}

function pageHome(): string {
  return `
    <section class="hero section-pad" aria-labelledby="hero-title">
      <div class="hero-glow" aria-hidden="true"></div>
      <h1 id="hero-title">Welcome to the Gospel Journey</h1>
      <p class="eyebrow">A path of hope, clarity, and rescue for all people</p>
      <p class="hero-subtitle">Discover the story that changes everything.</p>
      <p class="hero-copy">From creation to the cross, from the empty tomb to a personal response, Gospel Journey helps you understand who Jesus is, why He came, and what it means to trust Him as Savior.</p>
      <div class="hero-actions">
        <a class="button button-primary" href="./journey.html">Begin Your Journey</a>
        <a class="button button-ghost" href="./who-is-jesus.html">Who Is Jesus?</a>
      </div>
      <div class="journey-preview" aria-label="Journey preview">
        ${GOSPEL_STEPS.map(
          (step, index) =>
            `<a href="./journey.html?step=${index}" class="journey-link" aria-label="Start at: ${step.title}">${step.shortTitle}</a>`,
        ).join('')}
      </div>
      <article class="verse-card key-verse">
        <h2>Key Verse</h2>
        <blockquote>
          “For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.”
        </blockquote>
        <p>John 3:16 (KJV)</p>
      </article>
      <aside class="welcome-card">
        <h2>Not sure what you believe?</h2>
        <p>You are welcome here. This journey is for the curious, the skeptical, the hurting, and the hopeful. Explore at your own pace. You are invited to discover the love and rescue of God in Jesus Christ.</p>
      </aside>
    </section>

    <section class="section-pad" aria-labelledby="brings-title">
      <h2 id="brings-title">What Brings You Here?</h2>
      <p class="section-lead">Start with the one that sounds like you.</p>
      ${renderPathCards(topicCards(), 3)}
    </section>

    <section class="section-pad" aria-labelledby="meet-title">
      <h2 id="meet-title">Meet Jesus</h2>
      <p class="section-lead">See how He treated the guilty, the grieving, and the people no one else wanted.</p>
      ${renderPathCards([...storyCards(), readJohnCard], 3)}
    </section>

    <section class="section-pad home-blocks" aria-label="About the Gospel">
      <article class="content-card">
        <h2>What Is the Gospel?</h2>
        <p>The Gospel is the good news that Jesus Christ, the Son of God, died for our sins, rose again, and saves all who trust in Him.</p>
      </article>
      <article class="content-card">
        <h2>Why This Journey?</h2>
        <p>Many people know pieces of the Bible but have never seen how the whole story points to Jesus. Gospel Journey walks step by step through Scripture so the message is clear.</p>
      </article>
      <article class="content-card start-where">
        <h2>Start Where You Are</h2>
        <div class="choice-grid">
          <a class="button button-soft" href="./journey.html">I am curious</a>
          <a class="button button-soft" href="./questions.html">I have questions</a>
          <a class="button button-soft" href="./who-is-jesus.html">I want to know Jesus</a>
          <a class="button button-soft" href="./next-steps.html">I recently trusted Christ</a>
        </div>
      </article>
      <article class="content-card">
        <h2>One Story, One Savior</h2>
        <p>From Genesis to Revelation, Scripture tells the story of God’s rescue through Jesus Christ.</p>
        <a class="button button-soft" href="./scarlet-thread.html">Follow the Scarlet Thread</a>
      </article>
      <article class="content-card final-message">
        <h2>Come to Jesus</h2>
        <p>You do not have to understand everything to come to Jesus. The Gospel is clear: Christ died for our sins, He rose again, and all who call upon the name of the Lord shall be saved.</p>
        <a class="button button-soft" href="./respond.html">Respond to Jesus</a>
      </article>
    </section>

    <section class="section-pad" aria-labelledby="clarity-title">
      <h2 id="clarity-title">Gospel Clarity Cards</h2>
      <p class="section-lead">Simple definitions rooted in Scripture.</p>
      <div class="clarity-grid">
        ${GOSPEL_CLARITY_CARDS.map((card) =>
          renderPointCard({ title: card.title, summary: card.summary, verseIds: card.scriptureIds }, 'clarity-card'),
        ).join('')}
      </div>
    </section>
  `;
}

function pageJourney(): string {
  return `
    <section class="section-pad" aria-labelledby="journey-title">
      <h1 id="journey-title">The Gospel Journey</h1>
      <p class="section-lead">God created us for relationship. Sin separated us from God. God promised a Savior. Jesus came. Jesus died for our sins. Jesus rose again. We respond by faith.</p>
      <nav aria-label="Gospel journey steps">
        <ol class="step-path">
          ${GOSPEL_STEPS.map(
            (step, index) => `
          <li>
            <a href="#step-${index + 1}" data-step-link="${index}">
              <span class="step-dot" aria-hidden="true">${index + 1}</span>
              <span class="step-label">${step.shortTitle}</span>
            </a>
          </li>`,
          ).join('')}
        </ol>
      </nav>
      <p id="journey-progress" class="progress-copy" aria-live="polite"></p>
      ${GOSPEL_STEPS.map((step, index) => {
        const isLast = index === GOSPEL_STEPS.length - 1;
        return `
      <article class="journey-step-card${index === 0 ? ' is-current' : ''}" id="step-${index + 1}" data-step="${index}">
        <h2 tabindex="-1">${step.title}</h2>
        <p class="journey-idea">${step.mainIdea}</p>
        <div class="journey-rhythm">
          <p><strong>Understand:</strong> ${step.explanation}</p>
          <p><strong>Reflect:</strong> ${step.reflectionQuestion}</p>
          <p><strong>Respond:</strong> ${step.prayerResponse}</p>
        </div>
        <ul class="verse-list">${scriptureList(step.verseIds)}</ul>
        ${
          isLast
            ? `
        <div class="journey-ending">
          <h3>This is not the end. It is an invitation.</h3>
          <p>Jesus died for your sins and rose again. You can come to Him right now, just as you are.</p>
          <div class="page-actions">
            <a class="button button-primary" href="./respond.html">I Want to Trust Jesus</a>
            <a class="button button-soft" href="./questions.html">I Still Have Questions</a>
            <a class="button button-soft" href="./talk.html">Talk With Someone</a>
          </div>
        </div>`
            : ''
        }
        <div class="step-actions">
          <button class="button button-soft" type="button" data-go="${index - 1}" ${index === 0 ? 'disabled' : ''}>Previous Step</button>
          ${
            isLast
              ? '<button class="button button-soft" type="button" data-go="0">Read It Again from Step 1</button>'
              : `<button class="button button-primary" type="button" data-go="${index + 1}">Continue the Journey</button>`
          }
        </div>
      </article>`;
      }).join('')}
      <p class="note">Important note: The prayer itself is not magic words. What matters is sincere faith in Christ.</p>
    </section>

    <section class="section-pad" aria-labelledby="reflection-title">
      <h2 id="reflection-title">Reflection Box</h2>
      <p class="section-lead">Write what you are seeing, understanding, reflecting, and responding to in this journey.</p>
      <label class="checkbox-row" for="save-toggle">
        <input id="save-toggle" type="checkbox" />
        Save reflections and progress in this browser
      </label>
      <p class="note">Reflections are stored only in your browser if saving is enabled. No data is sent to any server.</p>
      <label for="reflection-input">Your reflection</label>
      <textarea id="reflection-input" rows="7" placeholder="What is God showing me through Scripture today?"></textarea>
    </section>
  `;
}

function pageJesus(): string {
  return `
    <section class="section-pad" aria-labelledby="jesus-title">
      <h1 id="jesus-title">Who Is Jesus?</h1>
      <p class="section-lead">Jesus is not merely a teacher, prophet, or moral example. He is the Son of God, the promised Savior, crucified for sinners, risen from the dead, and Lord of all.</p>
      <div class="identity-cards-grid">
        ${JESUS_IDENTITY_SECTIONS.map((point) => renderPointCard(point, 'identity-card')).join('')}
        <div class="main-truth-card">
          <h2>Main Truth</h2>
          <blockquote>Jesus is not merely a teacher, prophet, or moral example. He is the Son of God, the promised Savior, crucified for sinners, risen from the dead, and Lord of all.</blockquote>
        </div>
      </div>
    </section>
  `;
}

function pageWhySaving(): string {
  return `
    <section class="section-pad" aria-labelledby="why-saving-title">
      <h1 id="why-saving-title">Why Do I Need Saving?</h1>
      <p class="section-lead">Sin is serious, grace is greater, and Jesus is sufficient. The Gospel is not "try harder"—it is "Jesus has done what you could not do."</p>
      <div class="truth-cards-grid">
        <article class="truth-card">Religion says: <strong>Do enough.</strong><br>The Gospel says: <strong>Jesus has done what you could not do.</strong></article>
        <article class="truth-card">Salvation is not earned. <strong>It is received.</strong></article>
        <article class="truth-card">Grace is not God ignoring sin. <strong>Grace is God providing a Savior.</strong></article>
      </div>
      <div class="why-saving-grid">
        ${WHY_NEED_SAVING_SECTIONS.map((point) => renderPointCard(point, 'why-saving-card')).join('')}
      </div>
    </section>
  `;
}

function pageScarletThread(): string {
  return `
    <section class="section-pad" aria-labelledby="scarlet-title">
      <h1 id="scarlet-title">The Scarlet Thread</h1>
      <p class="section-lead">Follow the promise of redemption from Genesis to Jesus.</p>
      <p class="core-line">The Gospel did not begin in Matthew. The whole Bible tells the story of God’s rescue through Jesus Christ.</p>
      <div class="scarlet-timeline">
        <div class="scarlet-line" aria-hidden="true"></div>
        <ol class="timeline-list">
          ${SCARLET_THREAD_STOPS.map((stop, index) => `
            <li class="timeline-stop">
              <div class="timeline-dot"></div>
              <article class="timeline-card">
                <div class="timeline-header">
                  <span class="timeline-count">${index + 1}</span>
                  <h2>${stop.title}</h2>
                  <span class="timeline-ref">${stop.reference}</span>
                </div>
                <div class="timeline-body">
                  <p><strong>What happened?</strong> ${stop.whatHappened}</p>
                  <p><strong>What did God promise?</strong> ${stop.promise}</p>
                  <details class="reveal">
                    <summary class="button button-soft">
                      <span class="when-closed">Reveal how this points to Jesus</span>
                      <span class="when-open">Hide this connection</span>
                    </summary>
                    <div class="reveal-panel">
                      <p><strong>How does this point to Jesus?</strong> ${stop.pointsToJesus}</p>
                      <p><strong>What does this mean for me?</strong> ${stop.meansForMe}</p>
                    </div>
                  </details>
                </div>
              </article>
            </li>
          `).join('')}
        </ol>
      </div>
    </section>
  `;
}

function pageRespond(): string {
  return `
    <section class="section-pad" aria-labelledby="respond-title">
      <h1 id="respond-title">Ready to Respond?</h1>
      <p class="section-lead">If you understand that you have sinned, believe that Jesus died for your sins and rose again, and want to trust Him as your Savior, you can call on Him now.</p>
      <article class="response-prayer-card">
        <h2>Prayer of Response</h2>
        <blockquote>Lord Jesus, I know that I have sinned and need forgiveness. I believe You died for my sins and rose again. I cannot save myself. I trust You as my Savior and Lord. Please forgive me, make me new, and lead my life from this day forward. Amen.</blockquote>
        <p class="note">This prayer is not a formula or magic words. What matters is sincere faith in Jesus Christ.</p>
      </article>
      <h2>If You Have Trusted Him</h2>
      <p class="section-lead">God keeps His word. You can rest on these promises, even on days when you do not feel different.</p>
      <ul class="verse-list">${scriptureList(['rom-10-9-13', 'john-1-12', 'acts-16-31', 'eph-2-8-9'])}</ul>
      <div class="page-actions">
        <a class="button button-primary" href="./next-steps.html">I Trusted Christ. What Now?</a>
        <a class="button button-ghost" href="${CONTACT_LINKS.trusted.href}">${CONTACT_LINKS.trusted.label}</a>
      </div>
      <p class="note">We would be so glad to hear from you. The second button opens your own email app. If it does not work, see <a href="./talk.html">Talk With Us</a>.</p>
      <h2 class="section-gap">If You Are Not Ready Yet</h2>
      <p class="section-lead">That is all right. Keep looking at Jesus. He is patient with honest people.</p>
      ${renderPathCards(
        [
          { href: './questions.html', title: 'I Have Questions', text: 'Start with the one that sounds like you, or ask us your own.' },
          { href: './stories.html', title: 'I Want to See Jesus', text: 'Watch how He treated real people, and decide what you think of Him.' },
          { href: './john.html', title: 'I Want to Learn More', text: 'Read the Gospel of John, one chapter a day for 21 days.' },
        ],
        3,
      )}
    </section>
  `;
}

function pageNextSteps(): string {
  return `
    <section class="section-pad" aria-labelledby="next-steps-title">
      <h1 id="next-steps-title">I Trusted Christ. What Now?</h1>
      <p class="section-lead">You are not saved by growing perfectly. You grow because Christ has saved you.</p>
      <div class="next-steps-grid">
        ${NEXT_STEPS.map((step) => renderPointCard(step, 'next-step-card', step.link)).join('')}
      </div>
      <div class="page-actions">
        <a class="button button-primary" href="./john.html">Start Reading John</a>
        <a class="button button-ghost" href="${CONTACT_LINKS.trusted.href}">${CONTACT_LINKS.trusted.label}</a>
      </div>
    </section>
  `;
}

function pageScriptureLibrary(): string {
  return `
    <section class="section-pad" aria-labelledby="library-title">
      <h1 id="library-title">Scripture Library</h1>
      <p class="section-lead">Scripture organized by theme with plain meaning, reflection, and prayer.</p>
      <p class="translation-banner">All passages are from the King James Version (KJV).</p>
      <div class="library-theme-grid">
        ${SCRIPTURE_LIBRARY.map(theme => `
          <article class="library-theme-card">
            <h2>${theme.theme}</h2>
            <div class="library-items">
            ${theme.scriptureIds.map(id => {
              const s = getScriptureById(id);
              return `
                <div class="library-item">
                  <h3>${s.reference}</h3>
                  <p>${s.text}</p>
                  <p><strong>Plain meaning:</strong> ${s.plainMeaning}</p>
                  ${s.reflectionQuestion ? `<p><strong>Reflection:</strong> ${s.reflectionQuestion}</p>` : ''}
                  ${s.prayerPrompt ? `<p><strong>Prayer:</strong> ${s.prayerPrompt}</p>` : ''}
                </div>
              `;
            }).join('')}
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function pagePrayerResponse(): string {
  return `
    <section class="section-pad" aria-labelledby="prayer-title">
      <h1 id="prayer-title">Turn Scripture Into Prayer</h1>
      <p class="section-lead">Respond to God's Word personally with faith and honesty.</p>
      <div class="prayer-prompt-grid">
        ${PRAYER_PROMPTS.map(prompt => `
          <article class="prayer-prompt-card">
            <h2>${prompt.title}</h2>
            <p><strong>${prompt.verse}</strong></p>
            <blockquote>${prompt.verseText}</blockquote>
            <p><strong>Prayer:</strong> ${prompt.prayer}</p>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function pageAbout(): string {
  return `
    <section class="section-pad" aria-labelledby="about-title">
      <h1 id="about-title">About Gospel Journey</h1>
      <p class="section-lead">Gospel Journey was created to help people understand the good news of Jesus Christ through Scripture. It is designed as a calm, clear, mobile-first path for seekers, new believers, and anyone who wants to understand how the Bible points to Jesus.</p>
      <ul class="about-list">
        <li>This is not a replacement for church.</li>
        <li>This is not a replacement for pastoral care.</li>
        <li>This is an invitation to open Scripture and consider Christ.</li>
        <li>Please connect with a faithful local church.</li>
      </ul>
      <article class="verse-card privacy-card">
        <h2>Privacy</h2>
        <p>No tracking, no analytics, no accounts, and no personal data collection by default.</p>
        <p>Your place in the journey, your reflections, and your reading progress are stored only in this browser, and only if you choose to save them.</p>
        <p>So that you can read without the internet, this site saves a copy of its pages on your own device. The copy stays there, and it tells us nothing about you. You can remove it at any time by clearing this site's data in your browser settings.</p>
        <p>If you email us, we see only what you choose to send.</p>
      </article>
      <article class="verse-card share-card">
        <h2>Share This Journey</h2>
        <p>${SHARE_TEXT}</p>
        <p><strong>${SITE_URL}</strong></p>
        <button id="copy-share" class="button button-soft" type="button" hidden>Copy Share Text</button>
        <p id="copy-status" class="small-note" aria-live="polite"></p>
      </article>
    </section>
  `;
}

const storyCards = (): PathCard[] =>
  STORIES.map((story) => ({ href: storyHref(story.id), title: story.title, text: story.tagline }));

const topicCards = (): PathCard[] =>
  TOPICS.map((topic) => ({ href: topicHref(topic.id), title: topic.title, text: topic.teaser }));

const readJohnCard: PathCard = {
  href: './john.html',
  title: 'Read John in 21 Days',
  text: 'One chapter a day, written so that you would believe and have life.',
};

function pageStories(): string {
  return `
    <section class="section-pad" aria-labelledby="stories-title">
      <h1 id="stories-title">Meet Jesus</h1>
      <p class="section-lead">The best way to know someone is to watch how they treat people. These are true accounts of people who met Jesus, and one story He told. Read them slowly.</p>
      ${renderPathCards([...storyCards(), readJohnCard])}
    </section>
  `;
}

function pageStory(story: Story): string {
  const verses = getVerses(story.book, story.chapter);
  const topic = find(TOPICS, story.relatedTopicId, 'topic');
  const next = STORIES[STORIES.indexOf(story) + 1];
  const paragraphs = story.paragraphs
    .map(({ from, to }, index) => {
      const previous = story.paragraphs[index - 1];
      const gap = previous && from > previous.to + 1 ? '<p class="scripture-gap" aria-hidden="true">· · ·</p>' : '';
      const text = Array.from({ length: to - from + 1 }, (_, offset) => {
        const verse = verses[from + offset - 1];
        if (!verse) {
          throw new Error(`Missing verse: ${story.book} ${story.chapter}:${from + offset}`);
        }
        return `<sup>${from + offset}</sup>${verse}`;
      }).join(' ');
      return `${gap}<p>${text}</p>`;
    })
    .join('');

  return `
    <article class="section-pad reading-page" aria-labelledby="story-title">
      <p class="back-link"><a href="./stories.html">Meet Jesus</a></p>
      <h1 id="story-title">${story.title}</h1>
      <p class="section-lead">${story.tagline}</p>
      ${story.setup.map((text) => `<p>${text}</p>`).join('')}
      <section class="scripture-text" aria-label="${story.reference}">
        <h2>${story.reference}</h2>
        ${paragraphs}
        <p class="scripture-source">King James Version</p>
      </section>
      <h2>What Do You Notice?</h2>
      ${story.notice.map((item) => `<h3>${item.heading}</h3><p>${item.text}</p>`).join('')}
      <p class="reflect-question"><strong>Think about it:</strong> ${story.question}</p>
      ${renderPrayerCard(story.prayer)}
      <h2>Where to Go from Here</h2>
      ${renderPathCards(
        [
          { href: './respond.html', title: 'Respond to Jesus', text: 'He is alive, and you can come to Him today.' },
          { href: topicHref(topic.id), title: topic.title, text: topic.teaser },
          next
            ? { href: storyHref(next.id), title: next.title, text: next.tagline }
            : readJohnCard,
        ],
        3,
      )}
      <div class="page-actions">${renderShareButton('Send This Story to a Friend')}</div>
    </article>
  `;
}

function pageQuestions(): string {
  return `
    <section class="section-pad" aria-labelledby="questions-title">
      <h1 id="questions-title">What Brings You Here?</h1>
      <p class="section-lead">You do not have to be religious to ask, and you do not have to pretend. Start with the one that sounds like you.</p>
      ${renderCrisisHelp()}
      ${renderPathCards(topicCards())}
      <div class="page-actions">
        <a class="button button-primary" href="./talk.html">Ask Your Own Question</a>
        <a class="button button-ghost" href="./why-saving.html">Why Do I Need Saving?</a>
      </div>
    </section>
  `;
}

function pageTopic(topic: Topic): string {
  const story = find(STORIES, topic.relatedStoryId, 'story');
  return `
    <article class="section-pad reading-page" aria-labelledby="topic-title">
      <p class="back-link"><a href="./questions.html">Honest Questions</a></p>
      <h1 id="topic-title">${topic.title}</h1>
      <p class="section-lead">${topic.lead}</p>
      ${topic.showCrisisHelp ? renderCrisisHelp() : ''}
      ${topic.sections
        .map(
          (section) => `
        <section>
          <h2>${section.heading}</h2>
          ${section.body.map((text) => `<p>${text}</p>`).join('')}
          <div class="verse-panel">${renderCardVerses(section.verseIds)}</div>
        </section>`,
        )
        .join('')}
      ${renderPrayerCard(topic.prayer)}
      <h2>Where to Go from Here</h2>
      ${renderPathCards(
        [
          { href: storyHref(story.id), title: story.title, text: story.tagline },
          { href: './journey.html', title: 'Take the Gospel Journey', text: 'See the whole story of God\'s rescue in seven short steps.' },
          { href: './talk.html', title: 'Talk With Us', text: 'Ask a question or ask for prayer. You do not have to do this alone.' },
        ],
        3,
      )}
      <div class="page-actions">${renderShareButton('Send This to a Friend')}</div>
    </article>
  `;
}

function pageJohn(): string {
  return `
    <section class="section-pad reading-page" aria-labelledby="john-title">
      <h1 id="john-title">Read John in 21 Days</h1>
      <p class="section-lead">John walked with Jesus, and he wrote this so that you would believe in Him and have life. Read one chapter a day. Most take about five minutes.</p>
      <p>Before you read, you could pray something as simple as, "Jesus, show me who You are." The whole book is here in the King James Version, so you do not need a Bible to begin.</p>
      <div class="plan-progress" id="plan-progress" hidden>
        <p id="plan-status" aria-live="polite"></p>
        <a class="button button-primary" id="plan-continue" href="#day-1">Start Day 1</a>
      </div>
      <div class="day-list">
        ${JOHN_READING_PLAN.map((day, index) => {
          const chapter = index + 1;
          const verses = getVerses('John', chapter);
          const keyVerse = verses[day.keyVerse - 1];
          if (!keyVerse) {
            throw new Error(`Missing key verse: John ${chapter}:${day.keyVerse}`);
          }
          return `
          <details class="day-card" id="day-${chapter}" data-day="${chapter}">
            <summary><span class="day-number">Day ${chapter}</span> <span class="day-title">${day.title}</span></summary>
            <p><strong>Look for:</strong> ${day.lookFor}</p>
            <div class="chapter-text">
              <h2>John ${chapter}</h2>
              ${verses.map((verse, verseIndex) => `<p><sup>${verseIndex + 1}</sup>${verse}</p>`).join('')}
            </div>
            <p><strong>Think about it:</strong> ${day.question}</p>
            <p><strong>Carry this with you:</strong> ${keyVerse} <span class="verse-ref-inline">John ${chapter}:${day.keyVerse}</span></p>
            <button class="button button-soft day-done" type="button" aria-pressed="false" hidden>Mark Day ${chapter} as Read</button>
          </details>`;
        }).join('')}
      </div>
      <p class="note">If you mark days as read, your place is saved only in this browser. It is never sent to us.</p>
      <h2>When You Finish</h2>
      ${renderPathCards(
        [
          { href: './respond.html', title: 'Respond to Jesus', text: 'John wrote so that you would believe. You can come to Him today.' },
          { href: './talk.html', title: 'Talk With Us', text: 'Tell us what you found, or ask about what you did not understand.' },
          { href: 'https://scripture.prayersealed.org/', title: 'Keep Reading', text: 'Continue through the Bible with Scripture Journey, our next step for readers.' },
        ],
        3,
      )}
      <div class="page-actions">${renderShareButton('Invite a Friend to Read with You')}</div>
    </section>
  `;
}

function pageTalk(): string {
  return `
    <section class="section-pad" aria-labelledby="talk-title">
      <h1 id="talk-title">Talk With Us</h1>
      ${renderCrisisHelp()}
      <p class="section-lead">You were never meant to do this alone. If you trusted Christ, have a question, or need someone to pray for you, write to us. A person will read it.</p>
      ${renderPathCards(
        Object.values(CONTACT_LINKS).map((link) => ({ href: link.href, title: link.label, text: link.description })),
      )}
      <article class="verse-card contact-card">
        <h2>Prefer to Write It Yourself?</h2>
        <p>Email us at <strong class="contact-email">${CONTACT_EMAIL}</strong></p>
        <button class="button button-soft" type="button" id="copy-email" hidden>Copy Email Address</button>
        <p id="copy-email-status" class="small-note" aria-live="polite"></p>
        <p class="note">The buttons above open your own email app, and nothing is sent until you press send. Your message goes to Prayer Sealed Ministries, a small Christian ministry in Tallahassee, Florida. Share only what you are comfortable sharing. We may not be able to answer right away.</p>
      </article>
    </section>
  `;
}

function pageAddToPhone(): string {
  return `
    <section class="section-pad" aria-labelledby="phone-title">
      <h1 id="phone-title">Add to Your Phone</h1>
      <p class="section-lead">Keep Gospel Journey on your Home Screen. It opens like an app, and every page can be read without the internet, including all 21 days of John.</p>
      <div class="step-cards">
        <article class="content-card">
          <h2>iPhone</h2>
          <ol>
            <li>Open <strong>gospel.prayersealed.org</strong> in Safari.</li>
            <li>Tap the <strong>Share</strong> button, a square with an arrow pointing up. If you do not see it, tap the button with three dots first, then tap Share.</li>
            <li>Scroll down and tap <strong>Add to Home Screen</strong>. If it is not in the list, tap Edit Actions at the bottom and add it.</li>
            <li>If you see <strong>Open as Web App</strong>, make sure it is turned on.</li>
            <li>Tap <strong>Add</strong>.</li>
          </ol>
        </article>
        <article class="content-card">
          <h2>Android</h2>
          <ol>
            <li>Open <strong>gospel.prayersealed.org</strong> in Chrome.</li>
            <li>Tap the button with <strong>three dots</strong> beside the address bar.</li>
            <li>Tap <strong>Install and create shortcut</strong>. On some phones it says <strong>Add to Home screen</strong>.</li>
            <li>Tap <strong>Install</strong>, then follow the steps on the screen.</li>
          </ol>
        </article>
      </div>
      <h2>Before You Go Offline</h2>
      <p class="section-lead">Open Gospel Journey once from its new icon while you still have internet, and give it a minute to save the pages. When you are online, you will always see the newest version.</p>
      <p id="offline-status" class="core-line" aria-live="polite"></p>
      <p class="note">It is free. There is no account, it sends no notifications, and it does not track you. To remove it, delete the icon the way you would delete any app.</p>
    </section>
  `;
}

function pageOffline(): string {
  const list = (items: { href: string; label: string }[]) =>
    `<ul>${items.map((item) => `<li><a href="${item.href}">${item.label}</a></li>`).join('')}</ul>`;
  const fromCards = (cards: PathCard[]) => list(cards.map((card) => ({ href: card.href, label: card.title })));
  return `
    <section class="section-pad" aria-labelledby="offline-title">
      <h1 id="offline-title">You Are Offline</h1>
      <p class="section-lead">There is no internet right now, and this page is not saved on your device. The pages below are saved, and you can read them now.</p>
      <div class="page-actions"><a class="button button-primary" href="">Try Again</a></div>
      ${renderCrisisHelp()}
      <p class="note">Calls and texts can still work without the internet when your phone has a signal.</p>
      <div class="saved-pages">
        <section><h2>Start Here</h2>${list([{ href: './index.html', label: 'Home' }, ...footerNav])}</section>
        <section><h2>Meet Jesus</h2>${fromCards(storyCards())}</section>
        <section><h2>Honest Questions</h2>${fromCards(topicCards())}</section>
      </div>
    </section>
  `;
}

const STATIC_PAGES: Record<string, () => string> = {
  home: pageHome,
  journey: pageJourney,
  'who-is-jesus': pageJesus,
  'why-saving': pageWhySaving,
  stories: pageStories,
  questions: pageQuestions,
  'scarlet-thread': pageScarletThread,
  john: pageJohn,
  respond: pageRespond,
  'next-steps': pageNextSteps,
  'scripture-library': pageScriptureLibrary,
  'prayer-response': pagePrayerResponse,
  talk: pageTalk,
  'add-to-phone': pageAddToPhone,
  offline: pageOffline,
  about: pageAbout,
};

/** Page ids are "home", "journey", ..., plus "story:<id>" and "topic:<id>". */
function renderContent(page: string): { content: string; section: string } {
  const [kind, id] = page.split(':');
  if (kind === 'story' && id) {
    return { content: pageStory(find(STORIES, id, 'story')), section: 'stories' };
  }
  if (kind === 'topic' && id) {
    return { content: pageTopic(find(TOPICS, id, 'topic')), section: 'questions' };
  }
  const render = STATIC_PAGES[page];
  if (!render) {
    throw new Error(`Unknown page: ${page}`);
  }
  return { content: render(), section: page };
}

export function renderPage(page: string): string {
  const { content, section } = renderContent(page);
  return `
  <header class="site-header">
    <div class="header-shell">
      <a class="brand-kicker" href="./index.html" aria-label="Gospel Journey Home">Gospel Journey</a>
      <button class="menu-button" id="menu-button" aria-expanded="false" aria-controls="main-nav">Menu</button>
      <nav id="main-nav" class="main-nav" aria-label="Primary">
        ${renderNav(primaryNav, page, section)}
      </nav>
    </div>
  </header>

  <main id="main-content" tabindex="-1">
    ${content}
  </main>

  <footer class="site-footer">
    <div>
      <h2>Gospel Journey</h2>
      <p>An interactive path through Scripture to understand the good news of Jesus Christ.</p>
      <blockquote>“For I am not ashamed of the gospel of Christ: for it is the power of God unto salvation to every one that believeth...”</blockquote>
      <p>Romans 1:16 (KJV)</p>
    </div>
    <nav class="footer-links" aria-label="Footer">
      ${renderNav(footerNav, page, section)}
    </nav>
    <p class="footer-credit">Part of <a href="https://prayersealed.org/">Prayer Sealed Ministries</a></p>
  </footer>
`;
}
