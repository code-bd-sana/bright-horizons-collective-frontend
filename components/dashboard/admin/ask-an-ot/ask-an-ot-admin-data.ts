export type AskOtOrderStatus = 'PENDING_REPLY' | 'IN_REVIEW' | 'REPLIED';

export type RecommendationType = 'PARENT_RESOURCE' | 'FREE_ACTIVITY' | 'TOY_SPOTLIGHT';

export type WebsiteRecommendation = {
  id: string;
  type: RecommendationType;
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
};

export type AskOtSenderRole = 'ADMIN' | 'USER';

export type AskOtThreadMessage = {
  id: string;
  senderRole: AskOtSenderRole;
  senderName: string;
  body: string;
  recommendations: WebsiteRecommendation[];
  createdAt: string;
};

export type AskOtQuestionItem = {
  id: string;
  questionNumber: number;
  questionText: string;
  messages: AskOtThreadMessage[];
};

export type AskOtOrderSubmission = {
  id: string;
  orderNumber: string;
  purchasedAt: string;
  packageTitle: string;
  questionCount: number;
  amountPaid: number;
  stripeRef: string;
  status: AskOtOrderStatus;
  caregiverFirstName: string;
  email: string;
  childAgeRange: string;
  stateOfResidence: string;
  medicalHistory?: string;
  agreedToTerms: boolean;
  repliedAt?: string;
  questions: AskOtQuestionItem[];
};

export const RECOMMENDATION_TYPE_META: Record<
  RecommendationType,
  { label: string; badgeClass: string }
> = {
  PARENT_RESOURCE: {
    label: 'Parent Resource',
    badgeClass: 'bg-[#FCE9E3] text-[#614840]',
  },
  FREE_ACTIVITY: {
    label: 'Free Activity',
    badgeClass: 'bg-[#E3F7EC] text-[#16643B]',
  },
  TOY_SPOTLIGHT: {
    label: 'Toy Spotlight',
    badgeClass: 'bg-[#E0F2FE] text-[#174A4D]',
  },
};

export const DEMO_WEBSITE_RECOMMENDATIONS: WebsiteRecommendation[] = [
  {
    id: 'demo-pr-1',
    type: 'PARENT_RESOURCE',
    title: 'Big Emotions Co-Regulation Toolkit',
    subtitle: 'Big Emotions & Emotional Regulation · Guide',
    href: '/parent-resources',
    badge: '$9.99',
  },
  {
    id: 'demo-pr-2',
    type: 'PARENT_RESOURCE',
    title: 'Picky Eating Low-Pressure Mealtime Guide',
    subtitle: 'Picky Eating & Mealtime · Printable',
    href: '/parent-resources',
    badge: 'Free',
  },
  {
    id: 'demo-pr-3',
    type: 'PARENT_RESOURCE',
    title: 'Visual Evening & Bedtime Routine Cards',
    subtitle: 'Sleep & Daily Routines · PDF',
    href: '/parent-resources',
    badge: '$4.99',
  },
  {
    id: 'demo-act-1',
    type: 'FREE_ACTIVITY',
    title: 'Sensory Rice Bin Exploration',
    subtitle: '12–24 mo · Sensory · Easy · 15 min',
    href: '/explore',
    badge: 'Free',
  },
  {
    id: 'demo-act-2',
    type: 'FREE_ACTIVITY',
    title: 'Tongs & Pom-Pom Color Sort',
    subtitle: '2–3 yr · Fine Motor · Easy · 10 min',
    href: '/explore',
    badge: 'Free',
  },
  {
    id: 'demo-act-3',
    type: 'FREE_ACTIVITY',
    title: 'Pillow Obstacle Crash Course',
    subtitle: '3–5 yr · Gross Motor · Moderate · 20 min',
    href: '/explore',
    badge: 'Free',
  },
  {
    id: 'demo-toy-1',
    type: 'TOY_SPOTLIGHT',
    title: 'Kinetic Sensory Sand Kit',
    subtitle: '24–60 mo · Sensory Processing',
    href: '/explore?tab=therapy-toys',
    badge: 'OT Favorite',
  },
  {
    id: 'demo-toy-2',
    type: 'TOY_SPOTLIGHT',
    title: 'Wooden Rainbow Balance Stepping Stones',
    subtitle: '24–84 mo · Gross Motor & Balance',
    href: '/explore?tab=therapy-toys',
    badge: 'OT Favorite',
  },
  {
    id: 'demo-toy-3',
    type: 'TOY_SPOTLIGHT',
    title: 'Silicone Squeeze & Pop Fine Motor Pegs',
    subtitle: '18–48 mo · Fine Motor',
    href: '/explore?tab=therapy-toys',
    badge: 'OT Favorite',
  },
];

export const DEMO_ASK_OT_ORDERS: AskOtOrderSubmission[] = [
  {
    id: 'ord-2048',
    orderNumber: 'OT-2048',
    purchasedAt: '2026-12-27T15:20:00Z',
    packageTitle: '3 questions',
    questionCount: 3,
    amountPaid: 9.99,
    stripeRef: 'pi_3QDemoAskOt2048',
    status: 'PENDING_REPLY',
    caregiverFirstName: 'Emily',
    email: 'emily.miller@example.com',
    childAgeRange: '3–5 years',
    stateOfResidence: 'North Carolina',
    medicalHistory:
      'Mild sensory sensitivities around loud noises and messy textures during art and meals.',
    agreedToTerms: true,
    questions: [
      {
        id: 'ord-2048-q1',
        questionNumber: 1,
        questionText:
          'My 4-year-old refuses to sit at the dinner table for more than 3 minutes and gags when new textures touch his plate. How can we build mealtime comfort without power struggles?',
        messages: [],
      },
      {
        id: 'ord-2048-q2',
        questionNumber: 2,
        questionText:
          'Transitions out of screen time or playtime trigger big meltdowns every evening before bath. Are there simple sensory transition routines that actually help?',
        messages: [],
      },
      {
        id: 'ord-2048-q3',
        questionNumber: 3,
        questionText:
          'He avoids holding crayons with his fingers and switches hands often when coloring. What low-pressure play activities strengthen hand grasp at home?',
        messages: [],
      },
    ],
  },
  {
    id: 'ord-2047',
    orderNumber: 'OT-2047',
    purchasedAt: '2026-12-26T18:45:00Z',
    packageTitle: 'First 2 questions',
    questionCount: 2,
    amountPaid: 1.99,
    stripeRef: 'pi_3QDemoAskOt2047',
    status: 'PENDING_REPLY',
    caregiverFirstName: 'Marcus',
    email: 'marcus.bennett@example.com',
    childAgeRange: '12–24 months',
    stateOfResidence: 'Texas',
    medicalHistory: 'Born at 36 weeks, currently in early intervention for gross motor support.',
    agreedToTerms: true,
    repliedAt: '2026-12-26T20:10:00Z',
    questions: [
      {
        id: 'ord-2047-q1',
        questionNumber: 1,
        questionText:
          'Our 18-month-old craves crashing into the couch cushions constantly before naps. Should we discourage this or redirect it safely?',
        messages: [
          {
            id: 'msg-2047-1',
            senderRole: 'ADMIN',
            senderName: 'Jaicy (Pediatric OT)',
            body: 'That craving for deep pressure and crashing is very common proprioceptive seeking! Instead of discouraging it, try setting up a safe 5-minute "heavy work" cushion crash routine 20 minutes before nap time, followed by a calm squeeze hug or quiet book.',
            recommendations: [
              {
                id: 'demo-act-3',
                type: 'FREE_ACTIVITY',
                title: 'Pillow Obstacle Crash Course',
                subtitle: '3–5 yr · Gross Motor · Moderate · 20 min',
                href: '/explore',
                badge: 'Free',
              },
            ],
            createdAt: '2026-12-26T20:10:00Z',
          },
          {
            id: 'msg-2047-2',
            senderRole: 'USER',
            senderName: 'Marcus (Caregiver)',
            body: 'We tried cushion crashing 20 minutes before nap today and it helped so much! Should we stop a couple minutes early if he gets extra giggly right before getting into the crib?',
            recommendations: [],
            createdAt: '2026-12-27T09:15:00Z',
          },
        ],
      },
      {
        id: 'ord-2047-q2',
        questionNumber: 2,
        questionText:
          'What simple kitchen-item games can we play while cooking dinner so he practices pincer grasp safely next to me?',
        messages: [],
      },
    ],
  },
  {
    id: 'ord-2046',
    orderNumber: 'OT-2046',
    purchasedAt: '2026-12-25T11:10:00Z',
    packageTitle: '1 question',
    questionCount: 1,
    amountPaid: 4.99,
    stripeRef: 'pi_3QDemoAskOt2046',
    status: 'REPLIED',
    caregiverFirstName: 'Hannah',
    email: 'hannah.brooks@example.com',
    childAgeRange: '2–3 years',
    stateOfResidence: 'Colorado',
    medicalHistory: '',
    agreedToTerms: true,
    repliedAt: '2026-12-25T19:30:00Z',
    questions: [
      {
        id: 'ord-2046-q1',
        questionNumber: 1,
        questionText:
          'Our 2.5-year-old cries every time we wash her hair and hates water near her forehead. What gradual desensitization steps can we try at bath time?',
        messages: [
          {
            id: 'msg-2046-1',
            senderRole: 'ADMIN',
            senderName: 'Jaicy (Pediatric OT)',
            body: 'Water near the face can feel overwhelming for toddlers with tactile sensitivity. Try practicing pouring water over toys first, offering a dry folded washcloth for her to hold over her eyes like a "superhero shield," and using a gentle cup rinse from the crown backward while letting her hold a second cup.',
            recommendations: [
              {
                id: 'demo-pr-3',
                type: 'PARENT_RESOURCE',
                title: 'Visual Evening & Bedtime Routine Cards',
                subtitle: 'Sleep & Daily Routines · PDF',
                href: '/parent-resources',
                badge: '$4.99',
              },
              {
                id: 'demo-toy-1',
                type: 'TOY_SPOTLIGHT',
                title: 'Kinetic Sensory Sand Kit',
                subtitle: '24–60 mo · Sensory Processing',
                href: '/explore?tab=therapy-toys',
                badge: 'OT Favorite',
              },
            ],
            createdAt: '2026-12-25T19:30:00Z',
          },
          {
            id: 'msg-2046-2',
            senderRole: 'USER',
            senderName: 'Hannah (Caregiver)',
            body: 'The dry washcloth "superhero shield" worked on the first try! Thank you so much for the printable routine cards too.',
            recommendations: [],
            createdAt: '2026-12-26T08:40:00Z',
          },
        ],
      },
    ],
  },
  {
    id: 'ord-2045',
    orderNumber: 'OT-2045',
    purchasedAt: '2026-12-24T09:05:00Z',
    packageTitle: '5 questions',
    questionCount: 5,
    amountPaid: 14.99,
    stripeRef: 'pi_3QDemoAskOt2045',
    status: 'PENDING_REPLY',
    caregiverFirstName: 'Rachel',
    email: 'rachel.carter@example.com',
    childAgeRange: '5–7 years',
    stateOfResidence: 'California',
    medicalHistory: 'ADHD evaluation in progress; struggles with morning dressing and backpacks.',
    agreedToTerms: true,
    questions: [
      {
        id: 'ord-2045-q1',
        questionNumber: 1,
        questionText:
          'Mornings take 45 minutes just to get socks and shoes on without tears. How can we sequence morning dressing independently?',
        messages: [],
      },
      {
        id: 'ord-2045-q2',
        questionNumber: 2,
        questionText:
          'She complains that every sock seam hurts her toes. Are there sensory-friendly sock strategies?',
        messages: [],
      },
      {
        id: 'ord-2045-q3',
        questionNumber: 3,
        questionText:
          'After school she drops straight onto the floor exhausted and irritable for an hour. How can we structure after-school decompression?',
        messages: [],
      },
      {
        id: 'ord-2045-q4',
        questionNumber: 4,
        questionText:
          'She reverses several letters and gets frustrated quickly during 10-minute homework blocks. How much pencil practice is appropriate?',
        messages: [],
      },
      {
        id: 'ord-2045-q5',
        questionNumber: 5,
        questionText:
          'What calming bedtime toy or tactile routine helps wind down a busy brain at 8pm?',
        messages: [],
      },
    ],
  },
];
