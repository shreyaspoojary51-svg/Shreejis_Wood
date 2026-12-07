import type { PageRoute } from '../data/catalog';

/**
 * @deprecated The premium conversion and metadata layers now render directly inside App.
 * Keeping this no-op export prevents stale imports in external previews from breaking.
 */
export function PremiumExperience(_props?: { currentPage?: PageRoute }) {
  return null;
}
