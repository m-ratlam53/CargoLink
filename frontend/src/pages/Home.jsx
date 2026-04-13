import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CargoLogo from '../components/CargoLogo';
import AppFooter from '../components/AppFooter';
import FlashBar from '../components/FlashBar';
import { IconBell, IconSettings, IconSun, IconMoon } from '../components/Icons';
import { useTheme } from '../context/ThemeContext';
import cargoLinkLogo from '../assets/cargolink_logo.png';

const Home = () => {
  const { token, role } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [banner, setBanner] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const dash =
    role === 'CUSTOMER' ? '/book' : role === 'DRIVER' ? '/driver' : role === 'ADMIN' ? '/admin' : '/book';

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950">
      <FlashBar message={banner} onDismiss={() => setBanner(null)} />
      
      {/* Navigation */}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-white/80 dark:bg-stone-900/80 backdrop-blur-md py-3 shadow-sm border-b border-stone-200/50 dark:border-stone-800/50' 
          : 'bg-transparent py-5'
      }`}>
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <CargoLogo to="/" />
            <div className="flex items-center gap-3">
              {token ? (
                <Link
                  to={dash}
                  className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all active:scale-95"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-full border border-stone-300 dark:border-stone-700 px-5 py-2.5 text-sm font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand/20 hover:bg-brand-dark transition-all active:scale-95"
                  >
                    Register
                  </Link>
                </>
              )}
              <div className="h-6 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block" />
              <button
                type="button"
                className="rounded-full p-2 text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                aria-label="Toggle Theme"
                onClick={toggleTheme}
              >
                {resolvedTheme === 'dark' ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-24 sm:pt-20 sm:pb-32 overflow-hidden">
        <div className="mx-auto max-w-[1100px] px-4 lg:px-8 flex flex-col md:flex-row items-center gap-12">
          {/* Left Column (50-55%) */}
          <div className="flex-1 md:basis-[55%] text-left">
            <span className="inline-flex items-center rounded-full bg-orange-50 dark:bg-orange-900/20 px-4 py-1.5 text-[11px] font-bold tracking-widest text-brand ring-1 ring-inset ring-brand/20 dark:ring-brand/40 uppercase">
              Next-Generation Logistics
            </span>
            <h1 className="mt-8 text-5xl font-extrabold tracking-tight text-navy dark:text-white sm:text-6xl lg:text-7xl !leading-[1.1]">
              Book local transport <br className="hidden lg:inline" />
              for your goods
            </h1>
            <p className="mt-8 text-lg leading-relaxed text-stone-600 dark:text-stone-400">
              CargoLink connects businesses with a verified fleet of local carriers. Map-based pickup, shared loads, and
              transparent pricing — orchestrated in one console.
            </p>
            
            <div className="mt-12 flex items-center gap-4">
              <div className="flex -space-x-3">
                {[
                  "https://images.unsplash.com/photo-1491528323818-fdd1faba65f8?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
                  "https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                ].map((url, i) => (
                  <img
                    key={i}
                    className="inline-block h-10 w-10 rounded-full ring-4 ring-stone-50 dark:ring-stone-950 object-cover"
                    src={url}
                    alt="Carrier"
                  />
                ))}
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white ring-4 ring-stone-50 dark:ring-stone-950">
                  +500
                </div>
              </div>
              <p className="text-sm font-medium text-stone-500 dark:text-stone-400">
                Verified carriers already on board
              </p>
            </div>
          </div>

          {/* Right Column (45-50%) */}
          <div className="flex-1 md:basis-[45%] relative animate-in fade-in slide-in-from-right-8 duration-1000">
            <div className="rounded-[2.5rem] bg-gradient-to-br from-stone-200/50 to-stone-100/30 dark:from-stone-800/50 dark:to-stone-900/30 p-4 sm:p-6 backdrop-blur-sm border border-white/20 dark:border-stone-800/50 shadow-2xl">
              <img
                src={cargoLinkLogo}
                alt="CargoLink Network"
                className="mx-auto h-auto w-full rounded-2xl object-cover shadow-sm"
              />
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-12 -right-12 h-64 w-64 bg-brand/5 rounded-full blur-3xl -z-10" />
            <div className="absolute -bottom-12 -left-12 h-64 w-64 bg-accent-teal/5 rounded-full blur-3xl -z-10" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 sm:py-32 bg-white dark:bg-stone-900/50 border-y border-stone-200/60 dark:border-stone-800/60">
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-navy dark:text-white sm:text-4xl">
              Precision logistics for modern commerce
            </h2>
            <p className="mt-4 text-lg text-stone-600 dark:text-stone-400">
              Everything you need to move goods across the city with confidence.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              {
                title: 'Map-based Pickup',
                desc: 'Drop pins on an interactive map with search-backed addresses. Precision at every step.',
                icon: '📍',
                accent: 'bg-orange-100 dark:bg-orange-900/30 text-brand'
              },
              {
                title: 'Shared Bookings',
                desc: 'Match with nearby loads and split cost automatically. Efficient, sustainable, and reliable.',
                icon: '🤝',
                accent: 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400',
                stats: ['-40% cost reduction', '98% load efficiency']
              },
              {
                title: 'Transparent Pricing',
                desc: 'Distance and weight based quotes before you confirm. No hidden fees, just pure data.',
                icon: '⚖️',
                accent: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
              }
            ].map((f) => (
              <div 
                key={f.title} 
                className="group relative flex flex-col rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div
                  className={`mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${f.accent} text-xl shadow-inner`}
                >
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-navy dark:text-white">{f.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-stone-600 dark:text-stone-400 flex-1">{f.desc}</p>
                
                {f.stats && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {f.stats.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center rounded-lg bg-stone-100 dark:bg-stone-800 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy dark:text-stone-300 ring-1 ring-stone-200/50 dark:ring-stone-700/50"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <AppFooter />
    </div>
  );
};

export default Home;
