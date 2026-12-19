import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, FolderGit2, GitCommitHorizontal, Terminal } from 'lucide-react';
import type { ArchiveDirectoryEntry, ResearchDomain } from '../types/research';
import { buildArchiveBlobUrl, buildArchiveTreeUrl } from '../utils/storage';

interface ArtifactsViewProps {
  domain: ResearchDomain;
  onOpenDoc: (docId: string, page?: number) => void;
}

const CATEGORY_TABS: Array<{ id: 'all' | ArchiveDirectoryEntry['category']; label: string }> = [
  { id: 'all', label: '全部目录' },
  { id: 'report', label: '报告文档' },
  { id: 'submission', label: '期刊投稿包' },
  { id: 'code', label: '分析与绘图代码' },
  { id: 'data', label: '实验与仿真数据' },
  { id: 'reference', label: '参考文献' },
  { id: 'meta', label: '台账与补测' },
];

function categoryLabel(cat: ArchiveDirectoryEntry['category']): string {
  switch (cat) {
    case 'report':
      return '报告文档';
    case 'submission':
      return '期刊投稿包';
    case 'code':
      return '代码脚本';
    case 'data':
      return '实验数据';
    case 'reference':
      return '本地文献';
    case 'meta':
      return '管理台账';
  }
}

export function ArtifactsView({ domain, onOpenDoc }: ArtifactsViewProps) {
  const [catFilter, setCatFilter] = useState<'all' | ArchiveDirectoryEntry['category']>('all');

  const referenceDocs = useMemo(
    () => domain.documents.filter((d) => d.category === 'reference'),
    [domain.documents],
  );

  const filteredEntries = useMemo(() => {
    if (catFilter === 'all') return domain.archiveEntries;
    return domain.archiveEntries.filter((e) => e.category === catFilter);
  }, [domain.archiveEntries, catFilter]);

  return (
    <div className="workbench-stack">
      {/* Archive Repository Summary */}
      <section className="panel panel--framed" aria-labelledby="archive-heading">
        <div className="domain-head">
          <div className="domain-head__main">
            <h1 id="archive-heading" className="domain-head__title">
              GitHub 私有归档库与代码数据索引
            </h1>
            <div className="tag-row">
              <span className="code-stamp">{domain.archiveVisibility.toUpperCase()}</span>
              <span className="status-tag status-tag--neutral mono">{domain.archiveRepoName}</span>
            </div>
            <p className="domain-head__lead">
              本地项目全部源码、LaTeX 工程、原始与处理后数据、投稿稿件及 {domain.archiveStats.referenceCount} 篇本地参考文献已同步至私有归档仓库（已剔除重复字体副本与编译临时产物）。
            </p>
          </div>
          <div className="domain-head__actions">
            <a
              className="btn btn--primary"
              href={domain.archiveRepoUrl}
              target="_blank"
              rel="noreferrer"
            >
              <FolderGit2 size={15} aria-hidden="true" />
              <span>打开私有仓库</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onOpenDoc(domain.documents[0]?.id ?? '', 1)}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>切回 PDF 阅读器</span>
            </button>
          </div>
        </div>

        <dl className="stat-strip">
          <div className="stat-cell">
            <dt>已提交归档文件</dt>
            <dd className="num">{domain.archiveStats.fileCount.toLocaleString('zh-CN')} 个</dd>
          </div>
          <div className="stat-cell">
            <dt>归档有效体积</dt>
            <dd className="num">{domain.archiveStats.sizeLabel}</dd>
          </div>
          <div className="stat-cell">
            <dt>计算与绘图脚本</dt>
            <dd className="num">{domain.archiveStats.scriptSummary}</dd>
          </div>
          <div className="stat-cell">
            <dt>本地参考文献 PDF</dt>
            <dd className="num">{domain.archiveStats.referenceCount} 篇</dd>
          </div>
        </dl>
      </section>

      {/* Directory Ledger Table */}
      <section className="panel" aria-labelledby="dir-ledger-heading">
        <div className="section-bar section-bar--compact">
          <div>
            <h2 id="dir-ledger-heading">归档目录与核心资产清单</h2>
            <p className="section-bar__sub">
              点击右侧链接直接跳转至 GitHub 私有仓库对应目录或文件（需在浏览器登录个人 GitHub 账号）。
            </p>
          </div>
        </div>

        <div className="filter-strip" role="tablist" aria-label="按资产类别筛选">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={catFilter === tab.id}
              className={catFilter === tab.id ? 'filter-tab is-active' : 'filter-tab'}
              onClick={() => setCatFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="doc-shelf-table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th scope="col">仓库相对路径</th>
                <th scope="col">分类</th>
                <th scope="col">规模</th>
                <th scope="col">用途说明</th>
                <th scope="col">直达</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry) => {
                const isFile = /\.[a-zA-Z0-9]{1,5}$/.test(entry.path);
                const href = isFile
                  ? buildArchiveBlobUrl(domain.archiveRepoUrl, entry.path)
                  : buildArchiveTreeUrl(domain.archiveRepoUrl, entry.path);
                const linkedDoc = domain.documents.find((d) => d.archivePath === entry.path);
                const canInlineReadRefs =
                  entry.category === 'reference' && referenceDocs.length > 0;
                return (
                  <tr key={entry.path}>
                    <td>
                      <code className="archive-path mono">
                        {entry.path.split('/').map((seg, i, arr) => (
                          <span key={`${seg}-${i}`}>
                            {seg}
                            {i < arr.length - 1 ? (
                              <>
                                /<wbr />
                              </>
                            ) : null}
                          </span>
                        ))}
                      </code>
                    </td>
                    <td>
                      <span className="status-tag status-tag--neutral">
                        {categoryLabel(entry.category)}
                      </span>
                    </td>
                    <td className="num">{entry.countSummary}</td>
                    <td>{entry.description}</td>
                    <td>
                      <div className="row-actions">
                        {canInlineReadRefs && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => onOpenDoc(referenceDocs[0].id, 1)}
                          >
                            <BookOpen size={13} aria-hidden="true" />
                            <span>在线直读 ({referenceDocs.length})</span>
                          </button>
                        )}
                        {!canInlineReadRefs && linkedDoc && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => onOpenDoc(linkedDoc.id, 1)}
                          >
                            <BookOpen size={13} aria-hidden="true" />
                            <span>在线阅读</span>
                          </button>
                        )}
                        <a
                          className="btn btn--secondary btn--sm"
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>GitHub</span>
                          <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reproducible Pipeline Reference */}
      <section className="panel" aria-labelledby="pipeline-heading">
        <div className="section-bar section-bar--compact">
          <div>
            <h2 id="pipeline-heading">可复现计算与出图依赖顺序</h2>
            <p className="section-bar__sub">
              整理自归档库根目录 README.md 与自动化脚本，确保所有表格、图件和数值随时可重算。
            </p>
          </div>
          <span className="status-tag status-tag--ok">
            <Terminal size={13} aria-hidden="true" />
            <span>Reproducible</span>
          </span>
        </div>

        <ol className="pipeline-list">
          {domain.rebuildPipeline.map((step, idx) => (
            <li key={idx} className="pipeline-step">
              <span className="pipeline-step__num num">
                <GitCommitHorizontal size={14} aria-hidden="true" />
                <span>{String(idx + 1).padStart(2, '0')}</span>
              </span>
              <span className="pipeline-step__text mono">{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
