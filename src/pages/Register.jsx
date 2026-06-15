import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck, UserRound } from "lucide-react";
import API from "../services/api";
import heroImage from "../assets/hero.png";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password.trim(),
      role: form.role,
    };

    try {
      await API.post("/auth/register", payload);
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.error;
      if (message) {
        setError(message);
        setLoading(false);
        return;
      }
    }

    localStorage.setItem("registeredUser", JSON.stringify(payload));
    alert("Account Created Successfully");
    navigate("/login");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-950 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl lg:grid-cols-[0.95fr_1.05fr]">
        <section className="flex items-center px-6 py-10 sm:px-10">
          <div className="w-full">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">Create Account</p>
              <h2 className="mt-3 text-3xl font-black">Join SupportFlow</h2>
              <p className="mt-2 text-sm text-slate-500">Register as USER, ADMIN, or AGENT for role-based access.</p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">Name</span>
                <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-indigo-500">
                  <UserRound size={18} className="text-slate-400" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Full name"
                    className="w-full bg-transparent text-sm outline-none"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Email</span>
                <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-indigo-500">
                  <Mail size={18} className="text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full bg-transparent text-sm outline-none"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Password</span>
                <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-indigo-500">
                  <Lock size={18} className="text-slate-400" />
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create password"
                    className="w-full bg-transparent text-sm outline-none"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Role</span>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold outline-none focus:border-indigo-500"
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="AGENT">AGENT</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : `Register as ${form.role}`}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link to="/login" className="font-black text-indigo-600 hover:text-indigo-500">
                Login
              </Link>
            </p>
          </div>
        </section>

        <section className="relative hidden bg-slate-950 p-10 text-white lg:block">
          <img
            src={heroImage}
            alt="Support registration preview"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-bold">
                <ShieldCheck size={18} />
                Industry Flow
              </div>
              <h1 className="mt-8 text-5xl font-black leading-tight">
                USER creates, ADMIN assigns, AGENT resolves.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-slate-200">
                Store role values as USER, ADMIN, and AGENT in your users table to power clean dashboard routing.
              </p>
            </div>

            <div className="rounded-lg border border-white/15 bg-white/10 p-5">
              <p className="text-sm font-bold text-slate-200">users table</p>
              <p className="mt-2 font-mono text-sm text-slate-300">
                id, name, email, password, role
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
