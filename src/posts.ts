export const posts = Object.entries(import.meta.glob<{
  frontmatter: { title: string; date: string; category: string; summary: string; cover: number };
  Content: import('astro').MarkdownInstance<Record<string, unknown>>['Content'];
}>('./posts/*.md', { eager: true })).map(([path, file]) => ({
  slug: path.split('/').pop()!.slice(0, -3),
  ...file.frontmatter,
  Content: file.Content,
})).sort((a,b) => b.date.localeCompare(a.date));
