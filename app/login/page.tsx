import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : "/";
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-extrabold">Sign in</h1>
      <p className="mb-6 mt-1 text-sm text-slate-500">First time here? This creates your traveller profile. Choices you made in the privacy banner come with you.</p>
      <LoginForm next={safeNext} />
    </div>
  );
}
