import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { login } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileCheck, Shield, User } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const Login = () => {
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

    if (mode === "signup") {
      toast.success("Signup not connected to backend yet!");
      setMode("login");
      return;
    }

    setLoading(true);

    try {
      const res = await login(email, password);

      // ✅ SAFE RESPONSE HANDLING
      if (!res || !res.name || !res.role) {
        throw new Error("Invalid server response");
      }

      const expectedRole = activeTab === "admin" ? "admin" : "client";
      const actualRole = res.role.toLowerCase();

      if (actualRole !== expectedRole) {
        throw new Error(
          activeTab === "admin"
            ? "Admin login requires admin credentials"
            : "Client login requires client credentials"
        );
      }

      const userData = {
        name: res.name,
        email,
        role: res.role,
      };

      setUser(userData);

      toast.success("Logged in successfully!");

      // 🔥 ROLE BASED ROUTING (IMPORTANT)
      if (actualRole === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } catch (err) {
      console.error(err);
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      <motion.img
        src="/bg.jpg"
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover"
        initial={{ scale: 1 }}
        animate={{ scale: 1.1 }}
        transition={{ duration: 20, repeat: Infinity, repeatType: "reverse" }}
      />

      <div className="absolute inset-0 bg-black/70" />

      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 w-full max-w-md p-4"
      >
        <div className="text-center space-y-2 mb-4">
          <motion.div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <FileCheck className="h-7 w-7 text-indigo-400" />
          </motion.div>
          <h1 className="text-2xl font-bold text-white">DocApproval</h1>
        </div>

        <motion.div whileHover={{ y: -8, scale: 1.02 }}>
          <Card className="bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-2xl">
            <CardHeader>
              <CardTitle className="text-white">
                {mode === "login" ? "Sign In" : "Create Account"}
              </CardTitle>
              <CardDescription className="text-gray-400">
                {activeTab === "admin"
                  ? "Admin access only"
                  : mode === "login"
                  ? "Login to your account"
                  : "Signup to get started"}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                <TabsList className="grid w-full grid-cols-2 mb-4 bg-white/10">
                  <TabsTrigger value="client" className="text-white flex gap-2">
                    <User className="h-4 w-4" /> Client
                  </TabsTrigger>
                  <TabsTrigger value="admin" className="text-white flex gap-2">
                    <Shield className="h-4 w-4" /> Admin
                  </TabsTrigger>
                </TabsList>

                {activeTab === "client" && (
                  <div className="flex mb-4 bg-white/10 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className={`w-1/2 py-2 rounded-md ${
                        mode === "login" ? "bg-indigo-600 text-white" : "text-gray-400"
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode("signup")}
                      className={`w-1/2 py-2 rounded-md ${
                        mode === "signup" ? "bg-indigo-600 text-white" : "text-gray-400"
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === "signup" && activeTab === "client" && (
                    <div>
                      <Label className="text-gray-300">Full Name</Label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="bg-white/10 text-white"
                      />
                    </div>
                  )}

                  <div>
                    <Label className="text-gray-300">Email</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-white/10 text-white"
                      required
                    />
                  </div>

                  <div>
                    <Label className="text-gray-300">Password</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-white/10 text-white"
                      required
                    />
                  </div>

                  <Button className="w-full" disabled={loading}>
                    {loading ? "Loading..." : "Login"}
                  </Button>
                </form>
              </Tabs>

              <div className="mt-4 text-xs text-gray-400">
                <p>Admin: admin@portal.com / admin123</p>
                <p>Client: client@acme.com / client123</p>
              </div>

            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Login;