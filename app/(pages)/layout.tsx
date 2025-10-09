'use client';

import { useState, useEffect } from 'react';
import { Footer } from '@/components/footer';
import { SiteHeader } from '@/components/site-header';
import { MobileNavBar } from '@/components/mobile-nav';
import { useIsMobile } from '@/hooks/use-mobile';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isMobile = useIsMobile();

  // [FIX START] State untuk mencegah hydration mismatch
  // Kita mulai dengan state `isClient: false`. Ini akan menjadi `true` hanya di browser.
  const [isClient, setIsClient] = useState(false);

  // useEffect hanya berjalan di sisi klien (browser), setelah render awal.
  useEffect(() => {
    setIsClient(true);
  }, []);
  // [FIX END]

  return (
    <div suppressHydrationWarning>
      <SiteHeader />

      {/* 
        [FIX] Terapkan padding bawah hanya jika kita sudah di klien DAN itu adalah perangkat seluler.
        Di server, `isClient` akan false, sehingga tidak ada kelas yang ditambahkan, memastikan kecocokan.
      */}
      <div className={isClient && isMobile ? 'pb-24' : ''}>{children}</div>

      {/* 
        [FIX] Tunda render Footer atau MobileNavBar sampai kita yakin berada di klien.
        Ini adalah perbaikan paling penting untuk mengatasi galat hidrasi.
        - Di server, `isClient` akan false, jadi tidak ada yang dirender di sini.
        - Di klien, setelah mount, `isClient` menjadi true, dan komponen yang benar akan ditampilkan.
      */}
      {isClient ? (
        isMobile ? (
          <MobileNavBar />
        ) : (
          <Footer />
        )
      ) : (
        // Render Footer di server sebagai default yang aman jika diperlukan untuk SEO,
        // lalu sembunyikan dengan CSS di mobile. Atau render null jika tidak masalah.
        // Untuk menghindari flicker, kita akan render footer dengan class untuk menyembunyikannya di mobile.
        <Footer />
      )}
    </div>
  );
}
