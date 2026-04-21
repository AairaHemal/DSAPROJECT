import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { login, signup } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { motion } from "framer-motion";

const Newlogin = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"client" | "admin">("client");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);

  const { setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === "admin") {
      setMode("login");
    }
  }, [activeTab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ─────────── SIGNUP ───────────
      if (mode === "signup") {
        if (!name.trim()) {
          toast.error("Please enter your full name");
          setLoading(false);
          return;
        }

        const data = await signup(name, email, password);

        setUser({ name: data.name, email, role: data.role });
        toast.success("Account created! Welcome, " + data.name);
        navigate("/dashboard");
        return;
      }

      // ─────────── LOGIN ───────────
      const res = await login(email, password);

      if (!res || !res.name || !res.role) {
        throw new Error("Invalid server response");
      }

      const expectedRole = activeTab === "admin" ? "admin" : "client";
      const actualRole = res.role.toLowerCase();

      if (actualRole !== expectedRole) {
        throw new Error(
          activeTab === "admin"
            ? "Admin login requires admin credentials"
            : "Client login requires client credentials",
        );
      }

      const userData = { name: res.name, email, role: res.role };

      setUser(userData);
      toast.success("Logged in successfully!");

      if (actualRole === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center bg-slate-950"
    >
      <div className="relative w-[900px] h-[520px] flex rounded-2xl overflow-hidden shadow-2xl bg-slate-900">
        <motion.div
          animate={{ x: activeTab === "admin" ? "100%" : "0%" }}
          transition={{ duration: 0.5 }}
          className="absolute top-0 left-0 w-1/2 h-full bg-indigo-600/90 z-10"
        />

        <div className="w-1/2 flex items-center justify-center z-20 p-6">
          {activeTab === "client" ? (
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full max-w-sm space-y-4"
            >
              <h2 className="text-3xl font-bold text-white text-center">
                Client {mode === "login" ? "Login" : "Signup"}
              </h2>

              <div className="flex rounded-2xl bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`w-1/2 py-2 rounded-2xl transition ${
                    mode === "login" ? "bg-white text-slate-900" : "text-white"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className={`w-1/2 py-2 rounded-2xl transition ${
                    mode === "signup" ? "bg-white text-slate-900" : "text-white"
                  }`}
                >
                  Signup
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <Input
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-white/10 text-white"
                    required
                  />
                )}

                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 text-white"
                  required
                />

                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/10 text-white"
                  required
                />

                <Button className="w-full" disabled={loading}>
                  {loading
                    ? "Please wait..."
                    : mode === "signup"
                    ? "Create Account"
                    : "Continue"}
                </Button>
              </form>
            </motion.div>
          ) : (
            <div className="text-center text-white">
              <h2 className="text-2xl font-semibold mb-4">Client</h2>
              <Button onClick={() => setActiveTab("client")}>
                Go to Client Login
              </Button>
            </div>
          )}
        </div>

        <div className="w-1/2 flex items-center justify-center z-20 p-6">
          {activeTab === "admin" ? (
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full max-w-sm space-y-4"
            >
              <h2 className="text-3xl font-bold text-white text-center">
                Admin Login
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  type="email"
                  placeholder="Admin Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/10 text-white"
                  required
                />

                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/10 text-white"
                  required
                />

                <Button className="w-full" disabled={loading}>
                  {loading ? "Loading..." : "Login"}
                </Button>
              </form>
            </motion.div>
          ) : (
            <div className="text-center text-white">
              <h2 className="text-2xl font-semibold mb-4">Admin</h2>
              <Button onClick={() => setActiveTab("admin")}>
                Go to Admin Login
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Newlogin;