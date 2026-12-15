import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  FolderGit2,
  GitBranch,
  LayoutGrid,
  Lock,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { RESEARCH_DOMAINS, getDocumentById, getDomainById } from './data/registry';
import type { SearchHit } from './data/registry';
import type { ResearchDocument, WorkbenchUserState, WorkspaceView } from './types/research';
import {
  getInitialTheme,
  loadWorkbenchState,
  saveTheme,
  saveWorkbenchState,
} from './utils/storage';
import type { ThemeMode } from './utils/storage';
import {
  lockVault,
  openDecryptedPdfInNewTab,
  tryRestoreVaultSession,
} from './utils/cryptoVault';
import { OverviewLedger } from './components/OverviewLedger';
import { FrameworkView } from './components/FrameworkView';
import { DocumentReader } from './components/DocumentReader';
import { ArtifactsView } from './components/ArtifactsView';
import { CommandSearchModal } from './components/CommandSearchModal';
import { PasswordGate } from './components/PasswordGate';

function readInitialUrl() {
  const params = new URLSearchParams(window.location.search);
  const domain = getDomainById(params.get('domain'));
  const rawView = params.get('view');
  const view: WorkspaceView =
    rawView === 'overview' ||
    rawView === 'framework' ||
    rawView === 'reader' ||
    rawView === 'artifacts'
      ? rawView
      : 'overview';
  const doc = getDocumentById(domain, params.get('doc'));
  const rawPage = Number.parseInt(params.get('page') || '1', 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.min(rawPage, doc.pages) : 1;
  return { domainId: domain.id, view, docId: doc.id, page };
}

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  shortLabel: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'overview', label: '研究台账', shortLabel: '台账', icon: LayoutGrid },
  { id: 'framework', label: '总括脉络', shortLabel: '脉络', icon: GitBranch },
  { id: 'reader', label: '文献阅读', shortLabel: '阅读', icon: BookOpen },
  { id: 'artifacts', label: '归档与代码', shortLabel: '归档', icon: FolderGit2 },
];

export default function App() {
  const initial = useMemo(() => readInitialUrl(), []);
  const [domainId, setDomainId] = useState<string>(initial.domainId);
  const [activeView, setActiveView] = useState<WorkspaceView>(initial.view);
  const [activeDocId, setActiveDocId] = useState<string>(initial.docId);
  const [activePage, setActivePage] = useState<number>(initial.page);
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [userState, setUserState] = useState<WorkbenchUserState>(() => loadWorkbenchState());
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [vaultStatus, setVaultStatus] = useState<'checking' | 'locked' | 'unlocked'>('checking');

  const domain = useMemo(() => getDomainById(domainId), [domainId]);
  const activeDoc = useMemo(() => getDocumentById(domain, activeDocId), [domain, activeDocId]);

  useEffect(() => {
    let active = true;
    tryRestoreVaultSession().then((restored) => {
      if (active) setVaultStatus(restored ? 'unlocked' : 'locked');
    });
    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveWorkbenchState(userState);
  }, [userState]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('domain', domain.id);
    params.set('view', activeView);
    if (activeView === 'reader') {
      params.set('doc', activeDoc.id);
      params.set('page', String(activePage));
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [domain.id, activeView, activeDoc.id, activePage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (vaultStatus !== 'unlocked') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vaultStatus]);

  const recordDocVisit = useCallback((docId: string, page: number) => {
    setUserState((prev) => {
      const nextRecent = [
        { docId, page, visitedAt: new Date().toISOString() },
        ...prev.recentDocs.filter((r) => r.docId !== docId),
      ].slice(0, 8);
      return {
        ...prev,
        recentDocs: nextRecent,
        lastPageByDoc: {
          ...prev.lastPageByDoc,
          [docId]: page,
        },
      };
    });
  }, []);

  const handleOpenDoc = useCallback(
    (docId: string, page?: number) => {
      const targetDoc = getDocumentById(domain, docId);
      const nextPage = page ?? userState.lastPageByDoc[targetDoc.id] ?? 1;
      const safePage = Math.max(1, Math.min(targetDoc.pages, nextPage));
      setActiveDocId(targetDoc.id);
      setActivePage(safePage);
      setActiveView('reader');
      recordDocVisit(targetDoc.id, safePage);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [domain, userState.lastPageByDoc, recordDocVisit],
  );

  const handleChangePage = useCallback(
    (nextPage: number) => {
      setActivePage(nextPage);
      recordDocVisit(activeDoc.id, nextPage);
    },
    [activeDoc.id, recordDocVisit],
  );

  const handleSelectDomain = useCallback((nextDomainId: string) => {
    const nextDomain = getDomainById(nextDomainId);
    setDomainId(nextDomain.id);
    setActiveDocId(nextDomain.documents[0]?.id || '');
    setActivePage(1);
    setActiveView('overview');
  }, []);

  const handleToggleMilestone = useCallback(
    (milestoneId: string, nextDone: boolean) => {
      setUserState((prev) => ({
        ...prev,
        milestoneOverrides: {
          ...prev.milestoneOverrides,
          [milestoneId]: nextDone,
        },
      }));
      showToast(nextDone ? '已标记为完成' : '已恢复为待推进');
    },
    [showToast],
  );

  const handleUpdateTrackMemo = useCallback((trackId: string, memo: string) => {
    setUserState((prev) => ({
      ...prev,
      trackMemos: {
        ...prev.trackMemos,
        [trackId]: memo,
      },
    }));
  }, []);

  const handleAddPageNote = useCallback(
    (docId: string, page: number, text: string) => {
      const note = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        docId,
        page,
        text,
        createdAt: new Date().toISOString(),
      };
      setUserState((prev) => ({
        ...prev,
        pageNotes: [note, ...prev.pageNotes],
      }));
      showToast(`已保存第 ${page} 页批注`);
    },
    [showToast],
  );

  const handleDeletePageNote = useCallback(
    (noteId: string) => {
      setUserState((prev) => ({
        ...prev,
        pageNotes: prev.pageNotes.filter((n) => n.id !== noteId),
      }));
      showToast('已删除该条批注');
    },
    [showToast],
  );

  const handleExportBackup = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      domainId: domain.id,
      state: userState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `research-studio-state-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出本地研究状态与批注 JSON');
  }, [domain.id, userState, showToast]);

  const handleSearchSelect = useCallback(
    (hit: SearchHit) => {
      const targetDomain = getDomainById(hit.domainId);
      if (targetDomain.id !== domain.id) {
        setDomainId(targetDomain.id);
      }
      if (hit.view === 'reader' && hit.docId) {
        const targetDoc = getDocumentById(targetDomain, hit.docId);
        const nextPage = hit.page ?? userState.lastPageByDoc[targetDoc.id] ?? 1;
        const safePage = Math.max(1, Math.min(targetDoc.pages, nextPage));
        setActiveDocId(targetDoc.id);
        setActivePage(safePage);
        setActiveView('reader');
        recordDocVisit(targetDoc.id, safePage);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        if (targetDomain.id !== domain.id) {
          setActiveDocId(targetDomain.documents[0]?.id || '');
          setActivePage(1);
        }
        setActiveView(hit.view);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [domain.id, userState.lastPageByDoc, recordDocVisit],
  );

  const handleOpenDocNewTab = useCallback(
    async (doc: ResearchDocument) => {
      try {
        showToast('正在本地解密原件…');
        await openDecryptedPdfInNewTab(doc.pdfUrl);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'PDF 解密打开失败');
      }
    },
    [showToast],
  );

  const handleLockWorkbench = useCallback(() => {
    lockVault();
    setSearchOpen(false);
    setVaultStatus('locked');
  }, []);

  if (vaultStatus === 'checking') {
    return (
      <div className="gate-shell">
        <div className="vault-checking" role="status" aria-live="polite">
          正在检查本地加密密钥会话…
        </div>
      </div>
    );
  }

  if (vaultStatus === 'locked') {
    return (
      <PasswordGate
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onUnlocked={() => setVaultStatus('unlocked')}
      />
    );
  }

  return (
    <div className="app-shell">
      {/* Top Sticky Research Workbench Bar */}
      <header className="topbar">
        <div className="container topbar__inner">
          <div className="topbar__brand">
            <button
              type="button"
              className="brand-link"
              onClick={() => setActiveView('overview')}
            >
              <span className="brand-stamp" aria-hidden="true">
                RS
              </span>
              <span className="brand-copy">
                <span className="brand-title">科研工作台</span>
                <span className="brand-sub">Research Studio</span>
              </span>
            </button>

            <div className="domain-picker">
              <label className="visually-hidden" htmlFor="domain-select">
                切换科研方向
              </label>
              <select
                id="domain-select"
                className="domain-select"
                value={domain.id}
                onChange={(e) => handleSelectDomain(e.target.value)}
              >
                {RESEARCH_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} {d.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <nav className="topbar__nav" aria-label="主工作区导航">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  className={isActive ? 'nav-btn is-active' : 'nav-btn'}
                  onClick={() => {
                    setActiveView(item.id);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span className="nav-btn__full">{item.label}</span>
                  <span className="nav-btn__short">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          <div className="topbar__utils">
            <button
              type="button"
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
              aria-label="全局检索文档与章节 (Ctrl+K)"
            >
              <Search size={14} aria-hidden="true" />
              <span className="search-trigger__label">检索文档</span>
              <kbd className="kbd-hint mono">Ctrl K</kbd>
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="锁定科研工作台并清除内存密钥"
              title="锁定工作台"
              onClick={handleLockWorkbench}
            >
              <Lock size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label={theme === 'dark' ? '切换浅色纸面模式' : '切换深色炭纸模式'}
              title={theme === 'dark' ? '切换浅色模式' : '切换深色模式'}
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="main-stage">
        <div
          className={
            activeView === 'reader' && Boolean(activeDoc.workshopGuide)
              ? 'container container--wide'
              : 'container'
          }
        >
          {activeView === 'overview' && (
            <OverviewLedger
              key={domain.id}
              domain={domain}
              userState={userState}
              onOpenDoc={handleOpenDoc}
              onOpenDocNewTab={handleOpenDocNewTab}
              onJumpFramework={() => setActiveView('framework')}
              onJumpArtifacts={() => setActiveView('artifacts')}
              onToggleMilestone={handleToggleMilestone}
              onUpdateTrackMemo={handleUpdateTrackMemo}
              onExportBackup={handleExportBackup}
            />
          )}

          {activeView === 'framework' && (
            <FrameworkView key={domain.id} domain={domain} onOpenDoc={handleOpenDoc} />
          )}

          {activeView === 'reader' && (
            <DocumentReader
              domain={domain}
              activeDoc={activeDoc}
              page={activePage}
              pageNotes={userState.pageNotes}
              onSelectDoc={(docId) => handleOpenDoc(docId)}
              onChangePage={handleChangePage}
              onAddPageNote={handleAddPageNote}
              onDeletePageNote={handleDeletePageNote}
              onNotify={showToast}
            />
          )}

          {activeView === 'artifacts' && (
            <ArtifactsView key={domain.id} domain={domain} onOpenDoc={handleOpenDoc} />
          )}
        </div>
      </main>

      {/* Minimal Archival Footer */}
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="site-footer__left">
            <span>Research Studio</span>
            <span>多方向科研项目管理与文献阅读工作台</span>
          </div>
          <div className="site-footer__right">
            <span>已挂载方向：{RESEARCH_DOMAINS.length}</span>
            <a href={domain.archiveRepoUrl} target="_blank" rel="noreferrer">
              归档库：{domain.archiveRepoName}
            </a>
          </div>
        </div>
      </footer>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectHit={handleSearchSelect}
      />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
