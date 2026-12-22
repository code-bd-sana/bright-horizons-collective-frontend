export const PARENT_RESOURCE_CATEGORIES = [
  'Big Emotions & Emotional Regulation',
  'Sensory Processing',
  'Picky Eating & Mealtime',
  'Sleep & Daily Routines',
  'Developmental Milestones',
  'Potty Training & Self-Care',
  'School Readiness',
  'Independent & Purposeful Play',
] as const;

export type ParentResourceCategory = (typeof PARENT_RESOURCE_CATEGORIES)[number];

export type ResourceAccessTier = 'Free' | 'Paid';
export type ResourcePurchaseFormat =
  'Free Download' | 'Individual' | 'Bundle' | 'Comprehensive Toolkit';

export interface ParentResourceCategoryMeta {
  name: ParentResourceCategory;
  shortDescription: string;
  href: string;
}

export function getParentResourceCategoryHref(category: string): string {
  return `/explore?tab=parent-resources&category=${encodeURIComponent(category)}`;
}

export const PARENT_RESOURCE_CATEGORY_DETAILS: ParentResourceCategoryMeta[] = [
  {
    name: 'Big Emotions & Emotional Regulation',
    shortDescription:
      'Calm-down tools, co-regulation scripts, feelings visuals, and meltdown recovery guides.',
    href: getParentResourceCategoryHref('Big Emotions & Emotional Regulation'),
  },
  {
    name: 'Sensory Processing',
    shortDescription:
      'Sensory diet templates, home sensory bin ideas, and strategies for sensory seekers or avoiders.',
    href: getParentResourceCategoryHref('Sensory Processing'),
  },
  {
    name: 'Picky Eating & Mealtime',
    shortDescription:
      'Stress-free food exploration ladders, seating posture guides, and playful mealtime routines.',
    href: getParentResourceCategoryHref('Picky Eating & Mealtime'),
  },
  {
    name: 'Sleep & Daily Routines',
    shortDescription:
      'Visual morning/bedtime schedules, transition cues, and calming wind-down rhythms.',
    href: getParentResourceCategoryHref('Sleep & Daily Routines'),
  },
  {
    name: 'Developmental Milestones',
    shortDescription:
      'Age-by-age motor, sensory, and self-help checklists with practical ways to support growth.',
    href: getParentResourceCategoryHref('Developmental Milestones'),
  },
  {
    name: 'Potty Training & Self-Care',
    shortDescription:
      'Step-by-step dressing, brushing, handwashing, and readiness-based potty routines.',
    href: getParentResourceCategoryHref('Potty Training & Self-Care'),
  },
  {
    name: 'School Readiness',
    shortDescription:
      'Pencil grasp play, scissor confidence, attention builders, and classroom transition prep.',
    href: getParentResourceCategoryHref('School Readiness'),
  },
  {
    name: 'Independent & Purposeful Play',
    shortDescription:
      'Open-ended play invitations, toy rotation plans, and focus-building independent stations.',
    href: getParentResourceCategoryHref('Independent & Purposeful Play'),
  },
];
