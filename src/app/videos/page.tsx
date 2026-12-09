import type { Metadata } from "next";
import { PROPERTY_VIDEOS } from "@/data/videos";
import { Play, Film } from "lucide-react";

export const metadata: Metadata = {
  title: "Property Videos | Brooksfield Apartments",
  description: "Watch original property walkthrough videos from Brooksfield Apartments.",
};

export default function VideosPage() {
  const featured = PROPERTY_VIDEOS.find((v) => v.featured) || PROPERTY_VIDEOS[0];
  const rest = PROPERTY_VIDEOS.filter((v) => v.id !== featured?.id);

  return (
    <div className="min-h-screen bg-[#F7F7F7] pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-2">Video gallery</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">Experience our properties</h1>
          <p className="mt-3 text-sm text-[#717171] leading-relaxed">
            Original walkthrough videos of our properties. See the spaces, finishes, and atmosphere before you enquire.
          </p>
        </div>

        {featured && (
          <div className="rounded-3xl overflow-hidden bg-white border border-[#EBEBEB] shadow-sm mb-10">
            <div className="bg-black">
              <video controls playsInline preload="metadata" poster={featured.thumbnail} className="w-full max-h-[620px]" style={{ aspectRatio: "16 / 9" }}>
                <source src={featured.src} type="video/mp4" />
              </video>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF1F3] text-[#FF385C] text-[10px] font-semibold uppercase tracking-wider"><Film className="w-3 h-3" />Featured</span>
              </div>
              <h2 className="text-lg font-semibold text-[#222222]">{featured.title}</h2>
              {featured.description && <p className="mt-1 text-sm text-[#717171]">{featured.description}</p>}
            </div>
          </div>
        )}

        {rest.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((video) => (
              <div key={video.id} className="rounded-2xl overflow-hidden bg-white border border-[#EBEBEB] shadow-sm">
                <div className="bg-black">
                  <video controls playsInline preload="metadata" poster={video.thumbnail} className="w-full" style={{ aspectRatio: "16 / 9" }}>
                    <source src={video.src} type="video/mp4" />
                  </video>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#F7F7F7] text-[#222222] flex items-center justify-center"><Play className="w-3.5 h-3.5 ml-0.5" /></span>
                    <h3 className="text-sm font-semibold text-[#222222]">{video.title}</h3>
                  </div>
                  {video.description && <p className="mt-2 text-xs text-[#717171] leading-relaxed">{video.description}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {PROPERTY_VIDEOS.length === 0 && (
          <div className="rounded-2xl border border-[#EBEBEB] bg-white p-10 text-center text-sm text-[#717171]">
            Videos will appear here once added. See <span className="font-mono">public/videos/README.md</span>.
          </div>
        )}
      </div>
    </div>
  );
}
