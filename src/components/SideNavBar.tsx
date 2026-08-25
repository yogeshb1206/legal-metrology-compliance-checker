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
    <nav className="fixed left-0 top-0 h-full w-[240px] bg-surface border-r border-outline-variant flex flex-col py-stack_md px-stack_sm z-20">
      <div className="px-3 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-on-primary font-bold text-lg">
          LC
        </div>
        <div>
          <div className="text-2xl font-bold text-primary leading-tight">LegalCheck</div>
          <div className="text-xs text-on-surface-variant">Regulatory Compliance</div>
        </div>
      </div>
      <div className="flex-1 space-y-1">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
              active === item.key
                ? "text-primary font-bold bg-surface-container-high border-r-4 border-primary"
                : "text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            <span className={`material-symbols-outlined ${active === item.key ? "fill" : ""}`}>
              {item.icon}
            </span>
            <span className="text-sm font-medium">{item.label}</span>
          </Link>
        ))}
        <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer">
          <span className="material-symbols-outlined">settings</span>
          <span className="text-sm font-medium">Settings</span>
        </a>
      </div>
    </nav>
  );
}
