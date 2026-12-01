"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export function ImageUploadInput({ defaultUrl }: { defaultUrl?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(defaultUrl ?? null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">Zdjęcie kursu</label>

      <div
        onClick={() => inputRef.current?.click()}
        className="relative w-full h-48 rounded-lg overflow-hidden cursor-pointer group border border-gray-200"
      >
        {preview ? (
          <>
            <Image src={preview} alt="Podgląd zdjęcia" fill className="object-cover" unoptimized />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity text-white text-sm font-medium bg-black/50 px-3 py-1.5 rounded-lg">
                Zmień zdjęcie
              </span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 bg-gray-800 flex flex-col items-center justify-center gap-2">
            <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5M13.5 9.75a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
            </svg>
            <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
              Dodaj zdjęcie
            </span>
          </div>
        )}
      </div>

      {defaultUrl && !preview?.startsWith("blob:") && (
        <p className="text-xs text-gray-400">Zostaw puste, żeby zachować aktualne zdjęcie.</p>
      )}

      <input
        ref={inputRef}
        name="image"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
