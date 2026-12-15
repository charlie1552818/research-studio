import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FolderGit2,
  List,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  StickyNote,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PageNote, ResearchDocument, ResearchDomain } from '../types/research';
import { buildArchiveBlobUrl } from '../utils/storage';
import { downloadDecryptedPdf, openDecryptedPdfInNewTab } from '../utils/cryptoVault';
import { PdfDocumentCanvas } from './PdfDocumentCanvas';
import { WorkshopCompanionPanel } from './WorkshopCompanionPanel';

interface DocumentReaderProps {
  domain: ResearchDomain;
  activeDoc: ResearchDocument;
  page: number;
  pageNotes: PageNote[];
  onSelectDoc: (docId: string, page?: number) => void;
  onChangePage: (nextPage: number) => void;
  onAddPageNote: (docId: string, page: number, text: string) => void;
  onDeletePageNote: (noteId: string) => void;
  onNotify: (msg: string) => void;
}

const ZOOM_STEPS = [0.75, 0.9, 1.0, 1.15, 1.3, 1.5, 1.8, 2.2];

export function DocumentReader({
  domain,
  activeDoc,
  page,
  pageNotes,
  onSelectDoc,
  onChangePage,
  onAddPageNote,
  onDeletePageNote,
  onNotify,
}: DocumentReaderProps) {
  const [loadedPages, setLoadedPages] = useState<number>(activeDoc.pages);
  const [pageInput, setPageInput] = useState<string>(String(page));
  const [zoom, setZoom] = useState<number>(1.0);
  const [nativeFallback, setNativeFallback] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => !activeDoc.workshopGuide);
  const [workshopOpen, setWorkshopOpen] = useState<boolean>(() => Boolean(activeDoc.workshopGuide));
  const [notesOpen, setNotesOpen] = useState<boolean>(false);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [railTab, setRailTab] = useState<'docs' | 'toc'>('docs');
  const [actionBusy, setActionBusy] = useState<'download' | 'tab' | null>(null);

  useEffect(() => {
    setLoadedPages(activeDoc.pages);
    const hasGuide = Boolean(activeDoc.workshopGuide);
    setWorkshopOpen(hasGuide);
    setSidebarOpen(!hasGuide);
  }, [activeDoc.id, activeDoc.pages, activeDoc.workshopGuide]);

  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  const totalPages = loadedPages || activeDoc.pages;

  const clampPage = useCallback(
    (target: number) => Math.max(1, Math.min(totalPages, Math.floor(target))),
    [totalPages],
  );

  const goPrev = useCallback(() => {
    if (page > 1) onChangePage(page - 1);
  }, [page, onChangePage]);

  const goNext = useCallback(() => {
    if (page < totalPages) onChangePage(page + 1);
  }, [page, totalPages, onChangePage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        setZoom((z) => ZOOM_STEPS.find((s) => s > z + 0.01) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1]);
      } else if (e.key === '-') {
        e.preventDefault();
        setZoom((z) => [...ZOOM_STEPS].reverse().find((s) => s < z - 0.01) ?? ZOOM_STEPS[0]);
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1.0);
      } else if ((e.key === 'w' || e.key === 'W') && activeDoc.workshopGuide) {
        e.preventDefault();
        setWorkshopOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goPrev, goNext, activeDoc.workshopGuide]);

  const groupedDocs = useMemo(() => {
    const groups: Array<{ id: string; label: string; docs: ResearchDocument[] }> = [
      {
        id: 'synthesis',
        label: '总括研究报告',
        docs: domain.documents.filter((d) => d.trackId === 'synthesis'),
      },
      ...domain.tracks.map((t) => ({
        id: t.id,
        label: `${t.code} ${t.targetJournal.split('(')[0].trim()}`,
        docs: domain.documents.filter((d) => d.trackId === t.id),
      })),
    ];
    return groups.filter((g) => g.docs.length > 0);
  }, [domain.documents, domain.tracks]);

  const docNotes = useMemo(
    () => pageNotes.filter((n) => n.docId === activeDoc.id).sort((a, b) => a.page - b.page),
    [pageNotes, activeDoc.id],
  );

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(pageInput, 10);
    if (Number.isFinite(parsed)) {
      onChangePage(clampPage(parsed));
    } else {
      setPageInput(String(page));
    }
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    onAddPageNote(activeDoc.id, page, trimmed);
    setNoteDraft('');
  };

  const githubUrl = buildArchiveBlobUrl(domain.archiveRepoUrl, activeDoc.archivePath);

  const handleDownloadPdf = async () => {
    setActionBusy('download');
    try {
      await downloadDecryptedPdf(activeDoc.pdfUrl, `${activeDoc.id}.pdf`);
      onNotify('已解密并开始下载 PDF');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'PDF 解密下载失败');
    } finally {
      setActionBusy(null);
    }
  };

  const handleOpenNewTab = async () => {
    setActionBusy('tab');
    try {
      await openDecryptedPdfInNewTab(activeDoc.pdfUrl);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'PDF 解密打开失败');
    } finally {
      setActionBusy(null);
    }
  };

  return (
    <div className={sidebarOpen ? 'reader-shell' : 'reader-shell reader-shell--collapsed'}>
      {/* Left Navigation Rail: Document Shelf + Section TOC */}
      {sidebarOpen && (
        <aside className="reader-rail" aria-label="文档清单与章节目录">
          <div className="rail-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={railTab === 'docs'}
              className={railTab === 'docs' ? 'rail-tab is-active' : 'rail-tab'}
              onClick={() => setRailTab('docs')}
            >
              文档库 ({domain.documents.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={railTab === 'toc'}
              className={railTab === 'toc' ? 'rail-tab is-active' : 'rail-tab'}
              onClick={() => setRailTab('toc')}
            >
              <List size={14} aria-hidden="true" />
              <span>目录 ({activeDoc.toc.length})</span>
            </button>
          </div>

          {railTab === 'docs' ? (
            <div className="rail-scroll">
              {groupedDocs.map((group) => (
                <div key={group.id} className="rail-group">
                  <div className="rail-group__label">{group.label}</div>
                  <div className="rail-group__items">
                    {group.docs.map((doc) => {
                      const active = doc.id === activeDoc.id;
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          className={active ? 'rail-doc is-active' : 'rail-doc'}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => onSelectDoc(doc.id)}
                        >
                          <span className="rail-doc__title">{doc.shortLabel}</span>
                          <span className="rail-doc__meta">
                            <span className="lang-pill">{doc.language}</span>
                            <span className="num">{doc.pages}p</span>
                            <span className="num">{doc.sizeMb.toFixed(1)}M</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rail-scroll">
              <div className="rail-toc-head">
                <div className="rail-toc-head__title">{activeDoc.shortLabel}</div>
                <div className="rail-toc-head__sub num">共 {totalPages} 页</div>
              </div>
              {activeDoc.toc.length === 0 ? (
                <p className="rail-empty">当前文档未配置章节书签，可直接在工具栏输入页码跳转。</p>
              ) : (
                <ul className="toc-list">
                  {activeDoc.toc.map((item, idx) => {
                    const isCurrent = item.page === page;
                    return (
                      <li key={`${item.page}-${idx}`}>
                        <button
                          type="button"
                          className={
                            isCurrent
                              ? `toc-btn toc-btn--l${item.level} is-active`
                              : `toc-btn toc-btn--l${item.level}`
                          }
                          onClick={() => onChangePage(clampPage(item.page))}
                        >
                          <span className="toc-btn__title">{item.title}</span>
                          <span className="toc-btn__page num">p.{item.page}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </aside>
      )}

      {/* Main Reading Desk */}
      <section className="reader-desk" aria-label="PDF 阅读区">
        {/* Document Header & Abstract Bar */}
        <header className="reader-header">
          <div className="reader-header__left">
            <button
              type="button"
              className="icon-btn"
              aria-label={sidebarOpen ? '收起左侧文档栏' : '展开左侧文档栏'}
              title={sidebarOpen ? '收起左侧栏' : '展开左侧栏'}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? (
                <PanelLeftClose size={16} aria-hidden="true" />
              ) : (
                <PanelLeftOpen size={16} aria-hidden="true" />
              )}
            </button>
            <div className="reader-header__titles">
              <h1 className="reader-header__h1">{activeDoc.title}</h1>
              <p className="reader-header__sub">{activeDoc.subtitle}</p>
            </div>
          </div>

          <div className="reader-header__links">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={actionBusy !== null}
              onClick={handleDownloadPdf}
              title="本地解密并下载 PDF 副本"
            >
              <Download size={14} aria-hidden="true" />
              <span>{actionBusy === 'download' ? '解密中…' : '下载'}</span>
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={actionBusy !== null}
              onClick={handleOpenNewTab}
              title="本地解密并在新标签页打开"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>{actionBusy === 'tab' ? '解密中…' : '新标签'}</span>
            </button>
            <a
              className="btn btn--quiet btn--sm"
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              title="查看 GitHub 私有归档库原文件"
            >
              <FolderGit2 size={14} aria-hidden="true" />
              <span>归档源</span>
            </a>
          </div>
        </header>

        {/* Sticky Control Toolbar */}
        <div className="reader-toolbar" role="toolbar" aria-label="翻页与缩放工具栏">
          <div className="toolbar-group">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={page <= 1}
              onClick={goPrev}
              aria-label="上一页"
            >
              <ChevronLeft size={15} aria-hidden="true" />
              <span>上一页</span>
            </button>

            <form className="page-jump-form" onSubmit={handlePageSubmit}>
              <label className="visually-hidden" htmlFor="pdf-page-input">
                跳转页码
              </label>
              <input
                id="pdf-page-input"
                className="page-input num"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={handlePageSubmit}
              />
              <span className="page-total num">/ {totalPages}</span>
            </form>

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              disabled={page >= totalPages}
              onClick={goNext}
              aria-label="下一页"
            >
              <span>下一页</span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="toolbar-group">
            <button
              type="button"
              className="icon-btn"
              aria-label="缩小"
              title="缩小 (-)"
              onClick={() =>
                setZoom((z) => [...ZOOM_STEPS].reverse().find((s) => s < z - 0.01) ?? ZOOM_STEPS[0])
              }
            >
              <ZoomOut size={15} aria-hidden="true" />
            </button>
            <span className="zoom-readout num">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              className="icon-btn"
              aria-label="放大"
              title="放大 (+)"
              onClick={() =>
                setZoom(
                  (z) => ZOOM_STEPS.find((s) => s > z + 0.01) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1],
                )
              }
            >
              <ZoomIn size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--sm"
              onClick={() => setZoom(1.0)}
              title="重置适宽 (0)"
            >
              适宽
            </button>
            <button
              type="button"
              className={nativeFallback ? 'btn btn--primary btn--sm' : 'btn btn--quiet btn--sm'}
              onClick={() => setNativeFallback((v) => !v)}
            >
              {nativeFallback ? (
                <Minimize2 size={14} aria-hidden="true" />
              ) : (
                <Maximize2 size={14} aria-hidden="true" />
              )}
              <span>{nativeFallback ? '原生视图' : '原生预览'}</span>
            </button>
            {activeDoc.workshopGuide && (
              <button
                type="button"
                className={workshopOpen ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
                onClick={() => setWorkshopOpen((v) => !v)}
                title="切换 5 小时 Workshop 逐页带读与代码攻防侧栏 (W)"
              >
                <BookMarked size={14} aria-hidden="true" />
                <span>5h 带读批注</span>
              </button>
            )}
            <button
              type="button"
              className={notesOpen ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
              onClick={() => setNotesOpen((v) => !v)}
            >
              <StickyNote size={14} aria-hidden="true" />
              <span>页码批注 ({docNotes.length})</span>
            </button>
          </div>
        </div>

        {/* Collapsible Page-Anchored Reading Notes Drawer */}
        {notesOpen && (
          <div className="notes-drawer" aria-label="文档页码批注">
            <form className="notes-form" onSubmit={handleSaveNote}>
              <label className="visually-hidden" htmlFor="page-note-input">
                为第 {page} 页添加批注
              </label>
              <input
                id="page-note-input"
                type="text"
                className="notes-input"
                placeholder={`记录第 ${page} 页的审阅批注、公式校对或修改待办（回车保存）…`}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
              <button type="submit" className="btn btn--primary btn--sm">
                <Plus size={14} aria-hidden="true" />
                <span>记在 p.{page}</span>
              </button>
            </form>

            {docNotes.length === 0 ? (
              <p className="notes-empty">
                当前文档尚无页码批注。添加的批注会保存在本机浏览器，并支持点击页码一键回跳。
              </p>
            ) : (
              <ul className="notes-list">
                {docNotes.map((note) => (
                  <li key={note.id} className="notes-item">
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm num"
                      onClick={() => onChangePage(clampPage(note.page))}
                    >
                      p.{note.page}
                    </button>
                    <span className="notes-item__text">{note.text}</span>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      aria-label="删除此条批注"
                      onClick={() => onDeletePageNote(note.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Quick TOC Chip Strip (visible when sidebar is collapsed or on mobile) */}
        {activeDoc.toc.length > 0 && (
          <div className="toc-quick-strip" aria-label="快速章节跳转">
            {activeDoc.toc
              .filter((t) => t.level === 1)
              .slice(0, 8)
              .map((item, idx) => (
                <button
                  key={`${item.page}-${idx}`}
                  type="button"
                  className={item.page === page ? 'toc-chip is-active' : 'toc-chip'}
                  onClick={() => onChangePage(clampPage(item.page))}
                >
                  <span>{item.title}</span>
                  <span className="num">p.{item.page}</span>
                </button>
              ))}
          </div>
        )}

        {/* High-DPI PDF Canvas Stage + Optional Live Workshop Companion Split */}
        <div
          className={
            workshopOpen && activeDoc.workshopGuide
              ? 'reader-body reader-body--split'
              : 'reader-body'
          }
        >
          <PdfDocumentCanvas
            pdfUrl={activeDoc.pdfUrl}
            pageNum={page}
            zoom={zoom}
            docTitle={activeDoc.title}
            nativeFallback={nativeFallback}
            onToggleNative={setNativeFallback}
            onOpenNewTab={handleOpenNewTab}
            onLoadedPageCount={setLoadedPages}
          />
          {workshopOpen && activeDoc.workshopGuide && (
            <WorkshopCompanionPanel
              guide={activeDoc.workshopGuide}
              archiveRepoUrl={domain.archiveRepoUrl}
              currentPage={page}
              onJumpPage={(p) => onChangePage(clampPage(p))}
              onSaveToPersonalNote={(p, txt) => onAddPageNote(activeDoc.id, p, txt)}
              onNotify={onNotify}
              onClose={() => setWorkshopOpen(false)}
            />
          )}
        </div>

        {/* Concise Document Abstract Footer */}
        <footer className="reader-abstract">
          <div className="reader-abstract__label">文档摘要与定位</div>
          <p className="reader-abstract__text">{activeDoc.abstract}</p>
        </footer>
      </section>
    </div>
  );
}
