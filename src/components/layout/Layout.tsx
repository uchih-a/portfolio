import { Outlet } from 'react-router-dom';
import { LightboxProvider } from '../ui/lightbox/LightboxProvider';
import Footer from './Footer';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg font-sans text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-widest focus:text-bg"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {/* One lightbox provider for the whole app (project tiles +
            the Services Duka screenshots zoom through it). */}
        <LightboxProvider>
          <Outlet />
        </LightboxProvider>
      </main>
      <Footer />
    </div>
  );
}
