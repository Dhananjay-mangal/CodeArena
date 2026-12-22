import { Navbar } from "@/components/Navbar";

export function Layout({ fullHeight = false, children }) {
  return (
    <div
      className={
        fullHeight
          ? "flex h-screen flex-col overflow-hidden bg-background text-foreground"
          : "flex min-h-screen flex-col bg-background text-foreground"
      }
    >
      <Navbar />
      {fullHeight ? (
        <main className="flex-1 min-h-0 overflow-hidden">{children}</main>
      ) : (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      )}
    </div>
  );
}
