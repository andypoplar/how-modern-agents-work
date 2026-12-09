import { Link, useParams } from 'react-router-dom';
import { TheaterShell } from '@/components/theater/TheaterShell';
import { getTheaterBySlug } from '@/theaters/registry';

export function PillarPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const module = getTheaterBySlug(slug);

  if (!module) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6">
        <h1 className="text-xl font-bold">未找到该架构柱子剧场</h1>
        <Link
          to="/"
          className="rounded-lg px-4 py-2 text-sm font-medium text-white"
          style={{ backgroundColor: 'var(--color-signal)' }}
        >
          返回剧场大厅
        </Link>
      </div>
    );
  }

  return <TheaterShell module={module} />;
}
