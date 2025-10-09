'use client';

import Image from 'next/image';
import Link from 'next/link';
import * as React from 'react';
import { Image as ImageIcon, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import Loading from './loading-featured';
import { tmdb, TvSerie, TvSeriesListType } from '@/lib/tmdb';
import { ListResponse } from '@/lib/tmdb/utils/list-response';

type FeaturedTVProps = {
  featureType: TvSeriesListType;
};

export default function FeaturedTV({ featureType }: FeaturedTVProps) {
  // [MODIFIKASI 1] State untuk menyimpan SEMUA serial TV
  const [tvs, setTvs] = React.useState<TvSerie[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [initialLoad, setInitialLoad] = React.useState(true);

  // Efek untuk mengambil data
  React.useEffect(() => {
    const fetchData = async () => {
      if (currentPage === 1) {
        setInitialLoad(true);
      }
      setLoading(true);

      const data = await tmdb.tv.list({
        list: featureType,
        language: 'en-US',
        page: currentPage,
      });

      if (data && data.results) {
        // [MODIFIKASI 2] Tambahkan hasil baru ke daftar yang ada
        setTvs((prevTvs) => {
          const existingIds = new Set(prevTvs.map((t) => t.id));
          const newTvs = data.results.filter((t) => !existingIds.has(t.id));
          return [...prevTvs, ...newTvs];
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
      if (
        window.innerHeight + document.documentElement.scrollTop >=
          document.documentElement.offsetHeight - 500 &&
        !loading &&
        currentPage < totalPages
      ) {
        setCurrentPage((prevPage) => prevPage + 1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, currentPage, totalPages]);

  // [MODIFIKASI 3] Tampilkan skeleton hanya saat pemuatan awal
  if (initialLoad) {
    return <Loading />;
  }

  return (
    <main>
      <div className="flex items-center justify-between">
        {/* [MODIFIKASI 4] Mengubah grid layout */}
        <div className="grid w-full grid-cols-3 gap-x-4 gap-y-8 md:grid-cols-5">
          {/* Loop melalui state 'tvs' */}
          {tvs.map((item: TvSerie) => (
            <Link
              href={`/tv/${encodeURIComponent(item.id)}`}
              key={`${item.id}-${featureType}`}
              className="w-full cursor-pointer space-y-2"
              data-testid="tv-card"
            >
              {/* [MODIFIKASI 5] Mengubah aspek rasio dan sumber gambar */}
              <div className="bg-background/50 relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-md border shadow-sm">
                {item.poster_path ? (
                  <Image
                    fill
                    className="object-cover"
                    src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
                    alt={item.name || 'TV Series Poster'}
                    sizes="(max-width: 768px) 33vw, (max-width: 1200px) 20vw, 15vw"
                  />
                ) : (
                  <ImageIcon className="text-muted" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-1">
                  <span className="line-clamp-1">{item.name}</span>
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

      {/* [MODIFIKASI 6] Tampilkan indikator loading di bawah */}
      {loading && !initialLoad && (
        <div className="mt-8 flex w-full items-center justify-center">
          <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
        </div>
      )}

      {/* [MODIFIKASI 7] Hapus komponen Pagination */}
    </main>
  );
}
