'use client';
import { useState } from 'react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Download } from 'lucide-react';

// [MODIFIKASI] Memperbarui tipe untuk sumber yang baru
type VideoSourceKey =
  /*
  | 'default'
  | 'vidora'
  | 'embedsu'
  | 'autoembed'
  | 'vidsrc'
  | 'superembed'
  | 'twoembed'
  | 'vidlink'
  | 'videasy'
  | 'onemovies'
  | 'vidzee'
  | 'vidzee4k'
  */
  'vidplus' | 'autoembed' | 'vidify';

export default function VideoPlayer({ id }: any) {
  // [MODIFIKASI] Mengubah sumber default menjadi 'vidplus'
  const [selectedSource, setSelectedSource] = useState<VideoSourceKey>('vidplus');
  const [loading, setLoading] = useState(false);

  // [MODIFIKASI] Menambahkan URL kustomisasi untuk sumber baru
  const vidplusParams = new URLSearchParams({
    autoplay: 'true',
    poster: 'true',
    title: 'true',
    watchparty: 'false',
    chromecast: 'true',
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
    autoplay: 'true',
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

  const videoSources: Record<VideoSourceKey, string> = {
    // [MODIFIKASI] Sumber baru ditambahkan di sini
    vidplus: `https://player.vidplus.to/embed/movie/${id}?${vidplusParams}`,
    autoembed: `https://player.autoembed.cc/embed/movie/${id}`,
    vidify: `https://player.vidify.top/embed/movie/${id}?${vidifyParams}`,

    /*
    // [MODIFIKASI] Sumber lama dikomentari agar tidak aktif
    default: `https://flix.1ani.me/embed/tmdb-movie-${id}`,
    vidora: `https://vidora.su/movie/${id}?colour=141414&autoplay=true&autonextepisode=true&backbutton=https%3A%2F%2FNEXMOV.pro%2F&pausescreen=true&logo=https%3A%2F%2FNEXMOV.pro%2Fandroid-chrome-192x192.png`,
    embedsu: `https://embed.su/embed/movie/${id}`,
    // autoembed: `https://player.autoembed.cc/embed/movie/${id}`,
    vidsrc: `https://vidsrc.in/embed/movie/${id}`,
    superembed: `https://multiembed.mov/?video_id=${id}&tmdb=1`,
    twoembed: `https://www.2embed.cc/embed/${id}`,
    vidlink: `https://vidlink.pro/movie/${id}`,
    videasy: `https://player.videasy.net/movie/${id}`,
    onemovies: `https://111movies.com/movie/${id}`,
    vidzee: `https://vidzee.wtf/movie/${id}`,
    vidzee4k: `https://vidzee.wtf/movie/4k/${id}`,
    */
  };

  const handleSelectChange = (value: VideoSourceKey) => {
    setLoading(true);
    setTimeout(() => {
      setSelectedSource(value);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="mx-auto max-w-5xl py-8">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="flex flex-col flex-wrap pb-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href={`/movie/${id}`}>
                  Movie - {id.charAt(0).toUpperCase() + id.slice(1)}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Watch</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>
      <div className="flex w-full flex-row items-center justify-center">
        <div className="flex flex-col text-center">
          <Select onValueChange={handleSelectChange} value={selectedSource}>
            <SelectTrigger className="w-[280px] rounded-md px-4 py-2">
              <SelectValue placeholder="Select Video Source" />
            </SelectTrigger>
            <SelectContent>
              {/* [MODIFIKASI] Menambahkan pilihan untuk sumber baru */}
              <SelectItem value="vidplus">NexMov Server 1</SelectItem>
              <SelectItem value="autoembed">NexMov Server 2</SelectItem>
              <SelectItem value="vidify">NexMov Server 3</SelectItem>

              {/* [MODIFIKASI] Pilihan lama dikomentari agar tidak aktif */}
              {/*
              <SelectItem value="default">Default</SelectItem>
              <SelectItem value="vidora">Vidora</SelectItem>
              <SelectItem value="embedsu">EmbedSu</SelectItem>
              <SelectItem value="autoembed">AutoEmbed</SelectItem>
              <SelectItem value="vidsrc">VidSrc</SelectItem>
              <SelectItem value="superembed">SuperEmbed</SelectItem>
              <SelectItem value="twoembed">2Embed</SelectItem>
              <SelectItem value="vidlink">VidLink</SelectItem>
              <SelectItem value="videasy">Videasy</SelectItem>
              <SelectItem value="onemovies">111Movies</SelectItem>
              <SelectItem value="vidzee">Vidzee</SelectItem>
              <SelectItem value="vidzee4k">Vidzee 4K</SelectItem>
              */}
            </SelectContent>
          </Select>
          <div className="pt-2">
            <Link href={`https://dl.vidsrc.vip/movie/${id}`}>
              <Badge variant="outline" className="cursor-pointer whitespace-nowrap">
                <Download className="mr-1.5" size={12} />
                Download Movie
              </Badge>
            </Link>
          </div>
        </div>
      </div>
      {loading ? (
        <Skeleton className="mx-auto h-[500px] w-full px-4 pt-6" />
      ) : (
        <iframe
          src={videoSources[selectedSource]}
          referrerPolicy="origin"
          allowFullScreen
          width="100%"
          height="650"
          scrolling="no"
          className="mx-auto max-w-5xl px-4 pt-6"
        />
      )}
    </div>
  );
}
