import { useEffect } from 'react';
import { RouterProvider, useRouter } from './lib/router';
import { loadOrders } from './lib/storage';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileStickyBar } from './components/MobileStickyBar';
import { HomePage } from './pages/HomePage';
import { DemoPage } from './pages/DemoPage';
import { TrackPage } from './pages/TrackPage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const { pathname } = useRouter();

  // Seed realistic Pakistani demo orders once on initial visit if localStorage is empty.
  useEffect(() => {
    loadOrders();
  }, []);

  let page = <HomePage />;
  if (pathname === '/demo') page = <DemoPage />;
  else if (pathname === '/track') page = <TrackPage />;
  else if (pathname === '/admin') page = <AdminPage />;

  return (
    <div className="flex min-h-screen flex-col bg-[#060A13] text-slate-100">
      <Navbar />
      <main className="flex-1">{page}</main>
      <Footer />
      <MobileStickyBar />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
