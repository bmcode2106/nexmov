import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Download } from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import WatchContainer from '@/components/containers/anime/watch';

/**
 * [FIX] Mendefinisikan tipe yang benar untuk props halaman asinkron.
 * Ini akan menyelesaikan 'Type error' saat 'npm run build'.
 */
interface WatchPageProps {
  params: Promise<{
    id: string;
    episode: string;
  }>;
}

// Fungsi helper untuk mengekstrak nomor episode dari parameter URL yang kompleks
const extractEpisodeNumber = (episodeParam: string): string => {
  const match = episodeParam.match(/(?:episode\$?|episode-)(\d+)/i);
  if (match && match[1]) {
    return match[1];
  }
  const fallbackMatch = episodeParam.match(/\d+/);
  return fallbackMatch ? fallbackMatch[0] : '1';
};

export default async function Watch({ params }: WatchPageProps) {
  // Menggunakan await untuk mendapatkan nilai dari Promise params
  const { id: anilistId, episode: episodeParam } = await params;

  const episodeNumber = extractEpisodeNumber(episodeParam);

  // Membangun URL embed Vidpl.us dengan kustomisasi
  const vidplusBaseUrl = `https://player.vidplus.to/embed/anime/${anilistId}/${episodeNumber}`;

  const queryParams = new URLSearchParams({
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
    dub: 'false',
  });

  const vidplusEmbedUrl = `${vidplusBaseUrl}?${queryParams.toString()}`;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-1">
      <div className="pb-4">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex flex-col flex-wrap pb-2">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href={`/anime/detail/${anilistId}`}>
                    Anime ID: {anilistId}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Episode {episodeNumber}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-row items-center justify-center">
        <div className="flex flex-col text-center">
          <div className="pb-2">
            <Link href={''}>
              <Badge variant="outline" className="cursor-pointer whitespace-nowrap">
                <Download className="mr-1.5" size={12} />
                Download (Not Implemented)
              </Badge>
            </Link>
          </div>
        </div>
      </div>

      {/* Menggunakan iframe untuk menampilkan video, bukan MediaPlayer */}
      <div className="mx-auto aspect-video max-w-4xl overflow-hidden rounded-lg bg-black shadow-lg">
        <iframe
          src={vidplusEmbedUrl}
          frameBorder="0"
          allowFullScreen
          className="h-full w-full"
          title={`Anime Player for ${anilistId} Episode ${episodeNumber}`}
        ></iframe>
      </div>

      <div className="py-8">
        <WatchContainer id={anilistId} />
      </div>
    </div>
  );
}
