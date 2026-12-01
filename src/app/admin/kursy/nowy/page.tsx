import Link from "next/link";
import { createCourse } from "@/actions/courses";

export default function NowyCursPage() {
  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-900">
          ← Kursy
        </Link>
        <h1 className="text-2xl font-bold">Nowy kurs</h1>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-2xl">
        <form action={createCourse} className="flex flex-col gap-5">
          <Field label="Nazwa kursu" name="name" type="text" required />
          <Field label="Opis (opcjonalny)" name="description" type="textarea" />
          <Field label="Data i godzina" name="date" type="datetime-local" required />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Liczba miejsc" name="total_seats" type="number" min="1" required />
            <Field label="Cena (PLN)" name="price" type="number" min="1" step="0.01" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Zdjęcie kursu (opcjonalne)</label>
            <input
              name="image"
              type="file"
              accept="image/*"
              className="text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-gray-300 file:text-sm file:font-medium file:bg-white file:text-gray-700 hover:file:bg-gray-50"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors"
            >
              Zapisz kurs
            </button>
            <Link
              href="/admin"
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Anuluj
            </Link>
          </div>
        </form>
      </div>
    </>
  );
}

function Field({
  label,
  name,
  type,
  required,
  min,
  step,
}: {
  label: string;
  name: string;
  type: "text" | "textarea" | "number" | "datetime-local";
  required?: boolean;
  min?: string;
  step?: string;
}) {
  const cls =
    "border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 w-full";
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">
        {label}
      </label>
      {type === "textarea" ? (
        <textarea name={name} rows={3} className={cls} />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          min={min}
          step={step}
          className={cls}
        />
      )}
    </div>
  );
}
