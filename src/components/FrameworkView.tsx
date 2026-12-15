import { ArrowRight, BookOpen, Compass, FileText, Layers } from 'lucide-react';
import type { ResearchDomain } from '../types/research';
import { MathFormula } from './MathFormula';

interface FrameworkViewProps {
  domain: ResearchDomain;
  onOpenDoc: (docId: string, page?: number) => void;
}

export function FrameworkView({ domain, onOpenDoc }: FrameworkViewProps) {
  return (
    <div className="workbench-stack">
      {/* Framework Header */}
      <section className="panel panel--framed" aria-labelledby="fw-heading">
        <div className="section-bar">
          <div>
            <h1 id="fw-heading" className="domain-head__title">
              三方向耦合脉络与总括文档映射
            </h1>
            <div className="tag-row">
              <span className="code-stamp">{domain.code}</span>
              <span className="status-tag status-tag--neutral">物理链条与总括架构</span>
            </div>
            <p className="domain-head__lead">{domain.frameworkSummary}</p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onOpenDoc('optics-synthesis-full', 1)}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>打开 78 页总括全册</span>
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onOpenDoc('optics-synthesis-brief', 1)}
            >
              <FileText size={15} aria-hidden="true" />
              <span>打开 26 页精简预览</span>
            </button>
          </div>
        </div>
      </section>

      {/* Four-Stage Coupling Flow */}
      <section className="panel" aria-labelledby="chain-heading">
        <div className="section-bar section-bar--compact">
          <div>
            <h2 id="chain-heading">三尺度逐级展开链条（点击直达对应 PDF 页码）</h2>
            <p className="section-bar__sub">
              从理想远场单缝包络拉偏出发，逐级引入双尺度菲涅尔错位包络与有限探测器 PSF 卷积，最终在总括报告中合流。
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
                <span className="chain-node__label">核心无量纲量</span>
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
                  <span className="chain-next-hint">进入下一耦合层</span>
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
            <h2 id="matrix-heading">三篇光学论文横向对照矩阵</h2>
            <p className="section-bar__sub">
              清晰区隔三篇独立论文的理论边界、投稿定位与核心验证指标，避免内容重叠。
            </p>
          </div>
        </div>

        <div className="doc-shelf-table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th scope="col">方向编号</th>
                <th scope="col">物理区段与控制量</th>
                <th scope="col">目标期刊与当前阶段</th>
                <th scope="col">关键实验/数值验证</th>
                <th scope="col">文档入口</th>
              </tr>
            </thead>
            <tbody>
              {domain.tracks.map((track) => (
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
                        英文投稿稿
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => onOpenDoc('optics-synthesis-full', track.synthesisJumpPage)}
                      >
                        总括 p.{track.synthesisJumpPage}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
              本工作台按 Domain 注册表解耦设计，后续接入新课题（如精密控制、机器人、数值物理等）无需改动页面代码。
            </p>
          </div>
          <span className="status-tag status-tag--neutral">
            <Compass size={13} aria-hidden="true" />
            <span>模块化架构</span>
          </span>
        </div>

        <ol className="ext-steps">
          <li>
            <strong>放入新方向 PDF 原件：</strong>将新课题的总括报告与各篇投稿 PDF 放入{' '}
            <code className="inline-code">public/docs/&lt;domain-id&gt;/</code> 目录。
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
          <span>当前已挂载方向：OPT-01 衍射光学与精密干涉测量（3 论文方向 + 1 套总括报告，共 9 份 PDF）</span>
        </div>
      </section>
    </div>
  );
}
