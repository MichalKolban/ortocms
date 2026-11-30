import { Suspense } from "react";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteCourse } from "@/actions/courses";
import { formatDate, formatPrice } from "@/lib/format";

type CourseRow = {
  id: string;
  name: string;
  date: string;
  total_seats: number;
  available_seats: number;
  price: number;
  participants: { count: number }[];
};

async function CoursesList({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("courses")
    .select("id, name, date, total_seats, available_seats, price, participants(count)")
    .order("date", { ascending: true });

  const courses = data as unknown as CourseRow[] | null;

  return (
    <>
      {error === "has_participants" && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          Nie można usunąć kursu — ma zapisanych uczestników.
        </div>
      )}

      {!courses || courses.length === 0 ? (
        <p className="text-gray-500">Brak kursów. Dodaj pierwszy.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nazwa</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Data</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Miejsca</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Uczestnicy</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Cena</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {courses.map((course) => {
                const participantCount = course.participants?.[0]?.count ?? 0;
                return (
                  <tr key={course.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{course.name}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(course.date)}</td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {course.available_seats}/{course.total_seats}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600">{participantCount}</td>
                    <td className="px-4 py-3 text-right text-gray-600">
                      {formatPrice(course.price)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/admin/kursy/${course.id}/uczestnicy`}
                          className="text-gray-500 hover:text-gray-900 transition-colors"
                        >
                          Uczestnicy
                        </Link>
                        <Link
                          href={`/admin/kursy/${course.id}/edytuj`}
                          className="text-gray-500 hover:text-gray-900 transition-colors"
                        >
                          Edytuj
                        </Link>
                        <form action={deleteCourse}>
                          <input type="hidden" name="id" value={course.id} />
                          <button
                            type="submit"
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            Usuń
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default function AdminPage({ searchParams }: Props) {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Kursy</h1>
        <Link
          href="/admin/kursy/nowy"
          className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors"
        >
          + Dodaj kurs
        </Link>
      </div>

      <Suspense fallback={<p className="text-gray-400">Ładowanie…</p>}>
        <CoursesList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
