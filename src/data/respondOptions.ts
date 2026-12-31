type ResponseOption = { text: string; href: string; linkLabel: string };

export const RESPONSE_OPTIONS: Record<'trust' | 'learn' | 'questions' | 'prayed', ResponseOption> = {
  trust: {
    text: 'Jesus welcomes all who come to Him in faith. Read Romans 10:9-13 and speak honestly to the Lord in prayer. Then visit "I Trusted Christ. What Now?" for your next steps.',
    href: './next-steps.html',
    linkLabel: 'Go to Next Steps',
  },
  learn: {
    text: 'That is a wise step. Start with the Journey section and read the Gospel of John one chapter at a time. Ask God to show you who Jesus is.',
    href: './journey.html',
    linkLabel: 'Start the Journey',
  },
  questions: {
    text: 'Questions are welcome. Write your biggest question in the reflection box, and compare it with Scripture passages on this page. Keep seeking with an open Bible.',
    href: './journey.html#reflection-title',
    linkLabel: 'Open the reflection box',
  },
  prayed: {
    text: 'Praise God for your response. Continue in prayer, read John, and connect with a faithful local church. The Next Steps section is built for this moment.',
    href: './next-steps.html',
    linkLabel: 'Go to Next Steps',
  },
};
