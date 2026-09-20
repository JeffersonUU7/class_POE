import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-bold text-slate-800">
          TaskApp
        </Link>

        <div className="flex gap-4 text-sm text-slate-600">
          <Link href="/" className="hover:text-slate-900">
            Inicio
          </Link>
          <Link href="/about" className="hover:text-slate-900">
            About
          </Link>
          <Link href="/task" className="hover:text-slate-900">
            Tareas
          </Link>
        </div>
      </nav>
    </header>
  );
}