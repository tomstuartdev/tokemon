import {
  AnnouncementBanner,
  Footer,
  MobileTabBar,
  Sidebar,
  TopBar,
} from "@/components/shell";

export default function ShellLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBanner />
      <TopBar />
      <div className="mx-auto flex w-full max-w-[1400px] flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-16">
          {children}
        </main>
      </div>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
