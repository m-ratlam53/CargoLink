import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppFooter from '../components/AppFooter';
import CargoLogo from '../components/CargoLogo';
import ThemeToggle from '../components/ThemeToggle';
import cargoLinkLogo from '../assets/cargolink_logo.png';

const DASHBOARD = { CUSTOMER: '/book', DRIVER: '/driver', ADMIN: '/admin' };

const FEATURES = [
  {
    title: 'Pick places on a map',
    desc: 'Search for an address or drop a pin. We work out the distance and the right vehicle for the weight.'
  },
  {
    title: 'Know the price first',
    desc: 'The price depends on distance and weight, and you see it before you confirm. It never changes afterwards.'
  },
  {
    title: 'Share and save 20%',
    desc: 'Choose a shared booking and your goods can travel with other loads on the same route.'
  }
];

const Home = () => {
  const { token, role } = useAuth();
  const dashboard = token && DASHBOARD[role];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur dark:border-stone-800 dark:bg-stone-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <CargoLogo to="/" />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {dashboard ? (
              <Link to={dashboard} className="btn-primary">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary hidden sm:inline-flex">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <h1 className="font-display text-4xl font-bold leading-tight text-navy dark:text-white sm:text-5xl lg:text-6xl">
              Book local transport for your goods
            </h1>
            <p className="mt-6 max-w-lg text-lg text-stone-600 dark:text-stone-400">
              From a box of documents to a truckload of furniture. Set the route, see the price, and follow your shipment until
              it&apos;s delivered.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={dashboard || '/register'} className="btn-primary px-6 py-3">
                {dashboard ? 'Go to your dashboard' : 'Book a shipment'}
              </Link>
              {!dashboard && (
                <Link to="/register" className="btn-secondary px-6 py-3">
                  Drive with us
                </Link>
              )}
            </div>
          </div>
          <img src={cargoLinkLogo} alt="CargoLink" className="mx-auto w-full max-w-md rounded-3xl shadow-stitch" />
        </section>

        <section className="border-y border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3 lg:px-8 lg:py-20">
            {FEATURES.map((f) => (
              <div key={f.title}>
                <h2 className="font-display text-xl font-bold text-navy dark:text-white">{f.title}</h2>
                <p className="mt-2 text-stone-600 dark:text-stone-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
};

export default Home;
