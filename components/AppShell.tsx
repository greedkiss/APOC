import TopNav from "./TopNav";

/**
 * Chrome for the application pages (history + workspace). The marketing home
 * page uses its own fixed Navbar, so this shell is intentionally separate.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <TopNav />
      {children}
    </div>
  );
}
