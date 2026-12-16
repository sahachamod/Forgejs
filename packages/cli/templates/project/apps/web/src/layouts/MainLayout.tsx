import { Link, Outlet, useLocation } from "react-router-dom";
import { Logo } from "../components/Logo";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/guide", label: "Docs" },
  { to: "/reference", label: "API" },
  { to: "/components", label: "Components" },
  { to: "/dev", label: "Dev" },
];

export default function MainLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-4 py-2">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-7 w-7" />
            <span className="font-bold text-slate-900">__APP_NAME__</span>
          </Link>
          <nav className="flex items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm ${
                  pathname === item.to
                    ? "font-medium text-slate-900"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <a
              href="https://github.com/sahachamod/Forgejs"
              target="_blank"
              rel="noreferrer"
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              GitHub &#8599;
            </a>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
