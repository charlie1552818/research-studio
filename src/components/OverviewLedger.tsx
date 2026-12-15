import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckSquare,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  Layers,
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
    case 'manuscript-en':
      return '英文投稿稿';
    case 'supplement-en':
      return '英文补充材料';
    case 'report-cn':
      return '中文专题报告';
  }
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

  const totalPages = useMemo(
    () => domain.documents.reduce((acc, doc) => acc + doc.pages, 0),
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

  const filteredMilestones = useMemo(() => {
    if (milestoneFilter === 'all') return milestoneStates;
    return milestoneStates.filter((m) => m.trackId === milestoneFilter);
  }, [milestoneStates, milestoneFilter]);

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
              onClick={() => onOpenDoc(domain.synthesisDocIds[0], 1)}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>打开总括报告</span>
            </button>
            <button type="button" className="btn btn--secondary" onClick={onJumpFramework}>
              <GitBranch size={15} aria-hidden="true" />
              <span>查看三方向脉络</span>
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
            <dt>论文方向</dt>
            <dd className="num">{domain.tracks.length} 篇独立投稿</dd>
          </div>
          <div className="stat-cell">
            <dt>可在线阅读文档</dt>
            <dd className="num">{domain.documents.length} 份 PDF</dd>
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
            <h2 id="synthesis-heading">总括文档入口（统筹光学三个研究方向）</h2>
            <p className="section-bar__sub">
              直接在线翻阅 78 页完整合册或 26 页精简预览，亦支持一键跳转至三大方向的对应起始页。
            </p>
          </div>
          <div className="quick-jumps" aria-label="总括报告章节直达">
            <button
              type="button"
              className="btn btn--quiet btn--sm"
              onClick={() => onOpenDoc('optics-synthesis-full', 4)}
            >
              A1 远场主极大 (p.4)
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--sm"
              onClick={() => onOpenDoc('optics-synthesis-full', 15)}
            >
              A2 菲涅尔缺级劈裂 (p.15)
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--sm"
              onClick={() => onOpenDoc('optics-synthesis-full', 32)}
            >
              A3 反相区偏移 (p.32)
            </button>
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
                      <div className="doc-cell-title">{doc.title}</div>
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
            <h2 id="tracks-heading">三篇光学论文进度与阅读台账</h2>
            <p className="section-bar__sub">
              每篇论文均配备中英文原件直达入口、控制方程、实测指标与本地个人科研备忘。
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
                      onClick={() => onOpenDoc('optics-synthesis-full', track.synthesisJumpPage)}
                    >
                      <span>总括对应页 (p.{track.synthesisJumpPage})</span>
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

      {/* Bottom Split: Shared Apparatus + Interactive Milestones */}
      <div className="two-col-grid">
        <section className="panel" aria-labelledby="milestones-heading">
          <div className="section-bar section-bar--compact">
            <div>
              <h2 id="milestones-heading">投稿与补测推进清单</h2>
              <p className="section-bar__sub">
                汇总自各稿件 Limitations 与 Retest_Checklist_20261115.md，可勾选追踪。
              </p>
            </div>
            <button type="button" className="btn btn--quiet btn--sm" onClick={onExportBackup}>
              <Download size={14} aria-hidden="true" />
              <span>导出状态 JSON</span>
            </button>
          </div>

          <div className="filter-strip" role="tablist" aria-label="按论文方向筛选任务">
            {[
              { id: 'all', label: `全部 (${milestoneStates.length})` },
              ...domain.tracks.map((t) => ({
                id: t.id,
                label: `${t.code} ${t.targetJournal.split(' ')[0]}`,
              })),
            ].map((tab) => (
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
              <h2 id="apparatus-heading">共享实验装置参数基线</h2>
              <p className="section-bar__sub">
                三篇论文共用同一套 650 nm 扫描双缝/多缝实验装置与原始扫描数据。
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

          {userState.recentDocs.length > 0 && (
            <div className="recent-strip">
              <h3 className="recent-strip__title">最近阅读位置</h3>
              <div className="recent-list">
                {userState.recentDocs.slice(0, 4).map((rec) => {
                  const doc = domain.documents.find((d) => d.id === rec.docId);
                  if (!doc) return null;
                  return (
                    <button
                      key={rec.docId}
                      type="button"
                      className="recent-item"
                      onClick={() => onOpenDoc(doc.id, rec.page)}
                    >
                      <span className="recent-item__name">{doc.shortLabel}</span>
                      <span className="num recent-item__page">第 {rec.page} 页</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
