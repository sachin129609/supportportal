import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Lock,
  SunMoon,
  UserCircle,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
  Globe,
  Sparkles,
} from "lucide-react";

function Settings() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "Admin User",
    email: "admin@example.com",
    role: "Administrator",
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    productUpdates: true,
    marketingEmails: false,
  });

  const [theme, setTheme] = useState("dark");
  const [resolvedTheme, setResolvedTheme] = useState("dark");
  const [language, setLanguage] = useState("English");
  const [timezone, setTimezone] = useState("UTC");
  const [privacy, setPrivacy] = useState({
    showProfile: true,
    activityStatus: true,
    personalizedAds: false,
  });
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleProfileChange = (key, value) => {
    setProfile({ ...profile, [key]: value });
  };

  const applyTheme = (mode) => {
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const nextTheme = mode === "system" ? (systemPrefersDark ? "dark" : "light") : mode;

    setResolvedTheme(nextTheme);
    document.documentElement.style.colorScheme = nextTheme;
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    document.documentElement.classList.toggle("light", nextTheme === "light");
  };

  useEffect(() => {
    const saved = localStorage.getItem("support_settings");
    if (saved) {
      const data = JSON.parse(saved);
      setProfile((prev) => ({ ...prev, ...(data.profile || {}) }));
      setNotifications((prev) => ({ ...prev, ...(data.notifications || {}) }));
      setTheme(data.theme || "dark");
      setLanguage(data.language || language);
      setTimezone(data.timezone || timezone);
      setPrivacy((prev) => ({ ...prev, ...(data.privacy || {}) }));
    }
  }, []);

  useEffect(() => {
    applyTheme(theme);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme(theme);

    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, [theme]);

  const handleToggle = (key) => {
    setNotifications({
      ...notifications,
      [key]: !notifications[key],
    });
  };

  const handlePrivacyToggle = (key) => {
    setPrivacy({
      ...privacy,
      [key]: !privacy[key],
    });
  };

  const saveSettings = () => {
    applyTheme(theme);

    localStorage.setItem(
      "support_settings",
      JSON.stringify({
        profile,
        notifications,
        theme,
        language,
        timezone,
        privacy,
      })
    );
    setStatus("Settings saved successfully.");
    setTimeout(() => setStatus(""), 3000);
  };

  const resetPassword = () => {
    if (!password.trim()) {
      setStatus("Enter a new password first.");
      return;
    }

    setStatus("Password updated successfully.");
    setPassword("");
    setTimeout(() => setStatus(""), 3000);
  };

  const surfaceClass = resolvedTheme === "dark"
    ? "bg-slate-950 text-white border-slate-800"
    : "bg-white text-slate-900 border-slate-200 shadow-md";

  const inputClass = resolvedTheme === "dark"
    ? "mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none text-white"
    : "mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none text-slate-900";

  const mutedText = resolvedTheme === "dark" ? "text-slate-400" : "text-slate-500";

  return (
    <div className={resolvedTheme === "dark" ? "min-h-screen bg-slate-950 text-white" : "min-h-screen bg-slate-100 text-slate-900"}>
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-2xl hover:bg-slate-700 transition"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-slate-400 mt-1">Configure your account, notifications, and preferences.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-6">
                <UserCircle size={24} className="text-indigo-400" />
                <div>
                  <h2 className="text-xl font-semibold">Profile Settings</h2>
                  <p className={`${mutedText} text-sm`}>Update your name and email address.</p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className={resolvedTheme === "dark" ? "text-slate-300 text-sm" : "text-slate-700 text-sm"}>Name</span>
                  <input
                    value={profile.name}
                    onChange={(e) => handleProfileChange("name", e.target.value)}
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={resolvedTheme === "dark" ? "text-slate-300 text-sm" : "text-slate-700 text-sm"}>Email</span>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleProfileChange("email", e.target.value)}
                    className={inputClass}
                  />
                </label>

                <div className={`rounded-2xl border p-4 ${resolvedTheme === "dark" ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-slate-50"}`}>
                  <p className={`${mutedText} text-sm`}>Role</p>
                  <p className={`mt-1 font-semibold ${resolvedTheme === "dark" ? "text-white" : "text-slate-900"}`}>{profile.role}</p>
                </div>
              </div>
            </section>

            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-6">
                <Bell size={24} className="text-emerald-400" />
                <div>
                  <h2 className="text-xl font-semibold">Notification Preferences</h2>
                  <p className="text-slate-400 text-sm">Choose which notifications you want to receive.</p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { key: "emailAlerts", label: "Email alerts" },
                  { key: "smsAlerts", label: "SMS alerts" },
                  { key: "productUpdates", label: "Product updates" },
                ].map((option) => (
                  <button
                    key={option.key}
                    onClick={() => handleToggle(option.key)}
                    className="flex items-center justify-between w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-left hover:bg-slate-800 transition"
                  >
                    <div>
                      <p className="font-medium text-white">{option.label}</p>
                      <p className="text-slate-500 text-sm">{notifications[option.key] ? "Enabled" : "Disabled"}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs ${notifications[option.key] ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-300"}`}>
                      {notifications[option.key] ? "On" : "Off"}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-6">
                <Lock size={24} className="text-rose-400" />
                <div>
                  <h2 className="text-xl font-semibold">Security</h2>
                  <p className="text-slate-400 text-sm">Change your password securely.</p>
                </div>
              </div>

              <label className="block">
                <span className="text-slate-300 text-sm">New Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  placeholder="Enter new password"
                />
              </label>

              <button
                onClick={resetPassword}
                className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition"
              >
                Update Password
              </button>
            </section>
          </div>

          <aside className="space-y-6">
            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-4">
                <SunMoon size={24} className="text-violet-400" />
                <div>
                  <h2 className="text-xl font-semibold">Theme</h2>
                  <p className="text-slate-400 text-sm">Choose the look of the dashboard.</p>
                </div>
              </div>

              {[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System" },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value)}
                  className={`flex w-full items-center justify-between rounded-2xl px-4 py-4 border text-left transition ${theme === option.value ? "border-indigo-500 bg-indigo-500/20" : (resolvedTheme === "dark" ? "border-slate-700 bg-slate-950" : "border-slate-200 bg-slate-50")}`}
                >
                  <span className={resolvedTheme === "dark" ? "text-white" : "text-slate-900"}>{option.label}</span>
                  {theme === option.value && <CheckCircle size={18} className="text-indigo-400" />}
                </button>
              ))}
            </section>

            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-4">
                <Globe size={24} className="text-cyan-400" />
                <div>
                  <h2 className="text-xl font-semibold">Localization</h2>
                  <p className="text-slate-400 text-sm">Set your language and timezone preferences.</p>
                </div>
              </div>

              <label className="block mb-4">
                <span className="text-slate-300 text-sm">Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none text-white"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Spanish</option>
                  <option>French</option>
                </select>
              </label>

              <label className="block">
                <span className="text-slate-300 text-sm">Timezone</span>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none text-white"
                >
                  <option>UTC</option>
                  <option>GMT+5:30</option>
                  <option>GMT-4:00</option>
                  <option>GMT+1:00</option>
                </select>
              </label>
            </section>

            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck size={24} className="text-emerald-400" />
                <div>
                  <h2 className="text-xl font-semibold">Privacy</h2>
                  <p className="text-slate-400 text-sm">Control how your profile appears to others.</p>
                </div>
              </div>

              {[
                { key: "showProfile", label: "Show profile to others" },
                { key: "activityStatus", label: "Show activity status" },
                { key: "personalizedAds", label: "Personalized ads" },
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => handlePrivacyToggle(option.key)}
                  className={`flex items-center justify-between w-full rounded-2xl border px-4 py-4 text-left transition ${resolvedTheme === "dark" ? "border-slate-700 bg-slate-950 hover:bg-slate-800" : "border-slate-200 bg-slate-50 hover:bg-slate-100"}`}
                >
                  <div>
                    <p className={`font-medium ${resolvedTheme === "dark" ? "text-white" : "text-slate-900"}`}>{option.label}</p>
                    <p className={`${mutedText} text-sm`}>{privacy[option.key] ? "Enabled" : "Disabled"}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs ${privacy[option.key] ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-300"}`}>
                    {privacy[option.key] ? "On" : "Off"}
                  </span>
                </button>
              ))}
            </section>

            <section className={`p-6 rounded-3xl shadow-lg border ${surfaceClass}`}>
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle size={24} className="text-amber-400" />
                <div>
                  <h2 className="text-xl font-semibold">Danger Zone</h2>
                  <p className="text-slate-400 text-sm">Quick account cleanup and logout actions.</p>
                </div>
              </div>

              <button
                onClick={() => {
                  localStorage.removeItem("support_settings");
                  navigate("/login");
                }}
                className="w-full rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-500 transition"
              >
                Logout & Clear Settings
              </button>
            </section>

            <button
              onClick={saveSettings}
              className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition"
            >
              Save Changes
            </button>

            {status && (
              <div className="rounded-2xl bg-emerald-600/10 border border-emerald-500 px-4 py-3 text-emerald-200">
                {status}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Settings;
