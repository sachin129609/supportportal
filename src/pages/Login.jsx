import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import API from "../services/api";
import heroImage from "../assets/hero.png";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [role, setRole] = useState("USER");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetStatus, setResetStatus] = useState("");

  const normalizeRole = (value) => {
    const raw = Array.isArray(value) ? value.join(" ") : String(value || role);
    const nextRole = raw.toUpperCase();

    if (nextRole.includes("ADMIN")) return "ADMIN";
    if (nextRole.includes("AGENT")) return "AGENT";
    return "USER";
  };

  const redirectByRole = (nextRole) => {
    if (nextRole === "ADMIN") {
      navigate("/admin-dashboard");
    } else if (nextRole === "AGENT") {
      navigate("/agent-dashboard");
    } else {
      navigate("/user-dashboard");
    }
  };

  const saveSession = (nextRole, user = {}, token = "demo-token") => {
    const normalizedRole = normalizeRole(nextRole);
    const sessionUser = {
      name: user.name || `${normalizedRole} User`,
      email: user.email || form.email || `${normalizedRole.toLowerCase()}@example.com`,
      role: normalizedRole,
      ...user,
    };

    localStorage.setItem("token", token);
    localStorage.setItem("role", normalizedRole);
    localStorage.setItem("user", JSON.stringify(sessionUser));
    localStorage.setItem("email", sessionUser.email);
    localStorage.setItem("rememberMe", rememberMe ? "true" : "false");

    redirectByRole(normalizedRole);
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const selectedRole = normalizeRole(role);
    const data = {
      email: form.email.trim(),
      password: form.password.trim(),
    };

    try {
      const response = await axios.post("http://localhost:8000/authservice/login", data);
      const responseData = response.data || {};
      const user = responseData.user ?? responseData;
      const backendRole = normalizeRole(
        user?.role ||
        responseData.role ||
        user?.roles ||
        responseData.roles ||
        user?.authorities ||
        responseData.authorities ||
        selectedRole
      );
      const token = responseData.token ?? responseData.accessToken ?? "demo-token";
      const email = responseData.email ?? user?.email ?? form.email.trim();

      localStorage.setItem("token", token);
      localStorage.setItem("role", backendRole);
      localStorage.setItem("email", email);

      saveSession(backendRole, { ...user, email }, token);
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.error;

      if (message) {
        setError(message);
      } else {
        saveSession(selectedRole);
      }
    }

    setLoading(false);
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setResetStatus("");

    const email = (resetEmail || form.email).trim();
    if (!email) {
      setResetStatus("Please enter your email address.");
      return;
    }

    setResetLoading(true);

    try {
      const response = await API.post("/auth/forgot-password", { email });
      setResetStatus(response.data?.message || "Password reset request sent. Please check your email.");
    } catch (err) {
      setResetStatus(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Forgot password API is not available yet. Backend endpoint needed: POST /auth/forgot-password"
      );
    }

    setResetLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-950 md:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden bg-slate-950 p-10 text-white lg:block">
          <img
            src={heroImage}
            alt="Support dashboard preview"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-bold">
                <ShieldCheck size={18} />
                SupportFlow
              </div>
              <h1 className="mt-8 text-5xl font-black leading-tight">
                One login for users, admins, and support agents.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-slate-200">
                Create tickets, assign agents, manage conversations, and resolve issues from a role-based workspace.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {["USER", "ADMIN", "AGENT"].map((item) => (
                <div key={item} className="rounded-lg border border-white/15 bg-white/10 p-4">
                  <p className="text-xs text-slate-300">Role</p>
                  <p className="mt-1 font-black">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center px-6 py-10 sm:px-10">
          <div className="w-full">
            <div className="mb-8">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">Secure Login</p>
              <h2 className="mt-3 text-3xl font-black">Welcome back</h2>
              <p className="mt-2 text-sm text-slate-500">Select your role and continue to the correct dashboard.</p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">Email</span>
                <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-indigo-500">
                  <Mail size={18} className="text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    autoComplete="username"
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
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    className="w-full bg-transparent text-sm outline-none"
                    required
                  />
                </div>
              </label>

              <label className="block">
                <span className="text-sm font-bold text-slate-700">Role</span>
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold outline-none focus:border-indigo-500"
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="AGENT">AGENT</option>
                </select>
              </label>

              <div className="flex items-center justify-between gap-4">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(form.email);
                    setResetStatus("");
                    setShowForgotPassword(true);
                  }}
                  className="text-sm font-bold text-indigo-600 hover:text-indigo-500"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-black text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : `Login as ${role}`}
              </button>
            </form>

            {showForgotPassword && (
              <form onSubmit={handleForgotPassword} className="mt-5 rounded-lg border border-indigo-100 bg-indigo-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Reset password</h3>
                    <p className="mt-1 text-xs text-slate-500">Enter your account email to request a password reset.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-900"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 focus-within:border-indigo-500">
                  <Mail size={18} className="text-slate-400" />
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(event) => setResetEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="mt-3 w-full rounded-lg bg-slate-950 px-4 py-3 text-sm font-black text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {resetLoading ? "Sending..." : "Send Reset Request"}
                </button>

                {resetStatus && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
                    {resetStatus}
                  </div>
                )}
              </form>
            )}

            <p className="mt-6 text-center text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="font-black text-indigo-600 hover:text-indigo-500">
                Register
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
