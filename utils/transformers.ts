import { SiteNode, PageStructure } from '../types';

/**
 * Convert a SiteNode to PageStructure format for brief generation
 */
export function siteNodeToPageStructure(
  node: SiteNode,
  websiteName: string
): PageStructure {
  // Clean the domain - remove protocol and trailing slash
  const domain = websiteName
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '') || 'yourwebsite.com';

  // Build full URL
  const fullUrl = node.path === '/'
    ? `https://${domain}`
    : `https://${domain}${node.path}`;

  return {
    url: fullUrl,
    category: node.category,
    mainKeyword: node.seoKeywords?.[0] || node.title,
    pageTitle: node.title,
  };
}

/**
 * Convert all SiteNodes to PageStructures
 */
export function structureToPageStructures(
  nodes: SiteNode[],
  websiteName: string
): PageStructure[] {
  return nodes.map(node => siteNodeToPageStructure(node, websiteName));
}

/**
 * Get priority label for display
 */
export function getPriorityLabel(priority: number): string {
  const labels: Record<number, string> = {
    1: 'Critical',
    2: 'High',
    3: 'Medium',
    4: 'Low',
    5: 'Optional'
  };
  return labels[priority] || 'Unknown';
}
