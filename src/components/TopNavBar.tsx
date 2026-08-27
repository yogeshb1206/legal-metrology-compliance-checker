import Link from "next/link";

export default function TopNavBar({ title }: { title: string }) {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-240px)] h-[64px] bg-surface/95 backdrop-blur-md border-b border-outline-variant shadow-xs flex justify-between items-center px-6 lg:px-8 z-10 select-none">
      <div className="flex items-center gap-3">
        <h1 className="text-lg font-semibold text-on-surface tracking-tight truncate max-w-[400px] lg:max-w-none">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="relative p-2 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface rounded-full transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]">notifications</span>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-surface" />
        </button>

        <div className="h-5 w-px bg-outline-variant mx-1" />

        <Link
          href="/"
          className="flex items-center gap-2.5 cursor-pointer hover:bg-surface-container-high px-2.5 py-1.5 rounded-xl transition-all duration-200 group border border-transparent hover:border-outline-variant/60"
        >
          <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary font-semibold text-xs flex items-center justify-center border border-primary/20 shadow-xs group-hover:scale-105 transition-transform">
            JR
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-on-surface leading-tight">Inspector</span>
            <span className="text-[10px] text-on-surface-variant">Sign out</span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-primary transition-colors">
            logout
          </span>
        </Link>
      </div>
    </header>
  );
}

