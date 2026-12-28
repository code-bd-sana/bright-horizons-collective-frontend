import { CheckCircle2, ClipboardList, MessageCircleQuestion, type LucideIcon } from 'lucide-react';

export type AskOtPackageCode = 'INTRO_2' | 'SINGLE_1' | 'BUNDLE_3' | 'BUNDLE_5';

export type QuestionPackage = {
  id: string;
  code: AskOtPackageCode;
  title: string;
  subtitle: string;
  questionCount: number;
  price: number;
  perQuestionText: string;
  badge?: string;
  badgeTone?: 'intro' | 'popular';
  introOnlyOncePerCustomer?: boolean;
  eligible?: boolean;
  highlights: string[];
};

export type FlowStep = 'select' | 'submit' | 'submitted';

export type HowItWorksStep = {
  step: string;
  title: string;
  description: string;
  icon: LucideIcon;
  cardBg: string;
  cardBorder: string;
  iconBg: string;
};

export const QUESTION_PACKAGES: QuestionPackage[] = [
  {
    id: 'intro-2',
    code: 'INTRO_2',
    title: 'First 2 questions',
    subtitle: 'Introductory offer - once per customer',
    questionCount: 2,
    price: 1.99,
    perQuestionText: '$1.00 per question',
    badge: 'Introductory Offer',
    badgeTone: 'intro',
    introOnlyOncePerCustomer: true,
    eligible: true,
    highlights: [
      'Great way to try Ask an OT for the first time',
      'Ask up to 2 child development questions',
      'Available once per family account',
    ],
  },
  {
    id: 'single-1',
    code: 'SINGLE_1',
    title: '1 question',
    subtitle: 'Individual question',
    questionCount: 1,
    price: 4.99,
    perQuestionText: '$4.99 per question',
    introOnlyOncePerCustomer: false,
    eligible: true,
    highlights: [
      'Focused guidance for one specific concern',
      'Practical strategies tailored to your child’s age',
      'Written response you can revisit anytime',
    ],
  },
  {
    id: 'bundle-3',
    code: 'BUNDLE_3',
    title: '3 questions',
    subtitle: 'Multiple parenting concerns',
    questionCount: 3,
    price: 9.99,
    perQuestionText: '$3.33 per question',
    badge: 'Most Popular',
    badgeTone: 'popular',
    introOnlyOncePerCustomer: false,
    eligible: true,
    highlights: [
      'Ideal for connecting routines, sensory & play goals',
      'Save 33% compared to individual questions',
      'Use across one or multiple daily routines',
    ],
  },
  {
    id: 'bundle-5',
    code: 'BUNDLE_5',
    title: '5 questions',
    subtitle: 'Additional support',
    questionCount: 5,
    price: 14.99,
    perQuestionText: '$3.00 per question',
    introOnlyOncePerCustomer: false,
    eligible: true,
    highlights: [
      'Best option for comprehensive home support',
      'Save 40% compared to individual questions',
      'Follow up across several developmental areas',
    ],
  },
];

export const CHILD_AGE_RANGES = [
  '0–12 months',
  '12–24 months',
  '2–3 years',
  '3–5 years',
  '5–7 years',
  '8–12 years',
  '13+ years',
];

export const US_STATES = [
  'Alabama',
  'Alaska',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'District of Columbia',
  'Florida',
  'Georgia',
  'Hawaii',
  'Idaho',
  'Illinois',
  'Indiana',
  'Iowa',
  'Kansas',
  'Kentucky',
  'Louisiana',
  'Maine',
  'Maryland',
  'Massachusetts',
  'Michigan',
  'Minnesota',
  'Mississippi',
  'Missouri',
  'Montana',
  'Nebraska',
  'Nevada',
  'New Hampshire',
  'New Jersey',
  'New Mexico',
  'New York',
  'North Carolina',
  'North Dakota',
  'Ohio',
  'Oklahoma',
  'Oregon',
  'Pennsylvania',
  'Rhode Island',
  'South Carolina',
  'South Dakota',
  'Tennessee',
  'Texas',
  'Utah',
  'Vermont',
  'Virginia',
  'Washington',
  'West Virginia',
  'Wisconsin',
  'Wyoming',
  'Outside United States',
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: '01',
    title: 'Select a Question Package',
    description:
      'Pick the one-time question bundle that fits your current parenting questions—no subscription required.',
    icon: CheckCircle2,
    cardBg: 'bg-[#EDF6F2]',
    cardBorder: 'border-[#CFE3DC]',
    iconBg: 'bg-white text-[#2F7D7E]',
  },
  {
    step: '02',
    title: 'Share Your Child & Questions',
    description:
      'After checkout, tell us your child’s age, context, and the specific routines or milestones you want support with.',
    icon: ClipboardList,
    cardBg: 'bg-[#FFF3EE]',
    cardBorder: 'border-[#FAD9CA]',
    iconBg: 'bg-white text-[#F2985E]',
  },
  {
    step: '03',
    title: 'Receive Pediatric OT Guidance',
    description:
      'Get clear, practical parent education strategies written by a pediatric occupational therapist.',
    icon: MessageCircleQuestion,
    cardBg: 'bg-[#EEF6FD]',
    cardBorder: 'border-[#CBE4F6]',
    iconBg: 'bg-white text-[#2F7D7E]',
  },
];
