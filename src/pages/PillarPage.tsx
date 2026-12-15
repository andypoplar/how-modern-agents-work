import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TheaterShell } from '@/components/theater/TheaterShell';
import {
  getCachedTheaterBySlug,
  hasPillarSlug,
  loadTheaterBySlug,
} from '@/theaters/registry';
import type { TheaterModule } from '@/types/theater';

export function PillarPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const exists = hasPillarSlug(slug);
  const cached = exists ? getCachedTheaterBySlug(slug) : undefined;

  const [loaded, setLoaded] = useState<{ slug: string; module: TheaterModule } | null>(
    cached ? { slug, module: cached } : null,
  );
  const [errorSlug, setErrorSlug] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const activeModule = cached ?? (loaded?.slug === slug ? loaded.module : undefined);
  const hasError = errorSlug === slug && !activeModule;

  useEffect(() => {
    if (!exists || activeModule) return;

    let cancelled = false;
    setErrorSlug(null);

    loadTheaterBySlug(slug)
      .then((mod) => {
        if (cancelled) return;
        if (mod) {
          setLoaded({ slug, module: mod });
        } else {
          setErrorSlug(slug);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorSlug(slug);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, exists, activeModule, retryToken]);

  if (!exists) {
    return (
      <div
        className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6"
        style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
      >
        <h1 className="text-xl font-bold">未找到该架构模块</h1>
        <Link
          to="/"
          className="rounded-full px-4 py-2 text-sm font-medium"
          style={{
            backgroundColor: 'var(--color-btn-primary-bg)',
            color: 'var(--color-btn-primary-text)',
          }}
        >
          返回首页
        </Link>
      </div>
    );
  }

  if (hasError) {
    return (
      <div
        className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6"
        style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-primary)' }}
      >
        <h1 className="text-lg font-bold">模块资源加载失败</h1>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          请检查网络连接后重试。
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRetryToken((n) => n + 1)}
            className="rounded-full px-4 py-2 text-sm font-medium"
            style={{
              backgroundColor: 'var(--color-btn-primary-bg)',
              color: 'var(--color-btn-primary-text)',
            }}
          >
            重新加载
          </button>
          <Link
            to="/"
            className="rounded-full px-4 py-2 text-sm font-medium"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              color: 'var(--color-text-secondary)',
            }}
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  if (!activeModule) {
    return (
      <div
        className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6"
        style={{ backgroundColor: 'var(--color-bg-canvas)', color: 'var(--color-text-secondary)' }}
      >
        <div
          className="h-8 w-8 animate-spin rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg 260deg, var(--color-text-primary) 260deg 360deg)',
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 0)',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 0)',
          }}
          aria-hidden="true"
        />
        <span className="text-xs font-medium">正在加载交互图解模块…</span>
      </div>
    );
  }

  return <TheaterShell module={activeModule} />;
}
