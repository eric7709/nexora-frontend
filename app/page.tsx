export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-6 py-12">
      <section className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-100 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Nexora</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Production management
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          The shared components and feature modules are ready. Build your application screens inside the app directory.
        </p>
      </section>
    </main>
  );
}
