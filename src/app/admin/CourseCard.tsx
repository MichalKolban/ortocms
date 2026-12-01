"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteCourse } from "@/actions/courses";

type Props = {
  id: string;
  name: string;
  date: string;
  price: string;
  seats: string;
  isSelected: boolean;
};

export function CourseCard({ id, name, date, price, seats, isSelected }: Props) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      {/* Kafelek */}
      <Link
        href={`/admin?kurs=${id}`}
        className={`block px-4 py-3 transition-colors ${isSelected ? "bg-gray-900" : "hover:bg-gray-50"}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`text-sm font-medium truncate ${isSelected ? "text-white" : "text-gray-900"}`}>{name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{date}</p>
          </div>
          <span className="text-xs text-gray-400 shrink-0 mt-0.5">{seats}</span>
        </div>
        <p className={`text-xs mt-1.5 ${isSelected ? "text-gray-400" : "text-gray-500"}`}>{price}</p>
      </Link>

      {/* Akcje pod kafelkiem */}
      <div className={`flex gap-px ${isSelected ? "bg-gray-900" : ""}`}>
        <Link
          href={`/admin/kursy/${id}/edytuj`}
          className="flex-1 py-2 text-xs font-medium text-center text-white bg-orange-500 hover:bg-orange-600 transition-colors"
        >
          Edytuj
        </Link>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex-1 py-2 text-xs font-medium text-white bg-red-500 hover:bg-red-600 transition-colors"
        >
          Usuń
        </button>
      </div>

      {/* Modal potwierdzenia */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-gray-900 mb-1">Usuń kurs</h2>
            <p className="text-sm text-gray-500 mb-6">
              <span className="font-medium text-gray-700">{name}</span> zostanie trwale usunięty. Tej operacji nie można cofnąć.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Anuluj
              </button>
              <form action={deleteCourse}>
                <input type="hidden" name="id" value={id} />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                >
                  Usuń kurs
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
