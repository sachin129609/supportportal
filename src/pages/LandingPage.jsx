import dashboardImage from "../assets/dashboard.png";

function LandingPage() {
  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#312e81_0%,#4f46e5_45%,#7c3aed_100%)] text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col items-center justify-center gap-10 px-6 py-10 lg:flex-row lg:px-10">
        <section className="max-w-xl text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold shadow-lg backdrop-blur-md">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            AI Powered Support Portal
          </div>
          <h1 className="mt-6 text-5xl font-black tracking-tight md:text-6xl">SupportPortal for fast, smart issue resolution.</h1>
          <p className="mt-5 text-lg text-indigo-100 md:text-xl">Create tickets, chat with agents, track updates, and manage support workflows from one clean dashboard.</p>

          <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
            <a href="/login" className="rounded-xl bg-white px-6 py-3 text-sm font-black text-indigo-700 shadow-lg transition hover:bg-indigo-50">Login</a>
            <a href="/register" className="rounded-xl border border-white/20 bg-black/20 px-6 py-3 text-sm font-black text-white shadow-lg transition hover:bg-black/30">Register</a>
          </div>
        </section>

        <section className="w-full max-w-2xl rounded-[28px] border border-white/10 bg-white/10 p-4 shadow-2xl backdrop-blur-xl lg:p-5">
          <img
            src={dashboardImage}
            alt="Support dashboard preview"
            className="h-auto w-full rounded-[24px] border border-white/10 object-cover shadow-xl"
          />
        </section>
      </div>
    </div>
  );
}

export default LandingPage;