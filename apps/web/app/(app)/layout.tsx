import React from "react";

/**
 * App layout — unified clean shell for application route group.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-layout-wrapper">
      {children}
    </div>
  );
}
