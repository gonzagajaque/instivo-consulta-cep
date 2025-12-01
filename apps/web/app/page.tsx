'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { AddressForm } from './components/AddressForm';

const AddressListDynamic = dynamic<{ refreshTrigger?: number }>(
  () => import('./components/AddressList').then((mod) => ({ default: mod.AddressList })),
  {
    loading: () => (
      <div className="card p-6 sm:p-8">
        <p className="text-gray-500">Carregando...</p>
      </div>
    ),
    ssr: false,
  }
);

export default function Home() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSaveSuccess = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 sm:mb-8 lg:mb-12">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
                Buscador CEP
              </h1>
              <p className="text-xs sm:text-sm lg:text-base text-gray-600 mt-1">
                Cadastre seus endereços facilmente
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div className="order-2 lg:order-1">
            <AddressForm onSaveSuccess={handleSaveSuccess} />
          </div>
          <div className="order-1 lg:order-2">
            <AddressListDynamic refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </main>
  );
}

