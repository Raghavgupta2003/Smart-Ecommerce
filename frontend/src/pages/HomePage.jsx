const HomePage = () => {
  return (
    <section className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold">Smart E-Commerce Platform</h1>
        <p className="mt-3 max-w-2xl text-sm text-emerald-50 md:text-base">
          MERN-based platform with grocery smart inventory, dynamic expiry discounts, and fashion
          virtual try-on.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Authentication Ready</h2>
          <p className="mt-2 text-sm text-slate-600">JWT auth and role-based access connected.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Product APIs Connected</h2>
          <p className="mt-2 text-sm text-slate-600">Browse products with filters and smart grocery pricing.</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Cart & Orders Ready</h2>
          <p className="mt-2 text-sm text-slate-600">Persistent cart and order history APIs integrated.</p>
        </article>
      </div>
    </section>
  );
};

export default HomePage;
