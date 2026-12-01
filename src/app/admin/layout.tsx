import { signOut } from "@/actions/auth";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="font-semibold text-gray-900">Panel CMS</span>
            <nav className="flex items-center gap-4 text-sm">
              <a href="/admin" className="text-gray-500 hover:text-gray-900 transition-colors">Kursy</a>
              <a href="/admin/uczestnicy" className="text-gray-500 hover:text-gray-900 transition-colors">Uczestnicy</a>
            </nav>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              Wyloguj
            </button>
          </form>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
