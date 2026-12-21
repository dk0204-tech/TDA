import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  BookOpen,
  Boxes,
  Crosshair,
  FileText,
  FlaskConical,
  GitFork,
  Info,
  LayoutDashboard,
  Layers,
  Shuffle,
  TrendingUp,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Learning',
    items: [
      { to: '/learn/algorithms', label: 'Algorithms', icon: BookOpen },
      { to: '/learn/decision-trees', label: 'Decision Trees', icon: GitFork },
      { to: '/learn/bagging', label: 'Bagging', icon: Boxes },
      { to: '/learn/boosting', label: 'Boosting', icon: Layers },
    ],
  },
  {
    label: 'Experiments',
    items: [
      { to: '/laboratory', label: 'Model Laboratory', icon: FlaskConical },
      { to: '/comparison', label: 'Model Comparison', icon: BarChart3 },
      { to: '/prediction', label: 'Prediction Studio', icon: Crosshair },
    ],
  },
  {
    label: 'Research',
    items: [
      { to: '/methodology', label: 'Methodology', icon: FileText },
      { to: '/about', label: 'About', icon: Info },
    ],
  },
];

export const LEARN_TOPICS = [
  { slug: 'algorithms', label: 'Algorithms', icon: BookOpen },
  { slug: 'decision-trees', label: 'Decision Trees', icon: GitFork },
  { slug: 'bagging', label: 'Bagging', icon: Boxes },
  { slug: 'boosting', label: 'Boosting', icon: Layers },
] as const;

export const MODEL_ICONS = {
  tree: GitFork,
  trees: Boxes,
  shuffle: Shuffle,
  layers: Layers,
  trending: TrendingUp,
} as const;

const SECTION_TITLES: Array<{ test: (pathname: string) => boolean; title: string; section: string }> = [
  { test: (p) => p === '/', title: 'Overview', section: 'Dashboard' },
  { test: (p) => p.startsWith('/learn/decision-trees'), title: 'Decision Trees', section: 'Learning' },
  { test: (p) => p.startsWith('/learn/bagging'), title: 'Bagging', section: 'Learning' },
  { test: (p) => p.startsWith('/learn/boosting'), title: 'Boosting', section: 'Learning' },
  { test: (p) => p.startsWith('/learn'), title: 'Algorithms', section: 'Learning' },
  { test: (p) => p.startsWith('/laboratory'), title: 'Model Laboratory', section: 'Experiments' },
  { test: (p) => p.startsWith('/comparison'), title: 'Model Comparison', section: 'Experiments' },
  { test: (p) => p.startsWith('/prediction'), title: 'Prediction Studio', section: 'Experiments' },
  { test: (p) => p.startsWith('/methodology'), title: 'Methodology', section: 'Research' },
  { test: (p) => p.startsWith('/about'), title: 'About the Project', section: 'Research' },
];

export function getPageMeta(pathname: string): { title: string; section: string } {
  return SECTION_TITLES.find((entry) => entry.test(pathname)) ?? { title: 'Page Not Found', section: 'EnsembleLab' };
}
