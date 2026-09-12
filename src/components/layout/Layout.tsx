import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { MobileBottomNav } from './MobileBottomNav';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 antialiased selection:bg-emerald-500 selection:text-white transition-colors duration-200">
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 md:pb-8">
        <Outlet />
      </main>
      <footer className="hidden md:block border-t border-zinc-200 dark:border-zinc-800 py-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} HabitFlow — Build consistency, one day at a time.</p>
          <p className="flex items-center gap-1">
            <span>Powered by</span>
            <span className="font-medium text-zinc-600 dark:text-zinc-300">Firebase Firestore</span>
          </p>
        </div>
      </footer>
      <MobileBottomNav />
    </div>
  );
}
