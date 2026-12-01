import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import { createCheckoutSession } from "@/actions/checkout";
import { formatDate, formatPrice } from "@/lib/format";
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

  return (
    <>
      {course.image_url && (
        <div className="relative w-full h-64 rounded-xl overflow-hidden mt-4 mb-6">
          <Image
            src={course.image_url}
            alt={course.name}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}
      <h1 className="text-3xl font-bold mt-4 mb-2">{course.name}</h1>

      <div className="flex gap-6 text-sm text-gray-500 mb-8">
        <span>{formatDate(course.date)}</span>
        <span
          className={
            sold_out
              ? "text-red-600 font-medium"
              : course.available_seats <= 3
              ? "text-orange-500 font-medium"
              : "text-green-600 font-medium"
          }
        >
          {sold_out
            ? "Brak miejsc"
            : `${course.available_seats} wolnych miejsc`}
        </span>
      </div>

      {success === "true" && (
        <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
          Płatność zakończona. Potwierdzenie zapisu zostanie wysłane emailem.
        </div>
      )}

      {error === "sold_out" && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          Niestety wszystkie miejsca zostały właśnie zajęte.
        </div>
      )}

      {course.description && (
        <p className="text-gray-700 leading-relaxed mb-10">
          {course.description}
        </p>
      )}

      <div className="border-t border-gray-200 pt-8 flex items-center justify-between">
        <span className="text-2xl font-bold">{formatPrice(course.price)}</span>

        <form action={createCheckoutSession}>
          <input type="hidden" name="courseId" value={course.id} />
          <button
            type="submit"
            disabled={sold_out}
            className="px-6 py-3 rounded-lg font-medium text-white bg-gray-900 hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {sold_out ? "Wyprzedane" : "Kup teraz"}
          </button>
        </form>
      </div>
    </>
  );
}

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
};

export default function CoursePage({ params, searchParams }: Props) {
  return (
    <main className="max-w-2xl mx-auto px-4 py-16">
      <Link
        href="/"
        className="text-sm text-gray-500 hover:text-gray-900 mb-8 inline-block"
      >
        ← Wszystkie kursy
      </Link>

      <Suspense fallback={<p className="text-gray-400 mt-4">Ładowanie…</p>}>
        <CourseDetail params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
