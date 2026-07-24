/**
 * Auth layout — centered card on cream background, no app shell.
 * No top bar, no nav, no sidebar. Just the auth form centered.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
