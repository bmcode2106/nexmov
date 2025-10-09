'use client'; // Pastikan ini adalah Client Component

import { useState, useEffect } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { Clapperboard } from 'lucide-react';
import { CommandSearch } from './command-search';
import { usePathname } from 'next/navigation';

export function SiteHeader() {
  const isMobile = useIsMobile();
  const pathname = usePathname();

  // [FIX START] State untuk mencegah hydration mismatch
  // Kita mulai dengan state `isClient: false`. Ini akan menjadi `true` hanya di browser.
  const [isClient, setIsClient] = useState(false);

  // useEffect hanya berjalan di sisi klien (browser), setelah render awal.
  useEffect(() => {
    setIsClient(true);
  }, []);
  // [FIX END]

  const isSearchPage = pathname.includes('/search');

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        {/*
          [FIX] Gunakan `isClient` untuk render kondisional yang aman.
          - Jika belum di klien, render NULL agar server dan klien awal cocok.
          - Jika sudah di klien, jalankan logika `isMobile` Anda.
          Ini mencegah perbedaan render antara server (selalu desktop) dan klien (bisa mobile).
        */}
        {isClient ? (
          isMobile ? (
            <Clapperboard className="-ml-1" />
          ) : (
            <SidebarTrigger className="-ml-1" />
          )
        ) : (
          // Render placeholder atau null untuk memastikan server dan client cocok pada render pertama
          <div className="w-[28px]" />
        )}
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <div className="w-96 justify-start">
          {/*
            [FIX] Terapkan pola yang sama di sini.
          */}
          {isClient ? (
            isMobile || isSearchPage ? (
              <h1 className="text-base font-medium">NEXMOV</h1>
            ) : (
              <CommandSearch />
            )
          ) : (
            // Render placeholder yang cocok dengan tinggi CommandSearch atau null
            <div className="h-9 w-full" /> // Sesuaikan tinggi ini jika perlu
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
