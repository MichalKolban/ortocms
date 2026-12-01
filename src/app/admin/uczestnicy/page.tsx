export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/format";

type ParticipantRow = {
  id: string;
  name: string;
  email: string;
  pwd_number: string | null;
  created_at: string;
  courses: { name: string; date: string } | null;
};

async function AllParticipants() {
  const supabase = createAdminClient();

  const { data } = await supabase
    .from("participants")
    .select("id, name, email, pwd_number, created_at, courses(name, date)")
    .order("created_at", { ascending: false })
    .returns<ParticipantRow[]>();

  const participants = data ?? [];

  if (participants.length === 0) {
    return <p className="text-gray-500">Brak uczestników.</p>;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Imię i nazwisko</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Nr PWZ</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Kurs</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Data zapisu</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {participants.map((p) => (
            <tr key={p.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium text-gray-900">{p.name || "—"}</td>
              <td className="px-4 py-3 text-gray-600">
                <a href={`mailto:${p.email}`} className="hover:text-gray-900 transition-colors">
                  {p.email}
                </a>
              </td>
              <td className="px-4 py-3 text-gray-600 font-mono">{p.pwd_number || "—"}</td>
              <td className="px-4 py-3 text-gray-600">
                {p.courses ? (
                  <span>
                    {p.courses.name}
                    <span className="text-gray-400 ml-1">({formatDate(p.courses.date)})</span>
                  </span>
                ) : "—"}
              </td>
              <td className="px-4 py-3 text-gray-500">
                {new Date(p.created_at).toLocaleDateString("pl-PL", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function UczestnicyPage() {
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Uczestnicy</h1>
      </div>

      <Suspense fallback={<p className="text-gray-400">Ładowanie…</p>}>
        <AllParticipants />
      </Suspense>
    </>
  );
}
