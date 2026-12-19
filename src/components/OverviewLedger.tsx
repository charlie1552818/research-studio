import { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  CheckSquare,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  Layers,
  Library,
  Search,
  Square,
  StickyNote,
} from 'lucide-react';
import type { ResearchDocument, ResearchDomain, WorkbenchUserState } from '../types/research';
import { buildArchiveTreeUrl } from '../utils/storage';
import { MathFormula } from './MathFormula';

interface OverviewLedgerProps {
  domain: ResearchDomain;
  userState: WorkbenchUserState;
  onOpenDoc: (docId: string, page?: number) => void;
  onOpenDocNewTab: (doc: ResearchDocument) => void;
  onJumpFramework: () => void;
  onJumpArtifacts: () => void;
  onToggleMilestone: (milestoneId: string, nextDone: boolean) => void;
  onUpdateTrackMemo: (trackId: string, memo: string) => void;
  onExportBackup: () => void;
}

function docCategoryLabel(cat: ResearchDocument['category']): string {
  switch (cat) {
    case 'synthesis':
      return '总括报告';
    case 'proposal-cn':
      return '实验申请';
    case 'manuscript-en':
      return '英文投稿稿';
    case 'supplement-en':
      return '英文补充材料';
    case 'report-cn':
      return '中文专题报告';
    case 'reference':
      return '参考文献';
  }
}

function getRefGroupCode(domainId: string, trackId: string, fallbackCode: string): string {
  if (domainId === 'optics') {
    if (trackId === 'paper1') return 'A1';
    if (trackId === 'paper2') return 'A2';
    if (trackId === 'paper3') return 'A3';
  }
  return fallbackCode;
}

function docMatchesRefGroup(doc: ResearchDocument, groupId: string): boolean {
  if (groupId === 'all') return true;
  const groups = doc.refTrackIds && doc.refTrackIds.length > 0 ? doc.refTrackIds : [doc.trackId];
  return groups.includes(groupId);
}

export function OverviewLedger({
  domain,
  userState,
  onOpenDoc,
  onOpenDocNewTab,
  onJumpFramework,
  onJumpArtifacts,
  onToggleMilestone,
  onUpdateTrackMemo,
  onExportBackup,
}: OverviewLedgerProps) {
  const [milestoneFilter, setMilestoneFilter] = useState<string>('all');
  const [editingMemoTrackId, setEditingMemoTrackId] = useState<string | null>(null);
  const [refGroupFilter, setRefGroupFilter] = useState<string>(
    () => domain.tracks[0]?.id ?? 'all',
  );
  const [refSearchQuery, setRefSearchQuery] = useState<string>('');

  const primaryDocs = useMemo(
    () => domain.documents.filter((d) => d.category !== 'reference'),
    [domain.documents],
  );

  const referenceDocs = useMemo(
    () => domain.documents.filter((d) => d.category === 'reference'),
    [domain.documents],
  );

  const totalPages = useMemo(
    () => primaryDocs.reduce((acc, doc) => acc + doc.pages, 0),
    [primaryDocs],
  );

  const refGroupTabs = useMemo(() => {
    if (referenceDocs.length === 0) return [];
    const trackTabs = domain.tracks
      .map((t) => {
        const code = getRefGroupCode(domain.id, t.id, t.code);
        const count = referenceDocs.filter((d) => docMatchesRefGroup(d, t.id)).length;
        const shortJournal = t.targetJournal.split('(')[0].trim();
        return {
          id: t.id,
          code,
          label: `${code} · ${shortJournal} (${count})`,
          count,
        };
      })
      .filter((t) => t.count > 0);
    const synthesisOnlyCount = referenceDocs.filter((d) =>
      docMatchesRefGroup(d, 'synthesis'),
    ).length;
    const tabs = [...trackTabs];
    if (synthesisOnlyCount > 0) {
      tabs.push({
        id: 'synthesis',
        code: '补充',
        label: `总括补充文献 (${synthesisOnlyCount})`,
        count: synthesisOnlyCount,
      });
    }
    tabs.push({
      id: 'all',
      code: '全部',
      label: `全部文献 (${referenceDocs.length})`,
      count: referenceDocs.length,
    });
    return tabs;
  }, [domain.id, domain.tracks, referenceDocs]);

  const filteredRefDocs = useMemo(() => {
    const q = refSearchQuery.trim().toLowerCase();
    return referenceDocs.filter((doc) => {
      if (!docMatchesRefGroup(doc, refGroupFilter)) return false;
      if (!q) return true;
      const hay = `${doc.refCode ?? ''} ${doc.title} ${doc.subtitle} ${doc.shortLabel} ${doc.updatedLabel}`.toLowerCase();
      return hay.includes(q);
    });
  }, [referenceDocs, refGroupFilter, refSearchQuery]);

  const handleJumpTrackRefs = (trackId: string) => {
    setRefGroupFilter(trackId);
    setRefSearchQuery('');
    document.getElementById('reference-library')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const primarySynthesisId = domain.synthesisDocIds[0] ?? domain.documents[0]?.id ?? '';
  const primaryWorkshopDoc = useMemo(
    () => domain.documents.find((d) => Boolean(d.workshopGuide)),
    [domain.documents],
  );

  const synthesisDocs = useMemo(
    () =>
      domain.synthesisDocIds
        .map((id) => domain.documents.find((d) => d.id === id))
        .filter((d): d is ResearchDocument => Boolean(d)),
    [domain.documents, domain.synthesisDocIds],
  );

  const milestoneStates = useMemo(() => {
    return domain.milestones.map((m) => ({
      ...m,
      done:
        m.id in userState.milestoneOverrides ? userState.milestoneOverrides[m.id] : m.defaultDone,
    }));
  }, [domain.milestones, userState.milestoneOverrides]);

  const filterByCategory = domain.tracks.length <= 1;

  const filteredMilestones = useMemo(() => {
    if (milestoneFilter === 'all') return milestoneStates;
    if (filterByCategory) {
      return milestoneStates.filter((m) => m.category === milestoneFilter);
    }
    return milestoneStates.filter((m) => m.trackId === milestoneFilter);
  }, [milestoneStates, milestoneFilter, filterByCategory]);

  const domainRecentDocs = useMemo(
    () =>
      userState.recentDocs
        .map((rec) => {
          const doc = domain.documents.find((d) => d.id === rec.docId);
          return doc ? { rec, doc } : null;
        })
        .filter((item): item is { rec: WorkbenchUserState['recentDocs'][number]; doc: ResearchDocument } =>
          Boolean(item),
        )
        .slice(0, 4),
    [userState.recentDocs, domain.documents],
  );

  const completedCount = milestoneStates.filter((m) => m.done).length;

  return (
    <div className="workbench-stack">
      {/* Domain Header Ledger Strip */}
      <section className="panel panel--framed" aria-labelledby="domain-heading">
        <div className="domain-head">
          <div className="domain-head__main">
            <h1 id="domain-heading" className="domain-head__title">
              {domain.name}
            </h1>
            <div className="tag-row">
              <span className="code-stamp">{domain.code}</span>
              <span className="status-tag status-tag--neutral">{domain.activePeriod}</span>
              <span className="status-tag status-tag--ok">
                {domain.archiveVisibility} 归档已关联
              </span>
            </div>
            <p className="domain-head__lead">{domain.overviewLead}</p>
          </div>
          <div className="domain-head__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onOpenDoc(primarySynthesisId, 1)}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>打开主研究报告</span>
            </button>
            {primaryWorkshopDoc && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() =>
                  onOpenDoc(primaryWorkshopDoc.id, userState.lastPageByDoc[primaryWorkshopDoc.id] || 1)
                }
              >
                <BookMarked size={15} aria-hidden="true" />
                <span>5h Workshop 带读批注</span>
              </button>
            )}
            <button type="button" className="btn btn--secondary" onClick={onJumpFramework}>
              <GitBranch size={15} aria-hidden="true" />
              <span>查看研究脉络</span>
            </button>
            <a
              className="btn btn--secondary"
              href={domain.archiveRepoUrl}
              target="_blank"
              rel="noreferrer"
            >
              <FolderGit2 size={15} aria-hidden="true" />
              <span>GitHub 私有归档</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Verified Tabular KPI Row */}
        <dl className="stat-strip" aria-label="项目关键数据指标">
          <div className="stat-cell">
            <dt>论文与课题</dt>
            <dd className="num">{domain.tracks.length} 篇独立投稿</dd>
          </div>
          <div className="stat-cell">
            <dt>可在线阅读文档</dt>
            <dd className="num">
              {referenceDocs.length > 0
                ? `${primaryDocs.length} 份主文档 + ${referenceDocs.length} 篇文献`
                : `${primaryDocs.length} 份 PDF`}
            </dd>
          </div>
          <div className="stat-cell">
            <dt>报告与稿件总页数</dt>
            <dd className="num">{totalPages} 页</dd>
          </div>
          <div className="stat-cell">
            <dt>GitHub 归档资产</dt>
            <dd className="num">
              {domain.archiveStats.fileCount.toLocaleString('zh-CN')} 文件 / {domain.archiveStats.sizeLabel}
            </dd>
          </div>
          <div className="stat-cell">
            <dt>当前推进项</dt>
            <dd className="num">
              {completedCount} / {milestoneStates.length} 已完成
            </dd>
          </div>
        </dl>
      </section>

      {/* Overarching Synthesis Reading Shelf */}
      <section className="panel" aria-labelledby="synthesis-heading">
        <div className="section-bar">
          <div>
            <h2 id="synthesis-heading">核心总括报告入口（{domain.shortName}）</h2>
            <p className="section-bar__sub">
              直接在线翻阅当前方向完整研究报告，亦支持一键跳转至各核心章节或子方向对应起始页。
            </p>
          </div>
          <div className="quick-jumps" aria-label="核心报告章节直达">
            {domain.tracks.length > 1
              ? domain.tracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    className="btn btn--quiet btn--sm"
                    onClick={() => onOpenDoc(primarySynthesisId, track.synthesisJumpPage)}
                  >
                    {track.code} {track.regimeTag} (p.{track.synthesisJumpPage})
                  </button>
                ))
              : domain.frameworkNodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    className="btn btn--quiet btn--sm"
                    onClick={() => onOpenDoc(node.jumpDocId, node.jumpPage)}
                  >
                    {node.step} (p.{node.jumpPage})
                  </button>
                ))}
          </div>
        </div>

        <div className="doc-shelf-table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th scope="col">文档名称与覆盖范围</th>
                <th scope="col">类型</th>
                <th scope="col" className="num">页数</th>
                <th scope="col" className="num">体积</th>
                <th scope="col">阅读入口</th>
              </tr>
            </thead>
            <tbody>
              {synthesisDocs.map((doc) => {
                const resumePage = userState.lastPageByDoc[doc.id];
                return (
                  <tr key={doc.id}>
                    <td>
                      <div className="doc-cell-title">
                        <span>{doc.title}</span>
                        {doc.workshopGuide && (
                          <span className="status-tag status-tag--ok ws-inline-badge">
                            含 5h 逐页带读 ({doc.workshopGuide.pageGuides.length} 节)
                          </span>
                        )}
                      </div>
                      <div className="doc-cell-sub">{doc.subtitle}</div>
                    </td>
                    <td>
                      <span className="status-tag status-tag--gold">
                        {docCategoryLabel(doc.category)}
                      </span>
                    </td>
                    <td className="num">{doc.pages} 页</td>
                    <td className="num">{doc.sizeMb.toFixed(2)} MB</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onOpenDoc(doc.id, resumePage || 1)}
                        >
                          <BookOpen size={14} aria-hidden="true" />
                          <span>{resumePage && resumePage > 1 ? `续读 p.${resumePage}` : '在线阅读'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--quiet btn--sm"
                          onClick={() => onOpenDocNewTab(doc)}
                          title="本地解密并在新标签页打开 PDF 原件"
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                          <span>新标签</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Three Paper Tracks Ledger */}
      <section className="panel" aria-labelledby="tracks-heading">
        <div className="section-bar">
          <div>
            <h2 id="tracks-heading">{domain.shortName}论文进度与阅读台账</h2>
            <p className="section-bar__sub">
              每篇论文均配备中英文原件直达入口、控制方程、实测/仿真指标与本地个人科研备忘。
            </p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onJumpArtifacts}>
            <Layers size={14} aria-hidden="true" />
            <span>全部归档脚本与数据</span>
          </button>
        </div>

        <div className="track-ledger">
          {domain.tracks.map((track) => {
            const trackDocs = track.primaryDocIds
              .map((id) => domain.documents.find((d) => d.id === id))
              .filter((d): d is ResearchDocument => Boolean(d));
            const trackRefCount = referenceDocs.filter((d) =>
              docMatchesRefGroup(d, track.id),
            ).length;
            const trackRefCode = getRefGroupCode(domain.id, track.id, track.code);
            const memo = userState.trackMemos[track.id] ?? '';
            const isEditingMemo = editingMemoTrackId === track.id;

            return (
              <article key={track.id} className="track-row" aria-label={track.titleCn}>
                <div className="track-row__top">
                  <div className="track-row__title-group">
                    <div className="tag-row">
                      <span className="code-stamp">{track.code}</span>
                      <span
                        className={
                          track.stage === 'ready_to_submit'
                            ? 'status-tag status-tag--ok'
                            : 'status-tag status-tag--warn'
                        }
                      >
                        {track.stageLabel}
                      </span>
                      <span className="status-tag status-tag--neutral">{track.targetJournal}</span>
                      <span className="status-tag status-tag--neutral">{track.regimeTag}</span>
                    </div>
                    <h3 className="track-row__title">{track.titleCn}</h3>
                    <p className="track-row__en">{track.titleEn}</p>
                  </div>

                  <div className="track-row__read-rail">
                    {trackDocs.map((doc, idx) => (
                      <button
                        key={doc.id}
                        type="button"
                        className={idx === 0 ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                        onClick={() => onOpenDoc(doc.id, userState.lastPageByDoc[doc.id] || 1)}
                      >
                        <FileText size={14} aria-hidden="true" />
                        <span>
                          {doc.category === 'manuscript-en'
                            ? `英文稿 (${doc.pages}p)`
                            : doc.category === 'supplement-en'
                              ? `补充材料 (${doc.pages}p)`
                              : doc.category === 'synthesis'
                                ? `${doc.language === 'EN' ? '英文报告' : '总括报告'} (${doc.pages}p)`
                                : `中文报告 (${doc.pages}p)`}
                        </span>
                      </button>
                    ))}
                    <a
                      className="btn btn--quiet btn--sm"
                      href={buildArchiveTreeUrl(domain.archiveRepoUrl, track.submissionDirPath)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FolderGit2 size={14} aria-hidden="true" />
                      <span>投稿目录</span>
                    </a>
                    {trackRefCount > 0 && (
                      <button
                        type="button"
                        className="btn btn--quiet btn--sm"
                        onClick={() => handleJumpTrackRefs(track.id)}
                      >
                        <Library size={14} aria-hidden="true" />
                        <span>
                          {trackRefCode} 参考文献 ({trackRefCount})
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <p className="track-row__summary">{track.summary}</p>

                <div className="track-row__formula-bar">
                  <div className="track-row__formula-math">
                    <MathFormula latex={track.coreFormulaLatex} />
                  </div>
                  <span className="track-row__formula-caption">{track.coreFormulaCaption}</span>
                </div>

                <dl className="metric-grid">
                  {track.metrics.map((m) => (
                    <div key={m.label} className="metric-item">
                      <dt>{m.label}</dt>
                      <dd className="num">{m.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="track-row__footer">
                  <div className="track-row__status-note">
                    <strong>最新进展：</strong>
                    <span>{track.recentUpdate}</span>
                  </div>
                  <div className="track-row__memo-actions">
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm"
                      onClick={() => onOpenDoc(primarySynthesisId, track.synthesisJumpPage)}
                    >
                      <span>报告对应页 (p.{track.synthesisJumpPage})</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm"
                      onClick={() => setEditingMemoTrackId(isEditingMemo ? null : track.id)}
                    >
                      <StickyNote size={14} aria-hidden="true" />
                      <span>{memo ? '编辑个人备忘' : '记一条备忘'}</span>
                    </button>
                  </div>
                </div>

                {(isEditingMemo || memo) && (
                  <div className="memo-box">
                    {isEditingMemo ? (
                      <div className="memo-editor">
                        <label className="visually-hidden" htmlFor={`memo-${track.id}`}>
                          {track.code} 科研备忘
                        </label>
                        <textarea
                          id={`memo-${track.id}`}
                          className="memo-textarea"
                          rows={3}
                          value={memo}
                          placeholder="记录投稿前待核对项、审稿人回应要点或下次实验注意事项（自动保存至本机浏览器）…"
                          onChange={(e) => onUpdateTrackMemo(track.id, e.target.value)}
                        />
                        <div className="memo-editor__bar">
                          <span className="memo-hint">已自动保存至本机 localStorage</span>
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() => setEditingMemoTrackId(null)}
                          >
                            <Check size={14} aria-hidden="true" />
                            <span>收起</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="memo-display">
                        <span className="memo-display__label">个人备忘</span>
                        <p className="memo-display__text">{memo}</p>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Inline Encrypted Reference Library (Grouped by A1 / A2 / A3 / Synthesis) */}
      {referenceDocs.length > 0 && (
        <section
          id="reference-library"
          className="panel"
          aria-labelledby="reference-library-heading"
        >
          <div className="section-bar section-bar--compact">
            <div>
              <h2 id="reference-library-heading">
                参考文献在线直读库（按 A1 / A2 / A3 分组，共 {referenceDocs.length} 篇）
              </h2>
              <p className="section-bar__sub">
                全部本地文献 PDF 已通过 AES-256-GCM 加密托管；点击任意文献标题或“在线阅读”直接进入内置高清画布阅读器渲染、翻页、放大缩小与页码批注。
              </p>
            </div>
            <div className="ref-search-box">
              <Search size={14} aria-hidden="true" />
              <label className="visually-hidden" htmlFor="overview-ref-search">
                筛选当前分组参考文献
              </label>
              <input
                id="overview-ref-search"
                type="search"
                className="ref-search-input"
                placeholder="按编号 [01]、作者、年份或关键词筛选…"
                value={refSearchQuery}
                onChange={(e) => setRefSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-strip" role="tablist" aria-label="按论文方向分组查看参考文献">
            {refGroupTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={refGroupFilter === tab.id}
                className={refGroupFilter === tab.id ? 'filter-tab is-active' : 'filter-tab'}
                onClick={() => setRefGroupFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="doc-shelf-table-wrap ref-table-scroll">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th scope="col">文献编号、题名与完整著录</th>
                  <th scope="col">所属分组</th>
                  <th scope="col" className="num">
                    页数
                  </th>
                  <th scope="col" className="num">
                    体积
                  </th>
                  <th scope="col">在线直读</th>
                </tr>
              </thead>
              <tbody>
                {filteredRefDocs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="ref-empty-cell">
                      <div className="ref-empty-inner">
                        <span>当前分组下未匹配到相关文献。</span>
                        {refGroupFilter !== 'all' && (
                          <button
                            type="button"
                            className="btn btn--quiet btn--sm"
                            onClick={() => setRefGroupFilter('all')}
                          >
                            在全部 {referenceDocs.length} 篇中搜索
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRefDocs.map((doc) => {
                    const resumePage = userState.lastPageByDoc[doc.id];
                    const docGroups =
                      doc.refTrackIds && doc.refTrackIds.length > 0
                        ? doc.refTrackIds
                        : [doc.trackId];
                    return (
                      <tr key={doc.id}>
                        <td>
                          <button
                            type="button"
                            className="ref-title-btn"
                            onClick={() => onOpenDoc(doc.id, resumePage || 1)}
                          >
                            {doc.title}
                          </button>
                          <div className="doc-cell-sub">{doc.subtitle}</div>
                        </td>
                        <td>
                          <div className="ref-track-badges">
                            {docGroups.map((gid) => {
                              const matchedTrack = domain.tracks.find((t) => t.id === gid);
                              const badgeText =
                                gid === 'synthesis'
                                  ? '总括补充'
                                  : matchedTrack
                                    ? getRefGroupCode(domain.id, matchedTrack.id, matchedTrack.code)
                                    : gid.toUpperCase();
                              return (
                                <span
                                  key={gid}
                                  className={
                                    gid === 'synthesis'
                                      ? 'status-tag status-tag--neutral'
                                      : 'code-stamp code-stamp--sm'
                                  }
                                >
                                  {badgeText}
                                </span>
                              );
                            })}
                            <span className="lang-pill">{doc.language}</span>
                          </div>
                        </td>
                        <td className="num">{doc.pages} 页</td>
                        <td className="num">{doc.sizeMb.toFixed(2)} MB</td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn btn--primary btn--sm"
                              onClick={() => onOpenDoc(doc.id, resumePage || 1)}
                            >
                              <BookOpen size={14} aria-hidden="true" />
                              <span>
                                {resumePage && resumePage > 1 ? `续读 p.${resumePage}` : '在线阅读'}
                              </span>
                            </button>
                            <button
                              type="button"
                              className="btn btn--quiet btn--sm"
                              onClick={() => onOpenDocNewTab(doc)}
                              title="本地解密并在新标签页打开 PDF 原件"
                            >
                              <ExternalLink size={14} aria-hidden="true" />
                              <span>新标签</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Bottom Split: Shared Apparatus + Interactive Milestones */}
      <div className="two-col-grid">
        <section className="panel" aria-labelledby="milestones-heading">
          <div className="section-bar section-bar--compact">
            <div>
              <h2 id="milestones-heading">投稿与核验推进清单</h2>
              <p className="section-bar__sub">
                汇总自各稿件审稿局限、补测规程与投稿自检项，支持本机勾选追踪与导出备份。
              </p>
            </div>
            <button type="button" className="btn btn--quiet btn--sm" onClick={onExportBackup}>
              <Download size={14} aria-hidden="true" />
              <span>导出状态 JSON</span>
            </button>
          </div>

          <div className="filter-strip" role="tablist" aria-label="筛选推进任务">
            {(filterByCategory
              ? [
                  { id: 'all', label: `全部 (${milestoneStates.length})` },
                  { id: 'submission', label: '投稿准备' },
                  { id: 'experiment', label: '仿真与补测' },
                  { id: 'verification', label: '理论与核验' },
                ]
              : [
                  { id: 'all', label: `全部 (${milestoneStates.length})` },
                  ...domain.tracks.map((t) => ({
                    id: t.id,
                    label: `${t.code} ${t.targetJournal.split(' ')[0]}`,
                  })),
                ]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={milestoneFilter === tab.id}
                className={milestoneFilter === tab.id ? 'filter-tab is-active' : 'filter-tab'}
                onClick={() => setMilestoneFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <ul className="milestone-list">
            {filteredMilestones.map((item) => (
              <li
                key={item.id}
                className={item.done ? 'milestone-item is-done' : 'milestone-item'}
              >
                <button
                  type="button"
                  className="milestone-check"
                  aria-pressed={item.done}
                  aria-label={`${item.done ? '取消完成' : '标记完成'}：${item.title}`}
                  onClick={() => onToggleMilestone(item.id, !item.done)}
                >
                  {item.done ? (
                    <CheckSquare size={17} aria-hidden="true" />
                  ) : (
                    <Square size={17} aria-hidden="true" />
                  )}
                </button>
                <div className="milestone-body">
                  <div className="milestone-head">
                    <span className="code-stamp code-stamp--sm">{item.trackId.toUpperCase()}</span>
                    {item.priority === 'high' && (
                      <span className="status-tag status-tag--warn">优先</span>
                    )}
                    <span className="milestone-title">{item.title}</span>
                  </div>
                  <p className="milestone-detail">{item.detail}</p>
                  {item.sourceRef && <span className="milestone-src mono">{item.sourceRef}</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="apparatus-heading">
          <div className="section-bar section-bar--compact">
            <div>
              <h2 id="apparatus-heading">共享基准系统与参数配置</h2>
              <p className="section-bar__sub">
                当前方向全部报告、投稿稿件及实验/仿真数据共享的基准物理参数与约束基线。
              </p>
            </div>
          </div>

          <dl className="spec-list">
            {domain.apparatus.map((spec) => (
              <div key={spec.label} className="spec-row">
                <dt>{spec.label}</dt>
                <dd>
                  <div className="spec-row__val num">{spec.value}</div>
                  {spec.note && <div className="spec-row__note">{spec.note}</div>}
                </dd>
              </div>
            ))}
          </dl>

          {domainRecentDocs.length > 0 && (
            <div className="recent-strip">
              <h3 className="recent-strip__title">最近阅读位置</h3>
              <div className="recent-list">
                {domainRecentDocs.map(({ rec, doc }) => (
                  <button
                    key={rec.docId}
                    type="button"
                    className="recent-item"
                    onClick={() => onOpenDoc(doc.id, rec.page)}
                  >
                    <span className="recent-item__name">{doc.shortLabel}</span>
                    <span className="num recent-item__page">第 {rec.page} 页</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
