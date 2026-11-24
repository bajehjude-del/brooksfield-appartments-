"use client";

import React, { useState } from "react";
import { X, Grid, ChevronLeft, ChevronRight } from "lucide-react";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const displayImages = images.length >= 5 ? images.slice(0, 5) : [
    ...images,
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
  ].slice(0, 5);

  const openFullscreen = (index: number) => {
    setActivePhotoIndex(index);
    setIsOpen(true);
  };

  return (
    <>
      {/* 5-IMAGE MOSAIC GRID */}
      <div className="relative rounded-3xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:h-[480px]">
          {/* MAIN COVER IMAGE (LEFT HALF) */}
          <div
            onClick={() => openFullscreen(0)}
            className="md:col-span-2 relative h-72 md:h-full cursor-pointer overflow-hidden group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayImages[0]}
              alt={`${title} main view`}
              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
          </div>

          {/* 4 SMALLER IMAGES (RIGHT HALF) */}
          <div className="hidden md:grid md:col-span-2 grid-cols-2 gap-2 h-full">
            {displayImages.slice(1, 5).map((img, idx) => (
              <div
                key={idx}
                onClick={() => openFullscreen(idx + 1)}
                className="relative h-[235px] cursor-pointer overflow-hidden group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={`${title} detail ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
              </div>
            ))}
          </div>
        </div>

        {/* SHOW ALL PHOTOS BUTTON */}
        <button
          onClick={() => openFullscreen(0)}
          className="absolute bottom-4 right-4 px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-[#222222] text-xs font-semibold shadow-md border border-[#EBEBEB] flex items-center gap-2 backdrop-blur-xs transition-all hover:scale-102"
        >
          <Grid className="w-3.5 h-3.5" />
          <span>Show all {images.length} photos</span>
        </button>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-8 animate-in fade-in duration-200">
          <div className="flex items-center justify-between text-white">
            <span className="text-xs text-white/80 font-medium">
              {activePhotoIndex + 1} / {images.length}
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* MAIN PHOTO VIEW */}
          <div className="relative flex-1 flex items-center justify-center my-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activePhotoIndex]}
              alt={title}
              className="max-h-[75vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />

            {/* PREV/NEXT CONTROLS */}
            <button
              onClick={() => setActivePhotoIndex((prev) => (prev - 1 + images.length) % images.length)}
              className="absolute left-2 sm:left-6 p-3 rounded-full bg-white/10 hover:bg-white/30 text-white transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => setActivePhotoIndex((prev) => (prev + 1) % images.length)}
              className="absolute right-2 sm:right-6 p-3 rounded-full bg-white/10 hover:bg-white/30 text-white transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* THUMBNAILS STRIP */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto py-2">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActivePhotoIndex(i)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                  i === activePhotoIndex ? "border-[#FF385C] scale-105" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
