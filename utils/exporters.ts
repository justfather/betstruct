import { SiteStructure, GeneratedBrief, BriefData } from '../types';

/**
 * Export combined data as Markdown
 */
export function exportAsMarkdown(
  structure: SiteStructure,
  briefs: GeneratedBrief[],
  websiteName: string
): string {
  const date = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const domain = websiteName.replace(/^https?:\/\//, '').replace(/\/$/, '') || 'yourwebsite.com';
  const successfulBriefs = briefs.filter(b => b.status === 'success');

  let md = `# Complete SEO Brief: ${structure.siteName}\n\n`;
  md += `**Website:** ${domain}\n`;
  md += `**Focus:** ${structure.primaryFocus}\n`;
  md += `**Generated:** ${date}\n`;
  md += `**Total Pages:** ${structure.nodes.length}\n`;
  md += `**Briefs Generated:** ${successfulBriefs.length}\n\n`;
  md += `---\n\n`;

  // Strategy Summary
  md += `## Strategy Summary\n\n`;
  md += `${structure.summary}\n\n`;
  md += `**SEO Strategy:** ${structure.seoStrategy}\n\n`;
  md += `---\n\n`;

  // URL Structure Table
  md += `## URL Structure Overview\n\n`;
  md += `| Priority | URL | Category | Keywords |\n`;
  md += `|:--------:|-----|----------|----------|\n`;

  structure.nodes
    .sort((a, b) => a.priority - b.priority)
    .forEach(node => {
      const url = node.path === '/' ? `https://${domain}` : `https://${domain}${node.path}`;
      const keywords = node.seoKeywords.slice(0, 3).join(', ');
      md += `| P${node.priority} | ${url} | ${node.category} | ${keywords} |\n`;
    });

  md += `\n---\n\n`;

  // Individual Briefs
  md += `## SEO Briefs\n\n`;

  successfulBriefs.forEach((brief, index) => {
    try {
      const data: BriefData = JSON.parse(brief.content);
      data.url = brief.pageData.url; // Ensure correct URL

      md += `### ${index + 1}. ${brief.pageData.pageTitle}\n\n`;
      md += `**URL:** ${data.url}\n`;
      md += `**Category:** ${brief.pageData.category}\n\n`;

      md += `**Main Keywords:**\n`;
      data.mainKeywords.forEach(kw => {
        md += `- ${kw}\n`;
      });
      md += `\n`;

      md += `**Additional Keywords:**\n`;
      data.additionalKeywords.forEach(kw => {
        md += `- ${kw}\n`;
      });
      md += `\n`;

      md += `**SEO Title:** ${data.seoTitle} (${data.seoTitle.length}/70)\n\n`;
      md += `**SEO Description:** ${data.seoDescription} (${data.seoDescription.length}/150)\n\n`;

      md += `**Internal Links:**\n`;
      data.internalLinks.forEach(link => {
        md += `- ${link}\n`;
      });
      md += `\n---\n\n`;

    } catch (e) {
      console.error('Failed to parse brief for export:', e);
    }
  });

  return md;
}

/**
 * Export combined data as JSON
 */
export function exportAsJSON(
  structure: SiteStructure,
  briefs: GeneratedBrief[],
  websiteName: string
): object {
  const domain = websiteName.replace(/^https?:\/\//, '').replace(/\/$/, '') || 'yourwebsite.com';
  const successfulBriefs = briefs.filter(b => b.status === 'success');

  return {
    metadata: {
      websiteName: domain,
      siteName: structure.siteName,
      primaryFocus: structure.primaryFocus,
      generatedAt: new Date().toISOString(),
      totalPages: structure.nodes.length,
      successfulBriefs: successfulBriefs.length,
    },
    strategy: {
      summary: structure.summary,
      seoStrategy: structure.seoStrategy,
    },
    structure: structure.nodes.map(node => ({
      path: node.path,
      url: node.path === '/' ? `https://${domain}` : `https://${domain}${node.path}`,
      title: node.title,
      description: node.description,
      priority: node.priority,
      category: node.category,
      seoKeywords: node.seoKeywords,
    })),
    briefs: successfulBriefs.map(brief => {
      try {
        const data: BriefData = JSON.parse(brief.content);
        return {
          url: brief.pageData.url,
          category: brief.pageData.category,
          pageTitle: brief.pageData.pageTitle,
          mainKeyword: brief.pageData.mainKeyword,
          briefData: {
            ...data,
            url: brief.pageData.url, // Ensure correct URL
          },
        };
      } catch (e) {
        return {
          url: brief.pageData.url,
          error: 'Failed to parse brief data',
        };
      }
    }),
  };
}

/**
 * Export briefs as CSV
 */
export function exportAsCSV(briefs: GeneratedBrief[]): string {
  const successfulBriefs = briefs.filter(b => b.status === 'success');

  // CSV Header
  const headers = [
    'URL',
    'Page Title',
    'Category',
    'Main Keywords',
    'Additional Keywords',
    'SEO Title',
    'SEO Title Length',
    'SEO Description',
    'SEO Description Length',
    'Internal Links'
  ];

  const rows = successfulBriefs.map(brief => {
    try {
      const data: BriefData = JSON.parse(brief.content);
      return [
        brief.pageData.url,
        brief.pageData.pageTitle,
        brief.pageData.category,
        data.mainKeywords.join('; '),
        data.additionalKeywords.join('; '),
        data.seoTitle,
        data.seoTitle.length.toString(),
        data.seoDescription,
        data.seoDescription.length.toString(),
        data.internalLinks.join('; ')
      ];
    } catch (e) {
      return [brief.pageData.url, brief.pageData.pageTitle, brief.pageData.category, '', '', '', '', '', '', ''];
    }
  });

  // Escape CSV values
  const escapeCSV = (value: string): string => {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(','))
  ].join('\n');

  return csvContent;
}

/**
 * Trigger file download
 */
export function downloadFile(content: string, filename: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}
