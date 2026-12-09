"use client";

import React, { useState } from "react";
import { Play, Film } from "lucide-react";
import type { PropertyVideo } from "@/data/videos";

export function PropertyVideoGallery({ videos }: { videos: PropertyVideo[] }) {
  const [active, setActive] = useState<PropertyVideo | null>(videos[0] || null);

  if (videos.length === 0) return null;

  return (
    <div className="pb-8 border-b border-[#EBEBEB]">
      <div className="flex items-center gap-2 mb-1">
        <Film className="w-4 h-4 text-[#FF385C]" />
        <h3 className="text-base font-semibold text-[#222222]">Property video</h3>
      </div>
      <p className="text-xs text-[#717171] mb-4">
        Watch an original walkthrough of this residence. Videos preserve their original aspect ratio.
      </p>

      {active && (
        <div className="rounded-2xl overflow-hidden bg-black border border-[#EBEBEB]">
          <video
            key={active.src}
            controls
            playsInline
            preload="metadata"
            poster={active.thumbnail}
            className="w-full max-h-[520px] mx-auto"
            style={{ aspectRatio: "16 / 9" }}
          >
            <source src={active.src} type="video/mp4" />
            Your browser does not support video playback.
          </video>
          <div className="bg-white px-4 py-3">
            <p className="text-xs font-semibold text-[#222222]">{active.title}</p>
            {active.description && (
              <p className="text-[11px] text-[#717171] mt-0.5">{active.description}</p>
            )}
          </div>
        </div>
      )}

      {videos.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
          {videos.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setActive(video)}
              className={`text-left rounded-xl border overflow-hidden transition-all ${
                active?.id === video.id ? "border-[#222222] shadow-sm" : "border-[#EBEBEB] hover:border-[#B0B0B0]"
              }`}
            >
              <div className="relative bg-[#F7F7F7] aspect-video flex items-center justify-center">
                {video.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[#717171]">
                    <Play className="w-5 h-5" />
                    <span className="text-[10px]">MP4</span>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>
              </div>
              <div className="p-2 bg-white">
                <p className="text-[11px] font-medium text-[#222222] truncate">{video.title}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
