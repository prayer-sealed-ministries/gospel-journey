export type Scripture = {
  id: string;
  reference: string;
  text: string;
  theme: string;
  plainMeaning: string;
  reflectionQuestion?: string;
  prayerPrompt?: string;
  translation: 'KJV';
};

export type GospelStep = {
  id: string;
  title: string;
  /** Two or three words, for the step path and the home page. */
  shortTitle: string;
  mainIdea: string;
  verseIds: string[];
  explanation: string;
  reflectionQuestion: string;
  prayerResponse: string;
};

export type SectionPoint = {
  title: string;
  summary: string;
  verseIds: string[];
};

export type ScarletStop = {
  id: string;
  title: string;
  reference: string;
  whatHappened: string;
  promise: string;
  pointsToJesus: string;
  meansForMe: string;
};

export type ClarityCard = {
  title: string;
  summary: string;
  scriptureIds: string[];
};

export type PrayerPrompt = {
  title: string;
  verse: string;
  verseText: string;
  prayer: string;
};

export type NextStep = {
  title: string;
  summary: string;
  verseIds: string[];
  link: { href: string; label: string };
};

export type LibraryTheme = {
  theme: string;
  scriptureIds: string[];
};

export type StoryParagraph = { from: number; to: number };

export type Story = {
  id: string;
  title: string;
  tagline: string;
  reference: string;
  book: 'John' | 'Luke';
  chapter: number;
  setup: string[];
  /** Verse ranges, one per paragraph. A gap between ranges is shown as a break. */
  paragraphs: StoryParagraph[];
  notice: { heading: string; text: string }[];
  question: string;
  prayer: string;
  relatedTopicId: string;
};

export type Topic = {
  id: string;
  title: string;
  teaser: string;
  lead: string;
  sections: { heading: string; body: string[]; verseIds: string[] }[];
  prayer: string;
  relatedStoryId: string;
  /** Where to show crisis-line details, on pages people may reach in despair. */
  crisisHelp: 'top' | 'end' | 'none';
};

export type ReadingDay = {
  title: string;
  lookFor: string;
  question: string;
  keyVerse: number;
};
