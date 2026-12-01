import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { createPublicClient } from "@/lib/supabase/public";
import { formatDate, formatPrice } from "@/lib/format";
import type { Course } from "@/types/course";

async function CourseList() {
  const supabase = createPublicClient();
  const { data: courses, error } = await supabase
    .from("courses")
    .select("*")
    .order("date", { ascending: true });

  if (error || !courses) {
    return <p className="text-red-600">Błąd ładowania kursów.</p>;
  }

  return (
    <ul className="space-y-6">
      {(courses as Course[]).map((course) => (
        <li key={course.id}>
          <Link
            href={`/kursy/${course.id}`}
            className="block border border-gray-200 rounded-xl overflow-hidden hover:border-gray-400 transition-colors cursor-pointer"
          >
            {course.image_url && (
              <div className="relative w-full h-48">
                <Image
                  src={course.image_url}
                  alt={course.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">{course.name}</h2>
                <p className="text-sm text-gray-500 mt-1">
                  {formatDate(course.date)}
                </p>
              </div>
              <span className="text-lg font-bold whitespace-nowrap">
                {formatPrice(course.price)}
              </span>
            </div>

            {course.description && (
              <p className="text-gray-600 text-sm mt-3 line-clamp-2">
                {course.description}
              </p>
            )}

            <div className="mt-4">
              <span
                className={`text-sm font-medium ${
                  course.available_seats === 0
                    ? "text-red-600"
                    : course.available_seats <= 3
                    ? "text-orange-500"
                    : "text-green-600"
                }`}
              >
                {course.available_seats === 0
                  ? "Brak miejsc"
                  : `${course.available_seats} wolnych miejsc`}
              </span>
            </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold mb-2">Kursy doskonalenia zawodowego</h1>
      <p className="text-gray-500 mb-10">
        Szkolenia stacjonarne dla dentystów i ortodontów.
      </p>

      <Suspense fallback={<p className="text-gray-400">Ładowanie kursów…</p>}>
        <CourseList />
      </Suspense>
    </main>
  );
}
