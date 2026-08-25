import Link from "next/link";

export default function TopNavBar({ title }: { title: string }) {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-240px)] h-[64px] bg-surface border-b border-outline-variant shadow-sm flex justify-between items-center px-margin_desktop z-10">
      <div>
        <h1 className="text-xl font-semibold text-on-surface">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <button className="p-2 text-on-surface-variant hover:bg-surface-container-low rounded-full">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <div className="h-6 w-px bg-outline-variant mx-2" />
        <Link
          href="/"
          className="flex items-center gap-3 cursor-pointer hover:bg-surface-container-low px-2 py-1 rounded-lg"
        >
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary text-xs font-bold border border-outline-variant">
            JR
          </div>
          <span className="text-sm font-medium text-on-surface-variant">Logout</span>
        </Link>
      </div>
    </header>
  );
}
