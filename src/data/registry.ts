import { opticsDomain } from './domains/optics';
import { satelliteControlDomain } from './domains/satellite-control';
import { satelliteFtcDomain } from './domains/satellite-ftc';
import { uavSafetyDomain } from './domains/uav-safety';
import { scienceEvalDomain } from './domains/science-eval';
import { aerialControlDomain } from './domains/aerial-control';
import type { ResearchDocument, ResearchDomain, PaperTrack } from '../types/research';

/**
 * Multi-domain Research Registry.
 * Adding a new research direction in the future only requires creating
 * `src/data/domains/<domainId>.ts` and appending it to `RESEARCH_DOMAINS`.
 */
export const RESEARCH_DOMAINS: ResearchDomain[] = [
  opticsDomain,
  satelliteControlDomain,
  satelliteFtcDomain,
  uavSafetyDomain,
  scienceEvalDomain,
  aerialControlDomain,
];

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
  kind: 'document' | 'section' | 'track' | 'archive' | 'workshop';
  domainId: string;
  title: string;
  subtitle: string;
  badge: string;
  docId?: string;
  page?: number;
  view: 'overview' | 'framework' | 'reader' | 'artifacts';
  archivePath?: string;
}

export function getDefaultSearchHits(): SearchHit[] {
  const hits: SearchHit[] = [];
  for (const domain of RESEARCH_DOMAINS) {
    for (const doc of domain.documents.filter((d) => d.category !== 'reference').slice(0, 2)) {
      hits.push({
        id: `default:${doc.id}`,
        kind: 'document',
        domainId: domain.id,
        title: doc.title,
        subtitle: `${domain.code} ${domain.shortName} / ${doc.pages} 页 / ${doc.sizeMb.toFixed(2)} MB`,
        badge:
          doc.category === 'proposal-cn'
            ? '实验申请'
            : doc.language === 'EN'
              ? '英文稿件'
              : '中文文档',
        docId: doc.id,
        page: 1,
        view: 'reader',
      });
    }
  }
  return hits.slice(0, 12);
}

export function searchResearchCatalog(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const domain of RESEARCH_DOMAINS) {
    const domainPrefix = `${domain.code} ${domain.name} ${domain.shortName}`.toLowerCase();
    for (const track of domain.tracks) {
      const hay = `${domainPrefix} ${track.code} ${track.titleCn} ${track.titleEn} ${track.targetJournal} ${track.summary} ${track.regimeTag} ${track.governingParam}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          id: `track:${domain.id}:${track.id}`,
          kind: 'track',
          domainId: domain.id,
          title: `${domain.code} ${track.code} ${track.titleCn}`,
          subtitle: track.targetJournal,
          badge: '论文方向',
          docId: track.primaryDocIds[0],
          page: 1,
          view: 'overview',
        });
      }
    }

    for (const doc of domain.documents) {
      const refGroupHay = `${doc.refCode ?? ''} ${(doc.refTrackIds ?? []).join(' ')} ${doc.updatedLabel}`;
      const docHay = `${domainPrefix} ${refGroupHay} ${doc.title} ${doc.subtitle} ${doc.shortLabel} ${doc.abstract} ${doc.archivePath}`.toLowerCase();
      if (docHay.includes(q)) {
        const docBadge =
          doc.category === 'reference'
            ? `参考文献${doc.refCode ? ` ${doc.refCode}` : ''}`
            : doc.category === 'proposal-cn'
              ? '实验申请'
              : doc.language === 'EN'
                ? '英文稿件'
                : '中文文档';
        hits.push({
          id: `doc:${doc.id}`,
          kind: 'document',
          domainId: domain.id,
          title: doc.title,
          subtitle: `${domain.code} ${domain.shortName}${doc.category === 'reference' ? ` · ${doc.updatedLabel}` : ''} / ${doc.pages} 页 / ${doc.sizeMb.toFixed(2)} MB`,
          badge: docBadge,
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
            subtitle: `${domain.code} ${doc.shortLabel} (p.${item.page})`,
            badge: `第 ${item.page} 页`,
            docId: doc.id,
            page: item.page,
            view: 'reader',
          });
        }
      }

      if (doc.workshopGuide) {
        for (const pg of doc.workshopGuide.pageGuides) {
          const anchorStr = pg.annotations.flatMap((a) => a.anchors).join(' ');
          const bodyStr = pg.annotations
            .flatMap((a) => a.blocks.map((b) => b.body))
            .join(' ');
          const hay = `${domainPrefix} ${pg.pageLabel} ${pg.title} ${anchorStr} ${bodyStr}`.toLowerCase();
          if (hay.includes(q)) {
            const firstPage = pg.pages[0] ?? 1;
            hits.push({
              id: `ws-pg:${doc.id}:${pg.pageLabel}`,
              kind: 'workshop',
              domainId: domain.id,
              title: `[带读] ${pg.pageLabel}｜${pg.title}`,
              subtitle: `${domain.code} ${doc.shortLabel} · 建议 ${pg.minutes} 分钟`,
              badge: `带读 p.${firstPage}`,
              docId: doc.id,
              page: firstPage,
              view: 'reader',
            });
          }
        }
        for (const qa of doc.workshopGuide.defenseQas) {
          const hay = `${domainPrefix} ${qa.question} ${qa.answer} ${qa.pageHint}`.toLowerCase();
          if (hay.includes(q)) {
            hits.push({
              id: `ws-qa:${doc.id}:${qa.num}`,
              kind: 'workshop',
              domainId: domain.id,
              title: `[拆弹 Q${String(qa.num).padStart(2, '0')}] ${qa.question}`,
              subtitle: `${domain.code} 高压质疑应急 · ${qa.pageHint}`,
              badge: `证据 p.${qa.jumpPage}`,
              docId: doc.id,
              page: qa.jumpPage,
              view: 'reader',
            });
          }
        }
        for (const cl of doc.workshopGuide.cleaningLogic ?? []) {
          const hay = `${domainPrefix} ${cl.stage} ${cl.scriptRef} ${cl.scale} ${cl.concurrency} ${cl.rules.join(' ')} ${cl.auditProof}`.toLowerCase();
          if (hay.includes(q)) {
            hits.push({
              id: `ws-clean:${doc.id}:${cl.stage}`,
              kind: 'workshop',
              domainId: domain.id,
              title: `[清洗逻辑] ${cl.stage}`,
              subtitle: `${cl.scriptRef} · ${cl.scale}`,
              badge: `定位 p.${cl.jumpPage}`,
              docId: doc.id,
              page: cl.jumpPage,
              view: 'reader',
            });
          }
        }
      }
    }

    for (const entry of domain.archiveEntries) {
      const hay = `${domainPrefix} ${entry.path} ${entry.description} ${entry.countSummary}`.toLowerCase();
      if (hay.includes(q)) {
        hits.push({
          id: `arc:${domain.id}:${entry.path}`,
          kind: 'archive',
          domainId: domain.id,
          title: entry.path,
          subtitle: `${domain.code} / ${entry.description}`,
          badge: '归档路径',
          view: 'artifacts',
          archivePath: entry.path,
        });
      }
    }
  }

  return hits.slice(0, 48);
}
