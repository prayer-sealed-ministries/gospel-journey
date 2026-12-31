import type { NextStep } from '../types';

export const NEXT_STEPS: NextStep[] = [
  {
    title: 'Read the Gospel of John',
    summary: 'Start with Jesus\' words and works to anchor your faith in who He is.',
    verseIds: ['john-1-14'],
    link: { href: './john.html', label: 'Start Reading John' },
  },
  {
    title: 'Pray Honestly Every Day',
    summary: 'Talk to God with honesty, gratitude, confession, and dependence.',
    verseIds: ['phil-4-6'],
    link: { href: './prayer-response.html', label: 'Turn Scripture Into Prayer' },
  },
  {
    title: 'Tell Another Believer',
    summary: 'Share your decision with a mature Christian who can encourage you.',
    verseIds: ['rom-10-9'],
    link: { href: './talk.html', label: 'Tell Us Too' },
  },
  {
    title: 'Find a Bible-Believing Church',
    summary: 'The Christian life is lived in community under Scripture.',
    verseIds: ['acts-2-41-42'],
    link: { href: './talk.html', label: 'Ask Us for Help' },
  },
  {
    title: 'Be Baptized',
    summary: 'Baptism is an outward confession of faith in Christ.',
    verseIds: ['matt-28-19-20'],
    link: { href: './talk.html', label: 'Ask About Baptism' },
  },
  {
    title: 'Begin Learning Scripture',
    summary: 'Let God\'s Word shape your mind and heart each day.',
    verseIds: ['ps-119-11'],
    link: { href: './scripture-library.html', label: 'Open the Scripture Library' },
  },
  {
    title: 'Follow Jesus One Day at a Time',
    summary: 'Discipleship grows through daily trust and obedience.',
    verseIds: ['john-15-5'],
    link: { href: './stories.html', label: 'See How Jesus Loved People' },
  },
  {
    title: 'Expect Growth, Not Instant Perfection',
    summary: 'God is patient and faithful to continue His work in you.',
    verseIds: ['phil-1-6', '2cor-5-17'],
    link: { href: './can-god-forgive-me.html', label: 'When You Fall Again' },
  },
];
