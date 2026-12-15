import { opticsDomain } from './domains/optics';
import type { ResearchDocument, ResearchDomain, PaperTrack } from '../types/research';

/**
 * Multi-domain Research Registry.
 * Adding a new research direction in the future only requires creating
 * `src/data/domains/<domainId>.ts` and appending it to `RESEARCH_DOMAINS`.
 */
export const RESEARCH_DOMAINS: ResearchDomain[] = [opticsDomain];

export function getDomainById(domainId: string | null | undefined): ResearchDomain {
  if (domainId) {
    const found = RESEARCH_DOMAINS.find((d) => d.id === domainId);
    if (found) return found;
  }
  return RESEARCH_DOMAINS[0];
}

export function getDocumentById(
  domain: ResearchDomain,
  docId: string | null | undefined,
): ResearchDocument {
  if (docId) {
    const found = domain.documents.find((doc) => doc.id === docId);
    if (found) return found;
  }
  return domain.documents[0];
}

export function getTrackById(
  domain: ResearchDomain,
  trackId: string | null | undefined,
): PaperTrack | undefined {
  if (!trackId) return undefined;
  return domain.tracks.find((t) => t.id === trackId);
}

export interface SearchHit {
  id: string;
  kind: 'document' | 'section' | 'track' | 'archive';
  domainId: string;
  title: string;
  subtitle: string;
  badge: string;
  docId?: string;
  page?: number;
  view: 'overview' | 'framework' | 'reader' | 'artifacts';
  archivePath?: string;
}

export function searchResearchCatalog(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const domain of RESEARCH_DOMAINS) {
    for (const track of domain.tracks) {
      const hay = `${track.code} ${track.titleCn} ${track.titleEn} ${track.targetJournal} ${track.summary} ${track.regimeTag} ${track.governingParam}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          id: `track:${domain.id}:${track.id}`,
          kind: 'track',
          domainId: domain.id,
          title: `${track.code} ${track.titleCn}`,
          subtitle: track.targetJournal,
          badge: '论文方向',
          docId: track.primaryDocIds[0],
          page: 1,
          view: 'overview',
        });
      }
    }

    for (const doc of domain.documents) {
      const docHay = `${doc.title} ${doc.subtitle} ${doc.shortLabel} ${doc.abstract} ${doc.archivePath}`.toLowerCase();
      if (docHay.includes(q)) {
        hits.push({
          id: `doc:${doc.id}`,
          kind: 'document',
          domainId: domain.id,
          title: doc.title,
          subtitle: `${doc.pages} 页 / ${doc.sizeMb.toFixed(2)} MB`,
          badge: doc.language === 'EN' ? '英文稿件' : '中文文档',
          docId: doc.id,
          page: 1,
          view: 'reader',
        });
      }

      for (const item of doc.toc) {
        if (item.title.toLowerCase().includes(q)) {
          hits.push({
            id: `toc:${doc.id}:${item.page}:${item.title}`,
            kind: 'section',
            domainId: domain.id,
            title: item.title,
            subtitle: `${doc.shortLabel} (p.${item.page})`,
            badge: `第 ${item.page} 页`,
            docId: doc.id,
            page: item.page,
            view: 'reader',
          });
        }
      }
    }

    for (const entry of domain.archiveEntries) {
      const hay = `${entry.path} ${entry.description} ${entry.countSummary}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          id: `arc:${domain.id}:${entry.path}`,
          kind: 'archive',
          domainId: domain.id,
          title: entry.path,
          subtitle: entry.description,
          badge: '归档路径',
          view: 'artifacts',
          archivePath: entry.path,
        });
      }
    }
  }

  return hits.slice(0, 32);
}
