/**
 * Case studies are only shown when published (closed deal + seller permission; enforced in content.config.ts).
 * For local review only, `SHOW_DRAFTS=true npm run build` also renders drafts with a DRAFT banner and noindex.
 * Never set SHOW_DRAFTS in Cloudflare.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

export type CaseStudy = CollectionEntry<'caseStudies'>;
export const showDrafts = process.env.SHOW_DRAFTS === 'true';

export async function getCaseStudies(): Promise<CaseStudy[]> {
  const all = await getCollection('caseStudies');
  return all
    .filter((c) => c.data.status === 'published' || showDrafts)
    .sort((a, b) => (b.data.closedDate?.valueOf() ?? 0) - (a.data.closedDate?.valueOf() ?? 0));
}
