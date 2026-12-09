import React from "react";
import { PROPERTY_VIDEOS } from "@/data/videos";
import { Play } from "lucide-react";

export function FeaturedVideos() {
  const videos = PROPERTY_VIDEOS.filter((v) => v.featured).slice(0, 2);
  const list = videos.length > 0 ? videos : PROPERTY_VIDEOS.slice(0, 2);
  if (list.length === 0) return null;

  return (
    <section className="py-16 bg-[#F7F7F7] border-t border-[#EBEBEB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FF385C] mb-2">Video tours</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#222222] tracking-tight">Experience our properties</h2>
            <p className="mt-2 text-sm text-[#717171]">Original walkthrough videos from our collection.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {list.map((video) => (
            <div key={video.id} className="rounded-3xl overflow-hidden bg-white border border-[#EBEBEB] shadow-sm">
              <div className="bg-black">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={video.thumbnail}
                  className="w-full max-h-[420px]"
                  style={{ aspectRatio: "16 / 9" }}
                >
                  <source src={video.src} type="video/mp4" />
                </video>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#FFF1F3] text-[#FF385C] flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                  <h3 className="text-sm font-semibold text-[#222222]">{video.title}</h3>
                </div>
                {video.description && <p className="mt-2 text-xs text-[#717171] leading-relaxed">{video.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
