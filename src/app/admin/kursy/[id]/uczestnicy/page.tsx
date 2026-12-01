export const dynamic = "force-dynamic";

import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";

type Participant = {
  id: string;
  name: string;
  email: string;
  pwd_number: string | null;
  stripe_payment_intent_id: string;
  created_at: string;
};

type Course = {
  id: string;
  name: string;
  date: string;
  total_seats: number;
  available_seats: number;
};

async function ParticipantsList({ params }: { params: Promise<{ id: string }> }) {
  const { id: courseId } = await params;
  const supabase = createAdminClient();

  const { data: course } = await supabase
    .from("courses")
    .select("id, name, date, total_seats, available_seats")
    .eq("id", courseId)
    .single<Course>();

  if (!course) notFound();

  const { data: participants } = await supabase
    .from("participants")
    .select("id, name, email, pwd_number, stripe_payment_intent_id, created_at")
    .eq("course_id", courseId)
    .order("created_at", { ascending: true })
    .returns<Participant[]>();

  const enrolled = course.total_seats - course.available_seats;

  return (
    <>
      <h1 className="text-2xl font-bold mb-1">{course.name} — uczestnicy</h1>
      <p className="text-gray-500 text-sm mb-1">{formatDate(course.date)}</p>
      <p className="text-sm text-gray-500 mb-6">
        {enrolled} / {course.total_seats} miejsc zajętych
      </p>

      {!participants || participants.length === 0 ? (
        <p className="text-gray-500">Brak zapisanych uczestników.</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Imię i nazwisko</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nr PWZ</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Data zapisu</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">ID płatności</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {participants.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    <a href={`mailto:${p.email}`} className="hover:text-gray-900 transition-colors">
                      {p.email}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-mono">{p.pwd_number || "—"}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(p.created_at).toLocaleDateString("pl-PL", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                    {p.stripe_payment_intent_id.slice(0, 24)}…
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

type Props = {
  params: Promise<{ id: string }>;
};

export default function UczestnicyPage({ params }: Props) {
  return (
    <>
      <div className="mb-6">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-900">
          ← Kursy
        </Link>
      </div>

      <Suspense fallback={<p className="text-gray-400">Ładowanie…</p>}>
        <ParticipantsList params={params} />
      </Suspense>
    </>
  );
}
