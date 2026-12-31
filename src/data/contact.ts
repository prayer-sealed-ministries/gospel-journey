export const CONTACT_EMAIL = 'support@prayersealed.org';

const mailto = (subject: string, body: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}`;

export const CONTACT_LINKS = {
  trusted: {
    label: 'Tell Us You Trusted Christ',
    description: 'We would love to rejoice with you, pray for you, and help with what comes next.',
    href: mailto(
      'I trusted Christ',
      'Hello,\n\nI trusted Jesus Christ as my Savior through Gospel Journey.\n\nMy first name:\n\nSomething you could pray about for me:\n',
    ),
  },
  question: {
    label: 'Ask a Question',
    description: 'No question is too basic, too hard, or too honest.',
    href: mailto('I have a question', 'Hello,\n\nMy question is:\n\n'),
  },
  prayer: {
    label: 'Ask for Prayer',
    description: 'Tell us as much or as little as you want. A first name is enough.',
    href: mailto('Please pray for me', 'Hello,\n\nPlease pray for:\n\n'),
  },
} as const;
