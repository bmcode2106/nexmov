'use client';

import Image from 'next/image';
import Link from 'next/link';
import * as React from 'react';
import { Image as ImageIcon, Loader2 } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Movie, MovieListType, tmdb } from '@/lib/tmdb';
import { ListResponse } from '@/lib/tmdb/utils/list-response';
import Loading from './loading-featured';

type MovieListProps = {
  featureType: MovieListType;
};

export default function FeaturedMovies({ featureType }: MovieListProps) {
  // [MODIFIKASI 1] State untuk menyimpan SEMUA film, bukan hanya satu halaman
  const [movies, setMovies] = React.useState<Movie[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [initialLoad, setInitialLoad] = React.useState(true);

  // Efek ini mengambil data saat halaman atau featureType berubah
  React.useEffect(() => {
    const fetchData = async () => {
      // Hanya tampilkan skeleton loading untuk pemuatan pertama
      if (currentPage === 1) {
        setInitialLoad(true);
      }
      setLoading(true);

      const data = await tmdb.movies.list({
        list: featureType,
        language: 'en-US',
        page: currentPage,
      });

      if (data && data.results) {
        // [MODIFIKASI 2] Tambahkan hasil baru ke daftar yang sudah ada, jangan diganti
        setMovies((prevMovies) => {
          // Hindari duplikasi jika data yang sama ter-fetch ulang
          const existingIds = new Set(prevMovies.map((m) => m.id));
          const newMovies = data.results.filter((m) => !existingIds.has(m.id));
          return [...prevMovies, ...newMovies];
        });
        setTotalPages(data.total_pages);
      }
      setLoading(false);
      setInitialLoad(false);
    };

    fetchData();
  }, [featureType, currentPage]);

  // [BARU] Efek untuk mendeteksi scroll ke bawah
  React.useEffect(() => {
    const handleScroll = () => {
      // Cek jika pengguna sudah scroll mendekati bawah, tidak sedang loading, dan masih ada halaman berikutnya
      if (
        window.innerHeight + document.documentElement.scrollTop >=
          document.documentElement.offsetHeight - 500 &&
        !loading &&
        currentPage < totalPages
      ) {
        // Naikkan nomor halaman untuk memicu useEffect di atas
        setCurrentPage((prevPage) => prevPage + 1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    // Cleanup: hapus event listener saat komponen di-unmount
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, currentPage, totalPages]); // Jalankan ulang efek ini jika state ini berubah

  // [MODIFIKASI 3] Tampilkan skeleton hanya saat pemuatan awal
  if (initialLoad) {
    return <Loading />;
  }

  return (
    <main>
      <div className="flex items-center justify-between">
        <div className="grid w-full grid-cols-3 gap-x-4 gap-y-8 md:grid-cols-5">
          {/* [MODIFIKASI 4] Loop melalui state 'movies' yang berisi semua data */}
          {movies.map((item: Movie) => (
            <Link
              href={`/movie/${encodeURIComponent(item.id)}`}
              key={`${item.id}-${featureType}`}
              className="w-full cursor-pointer space-y-2"
              data-testid="movie-card"
            >
              <div className="bg-background/50 relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-md border shadow-sm">
                {item.poster_path ? (
                  <Image
                    fill
                    className="object-cover"
                    src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                    alt={item.title || 'Movie Poster'}
                    sizes="(max-width: 768px) 33vw, (max-width: 1200px) 20vw, 15vw"
                  />
                ) : (
                  <ImageIcon className="text-muted" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-1">
                  <span className="line-clamp-1">{item.title}</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Badge variant="outline">
                          {item.vote_average ? item.vote_average.toFixed(1) : '?'}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{item.vote_count} votes</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* [MODIFIKASI 5] Tampilkan indikator loading di bawah saat mengambil data baru */}
      {loading && !initialLoad && (
        <div className="mt-8 flex w-full items-center justify-center">
          <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
        </div>
      )}

      {/* [MODIFIKASI 6] Hapus seluruh komponen Pagination */}
    </main>
  );
}
