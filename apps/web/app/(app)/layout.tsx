import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

/**
 * App layout — sidebar + topbar shell wrapping all authenticated pages.
 * This is a Next.js route group layout that applies to all pages within (app)/.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sidebar />
      <div className="main-content">
        <Topbar />
        {children}
      </div>
    </>
  );
}
