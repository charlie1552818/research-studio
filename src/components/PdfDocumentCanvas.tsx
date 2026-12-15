import { useEffect, useRef, useState } from 'react';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  clearEncryptedCacheForUrl,
  createDecryptedPdfBlobUrl,
  fetchAndDecryptPdf,
  onVaultLock,
  revokeDecryptedPdfBlobUrl,
} from '../utils/cryptoVault';
import type { VaultLoadProgress } from '../utils/cryptoVault';

type PdfJsModule = typeof import('pdfjs-dist');
type PdfDocProxy = Awaited<ReturnType<PdfJsModule['getDocument']>['promise']>;
type PdfWorkerInstance = InstanceType<PdfJsModule['PDFWorker']>;

let pdfjsPromise: Promise<PdfJsModule> | null = null;
let sharedWorker: PdfWorkerInstance | null = null;

interface DocEntry {
  promise: Promise<PdfDocProxy>;
  progress: VaultLoadProgress;
  listeners: Set<(p: VaultLoadProgress) => void>;
}

const docCache = new Map<string, DocEntry>();

// Clear parsed in-memory PDFs immediately whenever the user locks the workbench
onVaultLock(() => {
  docCache.forEach((entry) => {
    entry.promise
      .then((doc) => doc.cleanup())
      .catch(() => {});
  });
  docCache.clear();
});

async function getPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      return mod;
    });
  }
  return pdfjsPromise;
}

function getSharedWorker(pdfjs: PdfJsModule): PdfWorkerInstance {
  if (!sharedWorker || sharedWorker.destroyed) {
    sharedWorker = new pdfjs.PDFWorker();
  }
  return sharedWorker;
}

function formatMb(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${mb.toFixed(1)} MB` : `${mb.toFixed(2)} MB`;
}

function emitProgress(entry: DocEntry, next: VaultLoadProgress) {
  entry.progress = next;
  entry.listeners.forEach((fn) => fn(next));
}

function acquirePdfDocEntry(encUrl: string): DocEntry {
  const existing = docCache.get(encUrl);
  if (existing) return existing;

  const entry: DocEntry = {
    progress: { phase: 'engine', loaded: 0, total: 0 },
    listeners: new Set(),
    promise: Promise.resolve(null as unknown as PdfDocProxy),
  };

  entry.promise = (async () => {
    const [pdfjs, plainBytes] = await Promise.all([
      getPdfJs(),
      fetchAndDecryptPdf(encUrl, (p) => emitProgress(entry, p)),
    ]);
    emitProgress(entry, {
      phase: 'parsing',
      loaded: plainBytes.byteLength,
      total: plainBytes.byteLength,
    });
    const worker = getSharedWorker(pdfjs);
    const task = pdfjs.getDocument({
      data: plainBytes,
      worker,
      cMapUrl: './pdfjs-cmaps/',
      cMapPacked: true,
      standardFontDataUrl: './pdfjs-standard-fonts/',
      wasmUrl: './pdfjs-wasm/',
      useWasm: true,
    });
    return await task.promise;
  })();

  entry.promise.catch(() => {
    if (docCache.get(encUrl) === entry) {
      docCache.delete(encUrl);
    }
  });

  docCache.set(encUrl, entry);
  return entry;
}

interface PdfDocumentCanvasProps {
  pdfUrl: string;
  pageNum: number;
  zoom: number;
  docTitle: string;
  nativeFallback: boolean;
  onToggleNative: (next: boolean) => void;
  onOpenNewTab: () => void;
  onLoadedPageCount?: (count: number) => void;
}

export function PdfDocumentCanvas({
  pdfUrl,
  pageNum,
  zoom,
  docTitle,
  nativeFallback,
  onToggleNative,
  onOpenNewTab,
  onLoadedPageCount,
}: PdfDocumentCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderedDocRef = useRef<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [progress, setProgress] = useState<VaultLoadProgress>({
    phase: 'engine',
    loaded: 0,
    total: 0,
  });
  const [reloadNonce, setReloadNonce] = useState(0);
  const [slowHint, setSlowHint] = useState(false);
  const [nativeBlobUrl, setNativeBlobUrl] = useState<string | null>(null);
  const [nativeError, setNativeError] = useState<string | null>(null);
  const [stageWidth, setStageWidth] = useState<number>(0);
  const [dpr, setDpr] = useState<number>(() =>
    typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
  );

  // Track stage container width (window resize + sidebar collapse/expand)
  useEffect(() => {
    if (nativeFallback) return;
    const wrap = wrapRef.current;
    if (!wrap) return;

    const measureInnerWidth = () => {
      const styles = window.getComputedStyle(wrap);
      const padX =
        (Number.parseFloat(styles.paddingLeft) || 0) +
        (Number.parseFloat(styles.paddingRight) || 0);
      return Math.max(300, Math.floor(wrap.clientWidth - padX - 4));
    };

    const initialW = measureInnerWidth();
    setStageWidth((prev) => (Math.abs(initialW - prev) >= 4 ? initialW : prev));

    let debounceTimer: number | null = null;
    const observer = new ResizeObserver(() => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        const nextW = measureInnerWidth();
        setStageWidth((prev) => (Math.abs(nextW - prev) >= 4 ? nextW : prev));
      }, 90);
    });
    observer.observe(wrap);

    return () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      observer.disconnect();
    };
  }, [nativeFallback]);

  // Track display DPR changes (browser zoom or moving window across monitors)
  useEffect(() => {
    const syncDpr = () => {
      const next = window.devicePixelRatio || 1;
      setDpr((prev) => (Math.abs(next - prev) > 0.01 ? next : prev));
    };

    const mq = window.matchMedia(`(resolution: ${dpr}dppx)`);
    mq.addEventListener('change', syncDpr);
    window.addEventListener('resize', syncDpr);

    return () => {
      mq.removeEventListener('change', syncDpr);
      window.removeEventListener('resize', syncDpr);
    };
  }, [dpr]);

  // Decrypt to an ephemeral local Blob URL only when native browser preview is toggled on
  useEffect(() => {
    if (!nativeFallback) {
      setNativeBlobUrl(null);
      setNativeError(null);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;
    setNativeBlobUrl(null);
    setNativeError(null);

    createDecryptedPdfBlobUrl(pdfUrl)
      .then((blobUrl) => {
        if (cancelled) {
          revokeDecryptedPdfBlobUrl(blobUrl);
          return;
        }
        createdUrl = blobUrl;
        setNativeBlobUrl(blobUrl);
      })
      .catch((err) => {
        if (!cancelled) {
          setNativeError(err instanceof Error ? err.message : '原生预览解密失败');
        }
      });

    return () => {
      cancelled = true;
      if (createdUrl) revokeDecryptedPdfBlobUrl(createdUrl);
    };
  }, [nativeFallback, pdfUrl, reloadNonce]);

  useEffect(() => {
    if (nativeFallback) return;

    let cancelled = false;
    let activeRenderTask: { cancel: () => void; promise: Promise<void> } | null = null;
    let scratchCanvas: HTMLCanvasElement | null = null;
    let unsubProgress: (() => void) | null = null;
    let overlayTimer: number | null = null;

    const isSameRenderedDoc = renderedDocRef.current === pdfUrl && docCache.has(pdfUrl);
    if (!isSameRenderedDoc) {
      setStatus('loading');
    } else {
      overlayTimer = window.setTimeout(() => {
        if (!cancelled) setStatus('loading');
      }, 360);
    }
    setErrorMsg('');
    setSlowHint(false);

    const slowTimer = window.setTimeout(() => {
      if (!cancelled) setSlowHint(true);
    }, 3200);

    (async () => {
      try {
        const entry = acquirePdfDocEntry(pdfUrl);
        setProgress(entry.progress);
        const onProg = (p: VaultLoadProgress) => {
          if (!cancelled) setProgress(p);
        };
        entry.listeners.add(onProg);
        unsubProgress = () => entry.listeners.delete(onProg);

        const doc = await entry.promise;
        if (cancelled) return;

        onLoadedPageCount?.(doc.numPages);
        setProgress((prev) => ({ ...prev, phase: 'rendering' }));

        const safePage = Math.max(1, Math.min(doc.numPages, pageNum));
        const page = await doc.getPage(safePage);
        if (cancelled) return;

        const canvas = canvasRef.current;
        const wrap = wrapRef.current;
        if (!canvas || !wrap) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const styles = window.getComputedStyle(wrap);
        const padX =
          (Number.parseFloat(styles.paddingLeft) || 0) +
          (Number.parseFloat(styles.paddingRight) || 0);
        const availableW =
          stageWidth > 0 ? stageWidth : Math.max(300, Math.floor(wrap.clientWidth - padX - 4));
        const baseDisplayW = Math.min(availableW, 1080);
        const fitScale = (baseDisplayW / baseViewport.width) * zoom;
        const viewport = page.getViewport({ scale: fitScale });

        // Snap CSS dimensions to exact physical device-pixel boundaries (eliminates 125%/150% fractional blur)
        const safeDpr = Math.max(1, dpr);
        const cssW = Math.round(viewport.width * safeDpr) / safeDpr;
        const cssH = Math.round(viewport.height * safeDpr) / safeDpr;

        // Crisp adaptive supersampling:
        // 1x desktop -> 3x integer supersampling; Windows 1.25x/1.5x -> 2x physical; Retina 2x+ -> up to 3.5x
        const desiredScale =
          safeDpr <= 1.05
            ? 3
            : safeDpr < 2
              ? safeDpr * 2
              : Math.min(safeDpr * 1.5, 3.5);

        const maxSide = 5400;
        const maxPixels = 16_777_216;
        const sideCap = maxSide / Math.max(cssW, cssH, 1);
        const areaCap = Math.sqrt(maxPixels / Math.max(cssW * cssH, 1));
        const outputScale = Math.max(1, Math.min(desiredScale, sideCap, areaCap));

        const backingW = Math.max(1, Math.round(cssW * outputScale));
        const backingH = Math.max(1, Math.round(cssH * outputScale));
        const transform = [
          backingW / viewport.width,
          0,
          0,
          backingH / viewport.height,
          0,
          0,
        ];

        // Render offscreen then atomically swap to avoid blank flashes on zoom/resize/page turns
        const scratch = document.createElement('canvas');
        scratch.width = backingW;
        scratch.height = backingH;
        scratchCanvas = scratch;
        const scratchCtx = scratch.getContext('2d', { alpha: false });
        if (!scratchCtx) return;

        const task = page.render({
          canvas: scratch,
          canvasContext: scratchCtx,
          viewport,
          transform,
          background: 'rgb(255, 255, 255)',
        });
        activeRenderTask = task;
        await task.promise;
        if (cancelled) return;

        canvas.width = backingW;
        canvas.height = backingH;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;
        ctx.drawImage(scratch, 0, 0);

        renderedDocRef.current = pdfUrl;
        if (!cancelled) {
          setStatus('ready');
        }
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : '页面渲染失败';
        if (msg.toLowerCase().includes('cancel')) return;
        setErrorMsg(msg);
        setStatus('error');
      } finally {
        if (overlayTimer !== null) window.clearTimeout(overlayTimer);
        window.clearTimeout(slowTimer);
        if (unsubProgress) unsubProgress();
        if (scratchCanvas) {
          scratchCanvas.width = 0;
          scratchCanvas.height = 0;
          scratchCanvas = null;
        }
      }
    })();

    return () => {
      cancelled = true;
      if (overlayTimer !== null) window.clearTimeout(overlayTimer);
      window.clearTimeout(slowTimer);
      if (unsubProgress) unsubProgress();
      if (activeRenderTask) {
        try {
          activeRenderTask.cancel();
        } catch {
          // Ignore cancel error
        }
      }
      if (scratchCanvas) {
        scratchCanvas.width = 0;
        scratchCanvas.height = 0;
        scratchCanvas = null;
      }
    };
  }, [pdfUrl, pageNum, zoom, stageWidth, dpr, reloadNonce, nativeFallback, onLoadedPageCount]);

  const handleRetry = () => {
    docCache.delete(pdfUrl);
    void clearEncryptedCacheForUrl(pdfUrl);
    onToggleNative(false);
    setReloadNonce((n) => n + 1);
  };

  if (nativeFallback) {
    return (
      <div className="pdf-stage pdf-stage--native">
        <div className="pdf-native-strip">
          <span>浏览器原生 PDF 预览（已于本地内存解密，第 {pageNum} 页）</span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onToggleNative(false)}
          >
            切回高清画布模式
          </button>
        </div>
        {nativeError ? (
          <div className="pdf-error-box" role="alert">
            <p className="pdf-error-title">{nativeError}</p>
            <button type="button" className="btn btn--primary btn--sm" onClick={handleRetry}>
              重试解密
            </button>
          </div>
        ) : nativeBlobUrl ? (
          <iframe
            key={`${nativeBlobUrl}#${pageNum}`}
            title={`${docTitle} 第 ${pageNum} 页原生预览`}
            className="pdf-native-iframe"
            src={`${nativeBlobUrl}#page=${pageNum}&view=FitH`}
          />
        ) : (
          <div className="pdf-overlay">
            <div className="pdf-load-box" role="status" aria-live="polite">
              <div className="pdf-load-head">
                <span className="pdf-load-title">正在解密并准备原生预览…</span>
              </div>
              <div className="pdf-load-track" aria-hidden="true">
                <div className="pdf-load-fill pdf-load-fill--indeterminate" />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const pct =
    progress.phase === 'decrypting' ||
    progress.phase === 'parsing' ||
    progress.phase === 'rendering'
      ? 100
      : progress.total > 0
        ? Math.min(99, Math.round((progress.loaded / progress.total) * 100))
        : null;

  const statusLabel =
    progress.phase === 'rendering'
      ? `正在渲染第 ${pageNum} 页…`
      : progress.phase === 'parsing'
        ? `解密完成，准备渲染第 ${pageNum} 页…`
        : progress.phase === 'decrypting'
          ? '正在本地内存解密 AES-256-GCM 密文…'
          : progress.phase === 'cache'
            ? '正在读取本地密文缓存…'
            : progress.phase === 'downloading'
              ? progress.total > 0
                ? `正在加载加密文档（${formatMb(progress.loaded)} / ${formatMb(progress.total)}）`
                : progress.loaded > 0
                  ? `正在加载加密文档（已接收 ${formatMb(progress.loaded)}）…`
                  : '正在连接加密文档…'
              : '正在初始化渲染引擎…';

  return (
    <div
      ref={wrapRef}
      aria-busy={status === 'loading' ? 'true' : undefined}
      className={zoom > 1 ? 'pdf-stage pdf-stage--zoomed' : 'pdf-stage'}
    >
      {status === 'loading' && (
        <div className="pdf-overlay">
          <div className="pdf-load-box" role="status" aria-live="polite">
            <div className="pdf-load-head">
              <span className="pdf-load-title">{statusLabel}</span>
              {pct !== null && <span className="num pdf-load-pct">{pct}%</span>}
            </div>
            <div className="pdf-load-track" aria-hidden="true">
              <div
                className={
                  pct !== null ? 'pdf-load-fill' : 'pdf-load-fill pdf-load-fill--indeterminate'
                }
                style={
                  pct !== null
                    ? { transform: `scaleX(${Math.max(0.06, pct / 100)})` }
                    : undefined
                }
              />
            </div>
            <p className="pdf-load-hint">
              {slowHint
                ? '首次打开大体积报告需缓存密文并在本地内存解密，之后翻页与重开均为毫秒级。也可切换原生预览：'
                : '本地仅缓存密文，解密全程在浏览器内存中完成。'}
            </p>
            {slowHint && (
              <div className="pdf-load-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => onToggleNative(true)}
                >
                  切至浏览器原生预览
                </button>
                <button type="button" className="btn btn--quiet btn--sm" onClick={handleRetry}>
                  重试加载
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {status === 'error' && (
        <div className="pdf-error-box" role="alert">
          <p className="pdf-error-title">PDF 解密或渲染失败：{errorMsg}</p>
          <p className="pdf-error-desc">
            可能是网络波动或密钥会话已过期，可重试加载或改用原生 PDF 预览。
          </p>
          <div className="pdf-load-actions">
            <button type="button" className="btn btn--primary btn--sm" onClick={handleRetry}>
              重试渲染
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => onToggleNative(true)}
            >
              改用浏览器原生预览
            </button>
            <button type="button" className="btn btn--quiet btn--sm" onClick={onOpenNewTab}>
              解密后新标签打开
            </button>
          </div>
        </div>
      )}
      <div className="pdf-page-frame">
        <canvas
          ref={canvasRef}
          aria-label={`${docTitle} 第 ${pageNum} 页`}
          className={status === 'ready' ? 'pdf-canvas' : 'pdf-canvas pdf-canvas--loading'}
        />
      </div>
    </div>
  );
}
