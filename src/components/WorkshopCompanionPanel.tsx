import { useMemo, useState } from 'react';
import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import type {
  DocumentWorkshopGuide,
  WorkshopNoteTag,
  WorkshopPageGuide,
} from '../types/research';
import { buildArchiveBlobUrl } from '../utils/storage';

type WorkshopTab = 'page' | 'timeline' | 'code' | 'qa';
type CodeSubSection = 'cleaning' | 'scripts' | 'pitfalls';

interface WorkshopCompanionPanelProps {
  guide: DocumentWorkshopGuide;
  archiveRepoUrl: string;
  currentPage: number;
  onJumpPage: (page: number) => void;
  onSaveToPersonalNote: (page: number, text: string) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

const TAG_META: Record<WorkshopNoteTag, { label: string; className: string }> = {
  'must-explain': { label: '必讲透', className: 'ws-tag--explain' },
  highlight: { label: '竞争亮点', className: 'ws-tag--highlight' },
  defense: { label: '质疑拆弹', className: 'ws-tag--defense' },
  code: { label: '数据与代码', className: 'ws-tag--code' },
};

const TAG_ORDER: WorkshopNoteTag[] = ['must-explain', 'highlight', 'defense', 'code'];

export function WorkshopCompanionPanel({
  guide,
  archiveRepoUrl,
  currentPage,
  onJumpPage,
  onSaveToPersonalNote,
  onNotify,
  onClose,
}: WorkshopCompanionPanelProps) {
  const [tab, setTab] = useState<WorkshopTab>('page');
  const [codeSub, setCodeSub] = useState<CodeSubSection>('cleaning');
  const [tagFilter, setTagFilter] = useState<'all' | WorkshopNoteTag>('all');
  const [qaQuery, setQaQuery] = useState<string>('');

  const activeGuideIndex = useMemo(() => {
    const exact = guide.pageGuides.findIndex((g) => g.pages.includes(currentPage));
    if (exact >= 0) return exact;
    // Fallback to nearest preceding guide
    let nearest = 0;
    for (let i = 0; i < guide.pageGuides.length; i++) {
      if ((guide.pageGuides[i].pages[0] ?? 1) <= currentPage) {
        nearest = i;
      }
    }
    return nearest;
  }, [guide.pageGuides, currentPage]);

  const activeGuide: WorkshopPageGuide | undefined = guide.pageGuides[activeGuideIndex];
  const prevGuide = activeGuideIndex > 0 ? guide.pageGuides[activeGuideIndex - 1] : null;
  const nextGuide =
    activeGuideIndex < guide.pageGuides.length - 1 ? guide.pageGuides[activeGuideIndex + 1] : null;

  const activeZone = useMemo(
    () => guide.zones.find((z) => z.id === activeGuide?.zoneId) ?? guide.zones[0],
    [guide.zones, activeGuide?.zoneId],
  );

  const tagCounts = useMemo(() => {
    const counts: Record<WorkshopNoteTag, number> = {
      'must-explain': 0,
      highlight: 0,
      defense: 0,
      code: 0,
    };
    if (!activeGuide) return counts;
    for (const ann of activeGuide.annotations) {
      for (const blk of ann.blocks) {
        counts[blk.tag] += 1;
      }
    }
    return counts;
  }, [activeGuide]);

  const filteredAnnotations = useMemo(() => {
    if (!activeGuide) return [];
    if (tagFilter === 'all') return activeGuide.annotations;
    return activeGuide.annotations
      .map((ann) => ({
        ...ann,
        blocks: ann.blocks.filter((b) => b.tag === tagFilter),
      }))
      .filter((ann) => ann.blocks.length > 0);
  }, [activeGuide, tagFilter]);

  const filteredQas = useMemo(() => {
    const q = qaQuery.trim().toLowerCase();
    if (!q) return guide.defenseQas;
    return guide.defenseQas.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.pageHint.toLowerCase().includes(q),
    );
  }, [guide.defenseQas, qaQuery]);

  const handleCopyAnchor = async (anchor: string) => {
    try {
      await navigator.clipboard.writeText(anchor);
      onNotify(`已复制锚定词：「${anchor.slice(0, 22)}${anchor.length > 22 ? '…' : ''}」`);
    } catch {
      onNotify('当前浏览器未授权剪贴板复制，可直接划词复制');
    }
  };

  return (
    <aside className="workshop-panel" aria-label="5 小时 Workshop 逐页带读批注栏">
      {/* Panel Top Header */}
      <div className="ws-head">
        <div className="ws-head__main">
          <div className="ws-head__eyebrow">
            <span className="code-stamp code-stamp--sm">5H WORKSHOP</span>
            {activeZone && (
              <span className="status-tag status-tag--gold">
                {activeZone.code} · {activeZone.pageRange}
              </span>
            )}
            <span className="ws-head__page num">当前 p.{currentPage}</span>
          </div>
          <h2 className="ws-head__title">{guide.title}</h2>
        </div>
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={onClose}
          aria-label="收起 Workshop 带读批注栏"
          title="收起带读批注栏 (W)"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      {/* 4 Mode Tabs */}
      <div className="ws-tabs" role="tablist" aria-label="带读模式切换">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'page'}
          className={tab === 'page' ? 'ws-tab is-active' : 'ws-tab'}
          onClick={() => setTab('page')}
        >
          <BookMarked size={13} aria-hidden="true" />
          <span>当页批注</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'timeline'}
          className={tab === 'timeline' ? 'ws-tab is-active' : 'ws-tab'}
          onClick={() => setTab('timeline')}
        >
          <Clock size={13} aria-hidden="true" />
          <span>5h 节奏</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'code'}
          className={tab === 'code' ? 'ws-tab is-active' : 'ws-tab'}
          onClick={() => setTab('code')}
        >
          <Code2 size={13} aria-hidden="true" />
          <span>代码数据</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'qa'}
          className={tab === 'qa' ? 'ws-tab is-active' : 'ws-tab'}
          onClick={() => setTab('qa')}
        >
          <ShieldAlert size={13} aria-hidden="true" />
          <span>高压拆弹</span>
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="ws-scroll">
        {tab === 'page' && activeGuide && (
          <div className="ws-stack">
            {/* Current Page Summary Banner */}
            <div className="ws-page-banner">
              <div className="ws-page-banner__top">
                <span className="ws-page-banner__num num">{activeGuide.pageLabel}</span>
                <span className="status-tag status-tag--neutral num">
                  <Clock size={12} aria-hidden="true" />
                  建议 {activeGuide.minutes} 分钟
                </span>
              </div>
              <div className="ws-page-banner__title">{activeGuide.title}</div>
              {activeGuide.strategy && (
                <div className="ws-strategy">
                  <Sparkles size={13} aria-hidden="true" className="ws-strategy__icon" />
                  <span>{activeGuide.strategy}</span>
                </div>
              )}
            </div>

            {/* Four-Color Tag Filter Strip */}
            <div className="ws-filter-bar" role="group" aria-label="按批注类型筛选">
              <button
                type="button"
                className={tagFilter === 'all' ? 'ws-filter-chip is-active' : 'ws-filter-chip'}
                onClick={() => setTagFilter('all')}
              >
                全部 ({activeGuide.annotations.reduce((s, a) => s + a.blocks.length, 0)})
              </button>
              {TAG_ORDER.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={
                    tagFilter === t
                      ? `ws-filter-chip ${TAG_META[t].className} is-active`
                      : `ws-filter-chip ${TAG_META[t].className}`
                  }
                  disabled={tagCounts[t] === 0}
                  onClick={() => setTagFilter((prev) => (prev === t ? 'all' : t))}
                >
                  {TAG_META[t].label} ({tagCounts[t]})
                </button>
              ))}
            </div>

            {/* Structured Page Annotation Cards */}
            {filteredAnnotations.length === 0 ? (
              <p className="ws-empty">当前筛选条件下本页无对应标签，点击「全部」查看本页完整批注。</p>
            ) : (
              filteredAnnotations.map((ann) => (
                <article key={ann.id} className="ws-card">
                  <div className="ws-card__head">
                    <span className="ws-card__loc">
                      <MapPin size={13} aria-hidden="true" />
                      <span>{ann.location}</span>
                    </span>
                    <button
                      type="button"
                      className="ws-mini-btn"
                      title="把该锚定词存入本机个人页码批注"
                      onClick={() =>
                        onSaveToPersonalNote(
                          currentPage,
                          `[${ann.location}] 锚定词：${ann.anchors[0] ?? ''} — ${ann.blocks[0]?.body.slice(0, 72) ?? ''}`,
                        )
                      }
                    >
                      <Plus size={12} aria-hidden="true" />
                      <span>存批注</span>
                    </button>
                  </div>

                  {/* Anchor Word Highlight Chips */}
                  <div className="ws-anchors" aria-label="原文锚定词">
                    {ann.anchors.map((anc, idx) => (
                      <button
                        key={`${ann.id}-anc-${idx}`}
                        type="button"
                        className="ws-anchor-chip"
                        title="点击复制该原文锚定词"
                        onClick={() => handleCopyAnchor(anc)}
                      >
                        <span className="ws-anchor-chip__text">「{anc}」</span>
                        <Copy size={11} aria-hidden="true" className="ws-anchor-chip__copy" />
                      </button>
                    ))}
                  </div>

                  {/* Semantic Four-Color Note Blocks */}
                  <div className="ws-blocks">
                    {ann.blocks.map((blk, idx) => (
                      <div key={`${ann.id}-blk-${idx}`} className={`ws-block ${TAG_META[blk.tag].className}`}>
                        <span className={`ws-block__badge ${TAG_META[blk.tag].className}`}>
                          {TAG_META[blk.tag].label}
                        </span>
                        <p className="ws-block__body">{blk.body}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {tab === 'timeline' && (
          <div className="ws-stack">
            <div className="ws-intro-box">
              <div className="ws-intro-box__title">{guide.totalDurationLabel}</div>
              <p className="ws-intro-box__sub">{guide.subtitle}</p>
            </div>

            <div className="ws-section-label">六大战区作战节奏（点击直达起始页）</div>
            {guide.zones.map((z) => {
              const isCurrent = activeZone?.id === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  className={isCurrent ? 'ws-zone-card is-active' : 'ws-zone-card'}
                  onClick={() => {
                    onJumpPage(z.startPage);
                    setTab('page');
                  }}
                >
                  <div className="ws-zone-card__top">
                    <span className="code-stamp code-stamp--sm">{z.code}</span>
                    <span className="ws-zone-card__time num">{z.timeRange}</span>
                    <span className="status-tag status-tag--neutral num">{z.pageRange}</span>
                  </div>
                  <div className="ws-zone-card__title">{z.title}</div>
                  <p className="ws-zone-card__focus">{z.focus}</p>
                </button>
              );
            })}

            <div className="ws-section-label">51 页全量逐页批注直达目录</div>
            <div className="ws-page-index">
              {guide.pageGuides.map((g) => {
                const active = g.pages.includes(currentPage);
                return (
                  <button
                    key={g.pageLabel}
                    type="button"
                    className={active ? 'ws-page-row is-active' : 'ws-page-row'}
                    onClick={() => {
                      onJumpPage(g.pages[0] ?? 1);
                      setTab('page');
                    }}
                  >
                    <span className="ws-page-row__pg num">{g.pageLabel}</span>
                    <span className="ws-page-row__title">{g.title}</span>
                    <span className="ws-page-row__meta num">{g.minutes}m</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'code' && (
          <div className="ws-stack">
            <div className="ws-filter-bar" role="tablist" aria-label="代码与数据子视图">
              {guide.cleaningLogic && guide.cleaningLogic.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={codeSub === 'cleaning'}
                  className={
                    codeSub === 'cleaning'
                      ? 'ws-filter-chip ws-tag--code is-active'
                      : 'ws-filter-chip ws-tag--code'
                  }
                  onClick={() => setCodeSub('cleaning')}
                >
                  程序清洗逻辑 ({guide.cleaningLogic.length})
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={codeSub === 'scripts'}
                className={codeSub === 'scripts' ? 'ws-filter-chip is-active' : 'ws-filter-chip'}
                onClick={() => setCodeSub('scripts')}
              >
                复现脚本行号 ({guide.codeScripts.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeSub === 'pitfalls'}
                className={
                  codeSub === 'pitfalls'
                    ? 'ws-filter-chip ws-tag--highlight is-active'
                    : 'ws-filter-chip ws-tag--highlight'
                }
                onClick={() => setCodeSub('pitfalls')}
              >
                工程暗雷 ({guide.hiddenPitfalls.length})
              </button>
            </div>

            {codeSub === 'cleaning' && guide.cleaningLogic && (
              <>
                <div className="ws-intro-box">
                  <div className="ws-intro-box__title">自动化程序清洗总账（零手工挑拣 · 100% 确定性复现）</div>
                  <p className="ws-intro-box__sub">
                    全部 40.8 万参考期刊、37.0 万二级学科与 9.1 万施引清洗均由 3 份 Python 并发脚本 + 1 份 R 计量脚本（共 3,260 行）按确定性规则自动完成；完整 database/（含 12 份原始 API 快照）仅 43.38 MB，4 条命令可在个人电脑全链路重跑。
                  </p>
                </div>
                {guide.cleaningLogic.map((rule, idx) => (
                  <article key={rule.stage} className="ws-clean-card">
                    <div className="ws-clean-card__head">
                      <span className="ws-clean-card__badge num">S{idx + 1}</span>
                      <div className="ws-clean-card__title-group">
                        <h3 className="ws-clean-card__title">{rule.stage}</h3>
                        <span className="ws-clean-card__ref mono">{rule.scriptRef}</span>
                      </div>
                      <a
                        className="ws-mini-btn"
                        href={buildArchiveBlobUrl(archiveRepoUrl, rule.archiveRelPath)}
                        target="_blank"
                        rel="noreferrer"
                        title="在 GitHub 私有归档库查看源码"
                      >
                        <span>源码</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    </div>
                    <div className="ws-clean-card__meta">
                      <div className="ws-clean-meta-row">
                        <span className="ws-clean-meta-k">处理规模</span>
                        <span className="ws-clean-meta-v num">{rule.scale}</span>
                      </div>
                      <div className="ws-clean-meta-row">
                        <span className="ws-clean-meta-k">并发与算力</span>
                        <span className="ws-clean-meta-v">{rule.concurrency}</span>
                      </div>
                    </div>
                    <ul className="ws-code-lines">
                      {rule.rules.map((r, rIdx) => (
                        <li key={rIdx}>{r}</li>
                      ))}
                    </ul>
                    <div className="ws-clean-card__foot">
                      <span className="ws-clean-card__proof">{rule.auditProof}</span>
                      <button
                        type="button"
                        className="ws-mini-btn"
                        onClick={() => {
                          onJumpPage(rule.jumpPage);
                          setTab('page');
                        }}
                      >
                        <span>定位 p.{rule.jumpPage}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}

            {codeSub === 'scripts' && (
              <>
                <div className="ws-section-label">本地 5 步复现流水线与精确行号</div>
                {guide.codeScripts.map((sc) => (
                  <article key={sc.step} className="ws-code-card">
                    <div className="ws-code-card__head">
                      <div className="ws-code-card__title-wrap">
                        <span className="code-stamp code-stamp--sm">{sc.step}</span>
                        <span className="ws-code-card__file mono">
                          <Terminal size={12} aria-hidden="true" />
                          {sc.script}
                        </span>
                      </div>
                      <a
                        className="ws-mini-btn"
                        href={buildArchiveBlobUrl(archiveRepoUrl, sc.archiveRelPath)}
                        target="_blank"
                        rel="noreferrer"
                        title="在 GitHub 私有归档库查看源码"
                      >
                        <span>源码</span>
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    </div>
                    <p className="ws-code-card__io">{sc.ioSummary}</p>
                    <ul className="ws-code-lines">
                      {sc.keyLines.map((ln, idx) => (
                        <li key={idx}>{ln}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </>
            )}

            {codeSub === 'pitfalls' && (
              <>
                <div className="ws-section-label">深度审计 8 个隐藏工程暗雷（防技术流拷问）</div>
                {guide.hiddenPitfalls.map((pit, idx) => (
                  <article key={pit.id} className="ws-pitfall-card">
                    <div className="ws-pitfall-card__head">
                      <span className="ws-pitfall-card__num num">#{idx + 1}</span>
                      <h3 className="ws-pitfall-card__title">{pit.title}</h3>
                    </div>
                    <p className="ws-pitfall-card__ans">{pit.answer}</p>
                    {pit.jumpPage && (
                      <button
                        type="button"
                        className="ws-mini-btn"
                        onClick={() => {
                          onJumpPage(pit.jumpPage!);
                          setTab('page');
                        }}
                      >
                        <span>定位对应页 p.{pit.jumpPage}</span>
                      </button>
                    )}
                  </article>
                ))}
              </>
            )}
          </div>
        )}

        {tab === 'qa' && (
          <div className="ws-stack">
            <div className="ws-qa-search">
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                className="ws-qa-search__input"
                placeholder="速查质疑关键词（如 唯引文、OpenAlex、前瞻、国自然、数学、青年）…"
                value={qaQuery}
                onChange={(e) => setQaQuery(e.target.value)}
              />
            </div>

            {filteredQas.length === 0 ? (
              <p className="ws-empty">未匹配到包含「{qaQuery}」的高压质疑条目。</p>
            ) : (
              filteredQas.map((qa) => (
                <article key={qa.num} className="ws-qa-card">
                  <div className="ws-qa-card__head">
                    <span className="ws-qa-card__badge num">Q{String(qa.num).padStart(2, '0')}</span>
                    <h3 className="ws-qa-card__q">{qa.question}</h3>
                  </div>
                  <p className="ws-qa-card__a">{qa.answer}</p>
                  <div className="ws-qa-card__foot">
                    <span className="ws-qa-card__hint num">依据位置：{qa.pageHint}</span>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => {
                        onJumpPage(qa.jumpPage);
                        setTab('page');
                      }}
                    >
                      <span>直达证据页 p.{qa.jumpPage}</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Stepper Bar (shown in Page tab for effortless live stepping) */}
      {tab === 'page' && (
        <div className="ws-foot">
          <button
            type="button"
            className="btn btn--quiet btn--sm"
            disabled={!prevGuide}
            onClick={() => prevGuide && onJumpPage(prevGuide.pages[0] ?? 1)}
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span>{prevGuide ? prevGuide.pageLabel : '已到首页'}</span>
          </button>
          <span className="ws-foot__count num">
            {activeGuideIndex + 1} / {guide.pageGuides.length}
          </span>
          <button
            type="button"
            className="btn btn--quiet btn--sm"
            disabled={!nextGuide}
            onClick={() => nextGuide && onJumpPage(nextGuide.pages[0] ?? 1)}
          >
            <span>{nextGuide ? nextGuide.pageLabel : '已到末页'}</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </aside>
  );
}
