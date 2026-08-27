import Link from "next/link";

type NavKey = "dashboard" | "scan" | "history" | "reports" | "";

export default function SideNavBar({ active = "" as NavKey }: { active?: NavKey }) {
  const items: { key: NavKey; href: string; icon: string; label: string }[] = [
    { key: "dashboard", href: "/dashboard", icon: "dashboard", label: "Dashboard" },
    { key: "scan", href: "/scan", icon: "barcode_scanner", label: "Scan Product" },
    { key: "history", href: "/history", icon: "history", label: "History" },
    { key: "reports", href: "/history", icon: "assessment", label: "Reports" },
  ];

  return (
    <nav className="fixed left-0 top-0 h-full w-[240px] bg-surface border-r border-outline-variant flex flex-col py-6 px-3 z-20 shadow-xs select-none">
      <div className="px-3 mb-8 flex items-center gap-3">
        <div className="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center text-on-primary font-bold text-base shadow-sm shrink-0">
          LC
        </div>
        <div>
          <div className="text-xl font-bold text-primary tracking-tight leading-none mb-1">
            LegalCheck
          </div>
          <div className="text-[11px] font-medium text-on-surface-variant uppercase tracking-wider">
            Metrology Portal
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-1">
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                isActive
                  ? "text-primary font-semibold bg-primary-container/10 border-l-4 border-primary shadow-xs"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] transition-transform ${
                  isActive ? "fill text-primary" : "text-on-surface-variant"
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        <a className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all duration-200 cursor-pointer mt-4 border-t border-outline-variant/40 pt-4">
          <span className="material-symbols-outlined text-[22px]">settings</span>
          <span>Settings</span>
        </a>
      </div>

      <div className="px-3 pt-4 border-t border-outline-variant/40">
        <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/60">
          <p className="text-xs font-semibold text-on-surface">SIH26034 Compliance</p>
          <p className="text-[11px] text-on-surface-variant mt-0.5">Rule Engine v2.4 Active</p>
        </div>
      </div>
    </nav>
  );
}

