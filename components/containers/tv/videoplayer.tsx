'use client';

import * as React from 'react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Download } from 'lucide-react';
import Link from 'next/link';
import { Episode, Season, tmdb } from '@/lib/tmdb';

// [BARU] Menentukan tipe untuk kunci sumber video
type VideoSourceKey = 'vidplus' | 'autoembed' | 'vidify';

export default function VideoPlayer({ id }: { id: string }) {
  const [seasons, setSeasons] = React.useState<Season[]>([]);
  const [episodes, setEpisodes] = React.useState<Episode[]>([]);
  const [season, setSeason] = React.useState('1');
  const [episode, setEpisode] = React.useState('1');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // [BARU] State untuk mengelola sumber video yang dipilih
  const [selectedSource, setSelectedSource] = React.useState<VideoSourceKey>('vidplus');
  const [iframeLoading, setIframeLoading] = React.useState(false);

  // --- Logika Fetching Season dan Episode (Tidak Diubah) ---
  const fetchEpisodes = React.useCallback(
    async (seasonNumber: number) => {
      // Tidak perlu set isLoading utama di sini
      try {
        const seasonDetails = await tmdb.season.details(Number(id), seasonNumber, 'en-US');
        setEpisodes(seasonDetails.episodes || []);
        if (seasonDetails.episodes.length > 0) {
          setEpisode(seasonDetails.episodes[0].episode_number.toString());
        }
      } catch (error: unknown) {
        console.error('Error fetching episodes:', error);
        setError(error instanceof Error ? error.message : String(error));
      }
    },
    [id],
  );

  const fetchSeasons = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const series = await tmdb.tv.details(Number(id), 'en-US');
      const relevantSeasons = series.seasons.filter((s) => s.season_number > 0);
      setSeasons(relevantSeasons || []);
      if (relevantSeasons.length > 0) {
        const initialSeason = relevantSeasons[0].season_number.toString();
        setSeason(initialSeason);
        // Langsung fetch episode untuk season pertama
        await fetchEpisodes(Number(initialSeason));
      }
    } catch (error: unknown) {
      console.error('Error fetching seasons:', error);
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  }, [id, fetchEpisodes]);

  React.useEffect(() => {
    fetchSeasons();
  }, [fetchSeasons]);

  React.useEffect(() => {
    if (season) {
      fetchEpisodes(Number(season));
    }
  }, [season, fetchEpisodes]);
  // --- Akhir Logika Fetching ---

  // [BARU] Menyiapkan parameter kustomisasi
  const vidplusParams = new URLSearchParams({
    autoplay: 'true',
    autonext: 'true',
    nextbutton: 'true',
    poster: 'true',
    title: 'true',
    watchparty: 'false',
    chromecast: 'true',
    episodelist: 'true',
    servericon: 'true',
    setting: 'true',
    pip: 'true',
    primarycolor: '6C63FF',
    secondarycolor: '9F9BFF',
    iconcolor: 'FFFFFF',
    font: 'Roboto',
    fontcolor: 'FFFFFF',
    fontsize: '20',
    opacity: '0.5',
  }).toString();

  const vidifyParams = new URLSearchParams({
    autoplay: 'false',
    poster: 'true',
    chromecast: 'true',
    servericon: 'true',
    setting: 'true',
    pip: 'true',
    font: 'Roboto',
    fontcolor: '6f63ff',
    fontsize: '20',
    opacity: '0.5',
    primarycolor: '3b82f6',
    secondarycolor: '1f2937',
    iconcolor: 'ffffff',
  }).toString();

  // [BARU] Objek sumber video dinamis yang bergantung pada season dan episode
  const videoSources: Record<VideoSourceKey, string> = {
    vidplus: `https://player.vidplus.to/embed/tv/${id}/${season}/${episode}?${vidplusParams}`,
    autoembed: `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}`,
    vidify: `https://player.vidify.top/embed/tv/${id}/${season}/${episode}?${vidifyParams}`,
  };

  const handleSourceChange = (value: VideoSourceKey) => {
    setIframeLoading(true);
    setTimeout(() => {
      setSelectedSource(value);
      setIframeLoading(false);
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl py-8">
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }
  if (error) {
    return <div className="py-8 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="py-8">
      <div className="pb-4">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {/* Dropdown Season & Episode (Tidak Diubah) */}
            <Select
              value={season}
              onValueChange={(e) => setSeason(e)}
              disabled={seasons.length === 0}
            >
              <SelectTrigger className="w-[180px] rounded-md">
                <SelectValue placeholder="Select Season" />
              </SelectTrigger>
              <SelectContent>
                {seasons.map((s) => (
                  <SelectItem key={s.id} value={s.season_number.toString()}>
                    Season {s.season_number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={episode}
              onValueChange={(e) => setEpisode(e)}
              disabled={episodes.length === 0}
            >
              <SelectTrigger className="w-[180px] rounded-md">
                <SelectValue placeholder="Select Episode" />
              </SelectTrigger>
              <SelectContent>
                {episodes.map((ep) => (
                  <SelectItem key={ep.id} value={ep.episode_number.toString()}>
                    Episode {ep.episode_number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* [BARU] Dropdown Pemilihan Server */}
          <div className="flex flex-col items-center gap-2">
            <Select onValueChange={handleSourceChange} value={selectedSource}>
              <SelectTrigger className="w-[280px] rounded-md">
                <SelectValue placeholder="Select a Server" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vidplus">NexMov Server 1</SelectItem>
                <SelectItem value="autoembed">NexMov Server 2</SelectItem>
                <SelectItem value="vidify">NexMov Server 3</SelectItem>
              </SelectContent>
            </Select>
            <Link href={`https://dl.vidsrc.vip/tv/${id}/${season}/${episode}`}>
              <Badge variant="outline" className="cursor-pointer whitespace-nowrap">
                <Download className="mr-1.5" size={12} />
                Download S{season} E{episode}
              </Badge>
            </Link>
          </div>
        </div>
      </div>

      {/* [BARU] Iframe tunggal yang dinamis */}
      <div className="mx-auto max-w-5xl px-4 pt-6">
        {iframeLoading ? (
          <Skeleton className="h-[500px] w-full" />
        ) : (
          <iframe
            key={selectedSource} // Menambahkan key agar iframe me-remount saat sumber berubah
            src={videoSources[selectedSource]}
            title="Video Player"
            referrerPolicy="origin"
            allowFullScreen
            width="100%"
            height="650"
            scrolling="no"
          ></iframe>
        )}
      </div>

      {/* [DIHAPUS] Seluruh blok <Tabs> yang lama telah dihapus */}
    </div>
  );
}
