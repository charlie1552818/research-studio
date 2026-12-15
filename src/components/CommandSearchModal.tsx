import { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, BookOpen, FileText, FolderGit2, Search, X } from 'lucide-react';
import { getDefaultSearchHits, searchResearchCatalog } from '../data/registry';
import type { SearchHit } from '../data/registry';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
}

export function CommandSearchModal({ open, onClose, onSelectHit }: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  const hits = useMemo(() => {
    if (!query.trim()) {
      return getDefaultSearchHits();
    }
    return searchResearchCatalog(query);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(Math.max(hits.length - 1, 0), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && hits[activeIndex]) {
        e.preventDefault();
        onSelectHit(hits[activeIndex]);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, hits, activeIndex, onClose, onSelectHit]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="全局科研文档与章节检索"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-modal">
        <div className="search-modal__input-row">
          <Search size={17} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="search-modal__input"
            placeholder="搜索方向代码、报告名称、期刊稿件或章节（如 EJP、SA-IRL-FTC、科技管理研究、颠覆性、总括）…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="icon-btn"
            aria-label="关闭搜索弹窗"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="search-modal__results">
          {hits.length === 0 ? (
            <div className="search-empty">
              未找到与「{query}」匹配的文档、章节或归档路径。可尝试搜索：EJP、JOSA A、SA-IRL-FTC、科技管理研究、颠覆性、总括。
            </div>
          ) : (
            <ul className="search-list">
              {hits.map((hit, idx) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    className={idx === activeIndex ? 'search-item is-active' : 'search-item'}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onSelectHit(hit);
                      onClose();
                    }}
                  >
                    <span className="search-item__icon" aria-hidden="true">
                      {hit.kind === 'archive' ? (
                        <FolderGit2 size={15} />
                      ) : hit.kind === 'workshop' ? (
                        <BookMarked size={15} />
                      ) : hit.kind === 'section' ? (
                        <BookOpen size={15} />
                      ) : (
                        <FileText size={15} />
                      )}
                    </span>
                    <span className="search-item__body">
                      <span className="search-item__title">{hit.title}</span>
                      <span className="search-item__sub">{hit.subtitle}</span>
                    </span>
                    <span className="status-tag status-tag--neutral">{hit.badge}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="search-modal__foot">
          <span>↑ ↓ 切换结果</span>
          <span>Enter 跳转阅读</span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  );
}
