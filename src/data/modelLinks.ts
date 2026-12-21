import { MODEL_CATALOG, MODEL_BY_ID } from './models';
import type { ModelId } from '../types/model';

export { MODEL_CATALOG, MODEL_BY_ID };

export interface LearnLink {
  to: string;
  label: string;
}

export function learnLinkFor(modelId: ModelId): LearnLink {
  switch (modelId) {
    case 'decision_tree':
      return { to: '/learn/decision-trees', label: 'Read the mechanics' };
    case 'random_forest':
      return { to: '/learn/bagging', label: 'Explore bagging' };
    case 'extra_trees':
      return { to: '/learn/bagging', label: 'Explore bagging' };
    case 'adaboost':
      return { to: '/learn/boosting', label: 'Explore boosting' };
    case 'gradient_boosting':
      return { to: '/learn/boosting', label: 'Explore boosting' };
  }
}
