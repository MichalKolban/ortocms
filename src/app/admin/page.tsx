import { Suspense } from "react";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatPrice } from "@/lib/format";
import { CourseCard } from "./CourseCard";

export const dynamic = "force-dynamic";

type CourseRow = {
  id: string;
  name: string;
  date: string;
  total_seats: number;
  available_seats: number;
  price: number;
  participants: { count: number }[];
};

type Participant = {
  id: string;
  name: string;
  email: string;
  pwd_number: string | null;
  created_at: string;
};

async function CoursesList({ selectedId }: { selectedId?: string }) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("courses")
    .select("id, name, date, total_seats, available_seats, price, participants(count)")
    .order("date", { ascending: true });

  const courses = data as unknown as CourseRow[] | null;

  if (!courses || courses.length === 0) {
    return <p className="text-gray-500 text-sm">Brak kursów.</p>;
  }

  return (
    <div className="flex flex-col gap-2 p-2">
      {courses.map((course) => {
        const participantCount = course.participants?.[0]?.count ?? 0;
        return (
          <div key={course.id} className="rounded-lg overflow-hidden border border-gray-200">
            <CourseCard
              id={course.id}
              name={course.name}
              date={formatDate(course.date)}
              price={formatPrice(course.price)}
              seats={`${participantCount}/${course.total_seats}`}
              isSelected={course.id === selectedId}
            />
          </div>
        );
      })}
    </div>
  );
}

async function ParticipantsPanel({ courseId }: { courseId: string }) {
  const supabase = createAdminClient();

  const { data: course } = await supabase
    .from("courses")
    .select("id, name, date, total_seats, available_seats")
    .eq("id", courseId)
    .single<{ id: string; name: string; date: string; total_seats: number; available_seats: number }>();

  if (!course) return <p className="text-gray-400 text-sm">Nie znaleziono kursu.</p>;

  const { data: participants } = await supabase
    .from("participants")
    .select("id, name, email, pwd_number, created_at")
    .eq("course_id", courseId)
    .order("created_at", { ascending: true })
    .returns<Participant[]>();

  const enrolled = course.total_seats - course.available_seats;

  return (
    <div>
      <h2 className="font-semibold text-gray-900 mb-0.5">{course.name}</h2>
      <p className="text-xs text-gray-400 mb-4">{formatDate(course.date)} · {enrolled}/{course.total_seats} uczestników</p>

      {!participants || participants.length === 0 ? (
        <p className="text-sm text-gray-400">Brak zapisanych uczestników.</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs">Imię i nazwisko</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs">Email</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs">Nr PWZ</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-500 text-xs">Data zapisu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {participants.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">
                    <a href={`mailto:${p.email}`} className="hover:text-gray-900 transition-colors">{p.email}</a>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-mono text-xs">{p.pwd_number || "—"}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {new Date(p.created_at).toLocaleDateString("pl-PL", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

type Props = {
  searchParams: Promise<{ kurs?: string; error?: string }>;
};

export default async function AdminPage({ searchParams }: Props) {
  const { kurs, error } = await searchParams;

  return (
    <div className="flex gap-6 items-start">
      {/* Lewa kolumna — lista kursów */}
      <div className="w-72 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <span className="text-sm font-semibold text-gray-900">Kursy</span>
          <Link
            href="/admin/kursy/nowy"
            className="text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            + Dodaj
          </Link>
        </div>

        {error === "has_participants" && (
          <div className="mx-3 mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
            Nie można usunąć kursu — ma zapisanych uczestników.
          </div>
        )}

        <Suspense fallback={<p className="p-4 text-gray-400 text-sm">Ładowanie…</p>}>
          <CoursesList selectedId={kurs} />
        </Suspense>
      </div>

      {/* Prawa kolumna — uczestnicy wybranego kursu */}
      <div className="flex-1 min-w-0">
        {kurs ? (
          <Suspense fallback={<p className="text-gray-400 text-sm">Ładowanie…</p>}>
            <ParticipantsPanel courseId={kurs} />
          </Suspense>
        ) : (
          <div className="text-center py-20 text-gray-400 text-sm">
            Wybierz kurs z listy, aby zobaczyć uczestników.
          </div>
        )}
      </div>
    </div>
  );
}
