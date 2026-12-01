import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { createPublicClient } from "@/lib/supabase/public";
import { formatDate, formatPrice } from "@/lib/format";
import type { Course } from "@/types/course";

async function CourseGrid() {
  const supabase = createPublicClient();
  const { data: courses, error } = await supabase
    .from("courses")
    .select("*")
    .order("date", { ascending: true });

  if (error || !courses) {
    return (
      <p className="col-span-full text-red-600">Błąd ładowania kursów.</p>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="col-span-full py-20 text-center">
        <p className="text-[#4E6778]">
          Brak dostępnych kursów. Sprawdź wkrótce.
        </p>
      </div>
    );
  }

  return (
    <>
      {(courses as Course[]).map((course) => {
        const sold_out = course.available_seats === 0;
        const low = !sold_out && course.available_seats <= 3;

        return (
          <Link
            key={course.id}
            href={`/kursy/${course.id}`}
            className="group flex flex-col bg-white border border-[#E8ECEF] hover:border-[#3E9BB5] hover:shadow-md transition-all duration-200"
          >
            <div className="relative aspect-[3/2] overflow-hidden bg-[#EEF3F7]">
              {course.image_url ? (
                <Image
                  src={course.image_url}
                  alt={course.name}
                  fill
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg
                    className="w-10 h-10 text-[#BECDD8]"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <rect
                      x="6"
                      y="10"
                      width="36"
                      height="28"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="17"
                      cy="21"
                      r="4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M6 32l9-9 7 7 5-5 9 9"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>

            <div className="flex flex-col flex-1 p-5">
              <p className="text-[0.6875rem] font-semibold tracking-[0.12em] uppercase text-[#0F6880] mb-2">
                {formatDate(course.date)}
              </p>
              <h2 className="text-[1.0625rem] font-semibold leading-snug text-[#1A3A4A] mb-2 group-hover:text-[#0F6880] transition-colors">
                {course.name}
              </h2>
              {course.description && (
                <p className="text-sm text-[#4E6778] leading-relaxed line-clamp-2 mb-3 flex-1">
                  {course.description}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#EEF3F7]">
                <span
                  className={`text-sm font-medium ${
                    sold_out
                      ? "text-[#B83333]"
                      : low
                      ? "text-[#C85B00]"
                      : "text-[#2D8A4E]"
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
                <span className="text-base font-bold text-[#1A3A4A] tabular-nums">
                  {formatPrice(course.price)}
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-white border border-[#E8ECEF] animate-pulse">
      <div className="aspect-[3/2] bg-[#EEF3F7]" />
      <div className="p-5 space-y-3">
        <div className="h-2.5 bg-[#EEF3F7] rounded w-1/3" />
        <div className="h-4 bg-[#EEF3F7] rounded w-3/4" />
        <div className="h-3 bg-[#EEF3F7] rounded w-full" />
        <div className="h-3 bg-[#EEF3F7] rounded w-5/6" />
        <div className="h-px bg-[#EEF3F7] mt-5" />
        <div className="flex justify-between pt-1">
          <div className="h-3.5 bg-[#EEF3F7] rounded w-1/4" />
          <div className="h-4 bg-[#EEF3F7] rounded w-1/5" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div style={{ fontFamily: "var(--font-lexend), system-ui, sans-serif" }}>
      <header className="border-b border-[#E8ECEF]">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center">
          <span className="text-sm font-semibold tracking-wide text-[#1A3A4A]">
            Gabinet Ortodontyczny
          </span>
          <span className="ml-auto text-xs font-medium text-[#0F6880] bg-[#EEF7FB] px-3 py-1 rounded-full">
            Doskonalenie zawodowe
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#1A3A4A] leading-tight mb-3">
            Szkolenia stacjonarne
          </h1>
          <p className="text-lg text-[#4E6778]">
            Kursy doskonalenia zawodowego dla dentystów i ortodontów.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Suspense
            fallback={
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            }
          >
            <CourseGrid />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
