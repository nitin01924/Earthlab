import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage';
import { ExplorePage } from '@/pages/ExplorePage';
import { LearnPage } from '@/pages/LearnPage';
import { AboutPage } from '@/pages/AboutPage';

// Lazy-load the heavy 3D Seasons Simulator route so initial landing loads stay fast
const SeasonsPage = lazy(() =>
  import('@/pages/SeasonsPage').then((m) => ({ default: m.SeasonsPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-svh flex flex-col items-center justify-center gap-3 bg-[#050914] text-[#A4B1C2]">
      <div className="w-8 h-8 rounded-full border-2 border-[#55B9F5]/30 border-t-[#55B9F5] animate-spin" />
      <span className="text-xs font-mono tracking-wide">Loading EarthLab module…</span>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/explore',
    element: <ExplorePage />,
  },
  {
    path: '/explore/seasons',
    element: (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeasonsPage />
      </Suspense>
    ),
  },
  {
    path: '/learn',
    element: <LearnPage />,
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '*',
    element: <HomePage />,
  },
]);
