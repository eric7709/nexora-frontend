import LoginForm from './LoginForm';

const stages = ['Order', 'Materials', 'Production', 'Delivery'];

export default function LoginScreen() {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <aside className="hidden flex-col justify-between bg-[#14213D] p-12 text-white lg:flex xl:p-16">
        <p className="text-xl font-semibold">Nexora</p>
        <div>
          <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Every order, from the first request to the final drop-off.
          </h2>
          <ol className="mt-12 grid grid-cols-4">
            {stages.map((stage, i) => (
              <li key={stage} className="relative border-t-2 border-white/20 pt-5 text-sm text-white/75">
                <span className="absolute -top-[7px] left-0 h-3 w-3 rounded-full bg-[#7C9BFF]" />
                {stage}
                <span className="sr-only">, step {i + 1} of {stages.length}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-sm text-white/60">Production management for your whole team.</p>
      </aside>
      <section className="flex items-center justify-center px-6 py-12">
        <LoginForm />
      </section>
    </main>
  );
}
