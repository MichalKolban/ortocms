import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { createCheckoutSession } from "@/actions/checkout";
import { formatDateTime, formatPrice } from "@/lib/format";
import { PublicHeader } from "@/components/PublicHeader";
import type { Course } from "@/types/course";

async function CourseDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { id } = await params;
  const { success, error } = await searchParams;

  const supabase = createPublicClient();
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single<Course>();

  if (!course) notFound();

  const sold_out = course.available_seats === 0;
  const low = !sold_out && course.available_seats <= 3;

  return (
    <div className="border border-[#E8ECEF] bg-white sm:grid sm:grid-cols-[1fr_1fr] lg:grid-cols-[3fr_2fr]">
      {/* Lewa kolumna — zdjęcie */}
      <div className="relative min-h-64 sm:min-h-0 bg-[#EEF3F7]">
        {course.image_url && (
          <Image
            src={course.image_url}
            alt={course.name}
            fill
            className="object-cover"
            style={course.image_url.includes("nate-johnston") ? { objectPosition: "center 25%" } : undefined}
            priority
          />
        )}
      </div>

      {/* Prawa kolumna — treść */}
      <div className="flex flex-col p-6 sm:p-8">
        {/* Meta */}
        <div className="mb-5">
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] uppercase text-[#0F6880]">
            {formatDateTime(course.date)}
          </p>
          {course.schedule && (
            <p className="text-[0.6875rem] text-[#7A96A6] mt-0.5">{course.schedule}</p>
          )}
          <span
            className={`inline-block mt-2 text-sm font-medium ${
              sold_out ? "text-[#B83333]" : low ? "text-[#C85B00]" : "text-[#2D8A4E]"
            }`}
          >
            {sold_out
              ? "Wyprzedane"
              : low
              ? course.available_seats === 1
                ? "Ostatnie miejsce"
                : `Ostatnie ${course.available_seats} miejsca`
              : `${course.available_seats} wolnych miejsc`}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-semibold text-[#1A3A4A] leading-snug mb-4">
          {course.name}
        </h1>

        {success === "true" && (
          <div className="mb-4 p-3 bg-[#F0FAF4] border border-[#B8DFC8] text-[#1A5C34] text-sm rounded">
            Płatność zakończona. Potwierdzenie zapisu zostanie wysłane emailem.
          </div>
        )}

        {error === "sold_out" && (
          <div className="mb-4 p-3 bg-[#FEF2F2] border border-[#F5C0C0] text-[#991B1B] text-sm rounded">
            Niestety wszystkie miejsca zostały właśnie zajęte.
          </div>
        )}

        {error === "invalid_pwd" && (
          <div className="mb-4 p-3 bg-[#FEF2F2] border border-[#F5C0C0] text-[#991B1B] text-sm rounded">
            Podaj poprawny 7-cyfrowy numer PWZ.
          </div>
        )}

        {error === "missing_fields" && (
          <div className="mb-4 p-3 bg-[#FEF2F2] border border-[#F5C0C0] text-[#991B1B] text-sm rounded">
            Wypełnij wszystkie pola przed zakupem.
          </div>
        )}

        {course.description && (
          <p className="text-sm text-[#4E6778] leading-relaxed flex-1">
            {course.description}
          </p>
        )}

        {/* Cena + przycisk */}
        <form action={createCheckoutSession} className="border-t border-[#EEF3F7] mt-6 pt-6">
          <input type="hidden" name="courseId" value={course.id} />

          {!sold_out && (
            <div className="space-y-3 mb-4">
              <div>
                <label htmlFor="participant_name" className="block text-xs font-semibold tracking-wide text-[#1A3A4A] mb-1.5">
                  Imię i nazwisko
                </label>
                <input
                  id="participant_name"
                  name="participant_name"
                  type="text"
                  required
                  placeholder="Jan Kowalski"
                  className="w-full border border-[#D1DCE5] px-3 py-2 text-sm text-[#1A3A4A] placeholder:text-[#BECDD8] focus:outline-none focus:border-[#3E9BB5] transition-colors"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-xs font-semibold tracking-wide text-[#1A3A4A] mb-1.5">
                  Adres email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="jan.kowalski@example.com"
                  className="w-full border border-[#D1DCE5] px-3 py-2 text-sm text-[#1A3A4A] placeholder:text-[#BECDD8] focus:outline-none focus:border-[#3E9BB5] transition-colors"
                />
              </div>
              <div>
                <label htmlFor="pwd_number" className="block text-xs font-semibold tracking-wide text-[#1A3A4A] mb-1.5">
                  Numer prawa wykonywania zawodu (PWZ)
                </label>
                <input
                  id="pwd_number"
                  name="pwd_number"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{7}"
                  maxLength={7}
                  required
                  placeholder="7-cyfrowy numer PWZ"
                  className="w-full border border-[#D1DCE5] px-3 py-2 text-sm text-[#1A3A4A] placeholder:text-[#BECDD8] focus:outline-none focus:border-[#3E9BB5] transition-colors"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <span className="text-2xl font-bold text-[#1A3A4A] tabular-nums">
              {formatPrice(course.price)}
            </span>
            <button
              type="submit"
              disabled={sold_out}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1A3A4A] hover:bg-[#0F2A38] disabled:bg-[#BECDD8] disabled:cursor-not-allowed transition-colors"
            >
              {sold_out ? "Wyprzedane" : "Kup teraz"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
};

export default function CoursePage({ params, searchParams }: Props) {
  return (
    <div style={{ fontFamily: "var(--font-lexend), system-ui, sans-serif" }}>
      <PublicHeader />

      <main className="max-w-4xl mx-auto px-6 py-12">
        <Link
          href="/"
          className="text-sm text-[#4E6778] hover:text-[#1A3A4A] mb-8 inline-block transition-colors"
        >
          ← Wszystkie kursy
        </Link>

        <Suspense
          fallback={
            <div className="border border-[#E8ECEF] bg-white sm:grid sm:grid-cols-2 animate-pulse">
              <div className="min-h-64 sm:min-h-0 bg-[#EEF3F7]" />
              <div className="p-8 space-y-4">
                <div className="h-2.5 bg-[#EEF3F7] rounded w-1/3" />
                <div className="h-6 bg-[#EEF3F7] rounded w-3/4" />
                <div className="h-4 bg-[#EEF3F7] rounded w-full" />
                <div className="h-4 bg-[#EEF3F7] rounded w-5/6" />
              </div>
            </div>
          }
        >
          <CourseDetail params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
