import { ArrowRight, BookOpen, Compass, FileText, Layers } from 'lucide-react';
import { RESEARCH_DOMAINS } from '../data/registry';
import type { ResearchDocument, ResearchDomain } from '../types/research';
import { MathFormula } from './MathFormula';

interface FrameworkViewProps {
  domain: ResearchDomain;
  onOpenDoc: (docId: string, page?: number) => void;
}

export function FrameworkView({ domain, onOpenDoc }: FrameworkViewProps) {
  const primarySynthesisId = domain.synthesisDocIds[0] ?? domain.documents[0]?.id ?? '';
  const synthesisDocs = domain.synthesisDocIds
    .map((id) => domain.documents.find((d) => d.id === id))
    .filter((d): d is ResearchDocument => Boolean(d));

  return (
    <div className="workbench-stack">
      {/* Framework Header */}
      <section className="panel panel--framed" aria-labelledby="fw-heading">
        <div className="section-bar">
          <div>
            <h1 id="fw-heading" className="domain-head__title">
              {domain.shortName}技术脉络与文档映射
            </h1>
            <div className="tag-row">
              <span className="code-stamp">{domain.code}</span>
              <span className="status-tag status-tag--neutral">理论架构与总括映射</span>
            </div>
            <p className="domain-head__lead">{domain.frameworkSummary}</p>
          </div>
          <div className="row-actions">
            {synthesisDocs.map((doc, idx) => (
              <button
                key={doc.id}
                type="button"
                className={idx === 0 ? 'btn btn--primary' : 'btn btn--secondary'}
                onClick={() => onOpenDoc(doc.id, 1)}
              >
                {idx === 0 ? (
                  <BookOpen size={15} aria-hidden="true" />
                ) : (
                  <FileText size={15} aria-hidden="true" />
                )}
                <span>
                  打开 {doc.pages} 页{doc.shortLabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Multi-Stage Research Chain */}
      <section className="panel" aria-labelledby="chain-heading">
        <div className="section-bar section-bar--compact">
          <div>
            <h2 id="chain-heading">核心技术逐级展开链条（点击直达对应 PDF 页码）</h2>
            <p className="section-bar__sub">
              按问题演化与理论分层梳理控制方程、物理边界与验证产出，点击节点按钮直达原件正文。
            </p>
          </div>
        </div>

        <div className="chain-grid">
          {domain.frameworkNodes.map((node, index) => (
            <article key={node.id} className="chain-node">
              <div className="chain-node__head">
                <span className="code-stamp">{node.step}</span>
                <span className="status-tag status-tag--neutral mono">{node.regime}</span>
              </div>
              <h3 className="chain-node__title">{node.title}</h3>
              <div className="chain-node__param">
                <span className="chain-node__label">关键控制量</span>
                <span className="mono">{node.parameter}</span>
              </div>
              <p className="chain-node__desc">{node.mechanism}</p>
              <div className="chain-node__math">
                <MathFormula latex={node.formulaLatex} />
              </div>
              <div className="chain-node__outcome">
                <strong>关键产出：</strong>
                <span>{node.outcome}</span>
              </div>
              <div className="chain-node__foot">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => onOpenDoc(node.jumpDocId, node.jumpPage)}
                >
                  <BookOpen size={14} aria-hidden="true" />
                  <span>直达正文 (p.{node.jumpPage})</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
                {index < domain.frameworkNodes.length - 1 && (
                  <span className="chain-next-hint">进入下一阶段</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Cross-Track Comparative Matrix */}
      <section className="panel" aria-labelledby="matrix-heading">
        <div className="section-bar section-bar--compact">
          <div>
            <h2 id="matrix-heading">课题方向横向对照矩阵</h2>
            <p className="section-bar__sub">
              清晰呈现各投稿方向的适用区间、理论边界、目标期刊定位与核心实测/仿真验证指标。
            </p>
          </div>
        </div>

        <div className="doc-shelf-table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th scope="col">方向编号</th>
                <th scope="col">适用区间与控制量</th>
                <th scope="col">目标期刊与当前阶段</th>
                <th scope="col">关键实验/数值验证</th>
                <th scope="col">文档入口</th>
              </tr>
            </thead>
            <tbody>
              {domain.tracks.map((track) => {
                const primaryDoc = domain.documents.find((d) => d.id === track.primaryDocIds[0]);
                return (
                  <tr key={track.id}>
                    <td>
                      <div className="tag-row">
                        <span className="code-stamp">{track.code}</span>
                      </div>
                      <div className="doc-cell-title">{track.titleCn}</div>
                    </td>
                    <td>
                      <div>{track.regimeTag}</div>
                      <div className="doc-cell-sub mono">{track.governingParam}</div>
                    </td>
                    <td>
                      <div>{track.targetJournal}</div>
                      <div className="doc-cell-sub">{track.stageLabel}</div>
                    </td>
                    <td>
                      <ul className="compact-metric-list">
                        {track.metrics.slice(2, 5).map((m) => (
                          <li key={m.label}>
                            <span>{m.label}：</span>
                            <strong className="num">{m.value}</strong>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <div className="col-actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onOpenDoc(track.primaryDocIds[0], 1)}
                        >
                          {primaryDoc ? primaryDoc.shortLabel : '主投稿稿件'}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onOpenDoc(primarySynthesisId, track.synthesisJumpPage)}
                        >
                          报告 p.{track.synthesisJumpPage}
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

      {/* Multi-Domain Extension Architecture Note */}
      <section className="panel" aria-labelledby="ext-heading">
        <div className="section-bar section-bar--compact">
          <div>
            <h2 id="ext-heading">多科研方向扩展架构说明</h2>
            <p className="section-bar__sub">
              本工作台按 Domain 注册表解耦设计，接入新课题（光学、航天控制、机器人、数值物理等）仅需新增配置与加密密文。
            </p>
          </div>
          <span className="status-tag status-tag--neutral">
            <Compass size={13} aria-hidden="true" />
            <span>模块化架构</span>
          </span>
        </div>

        <ol className="ext-steps">
          <li>
            <strong>加密接入新方向 PDF：</strong>将明文 PDF 放入已被忽略的{' '}
            <code className="inline-code">docs-source/&lt;domain-id&gt;/</code>，运行{' '}
            <code className="inline-code">npm run encrypt:docs</code> 生成 AES-256-GCM 密文至{' '}
            <code className="inline-code">public/docs-enc/&lt;domain-id&gt;/</code>。
          </li>
          <li>
            <strong>新增方向配置文件：</strong>在{' '}
            <code className="inline-code">src/data/domains/&lt;domain-id&gt;.ts</code> 中按{' '}
            <code className="inline-code">ResearchDomain</code> 接口填写论文台账、公式、章节书签与私有归档库 URL。
          </li>
          <li>
            <strong>注册挂载：</strong>在{' '}
            <code className="inline-code">src/data/registry.ts</code> 的{' '}
            <code className="inline-code">RESEARCH_DOMAINS</code> 数组中追加新模块，顶栏方向切换器、全局检索与阅读器将自动接管。
          </li>
        </ol>
        <div className="ext-foot">
          <Layers size={14} aria-hidden="true" />
          <span>
            当前已挂载方向（{RESEARCH_DOMAINS.length}）：
            {RESEARCH_DOMAINS.map(
              (d) => `${d.code} ${d.name}（${d.documents.length} 份加密 PDF）`,
            ).join('；')}
          </span>
        </div>
      </section>
    </div>
  );
}
