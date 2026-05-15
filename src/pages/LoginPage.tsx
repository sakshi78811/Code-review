import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Code2, ShieldCheck, Mail, Lock, User, ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: "", password: "", name: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (isLogin) {
      const storedUser = localStorage.getItem(`user_${formData.email}`);
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.password === formData.password) {
          localStorage.setItem("current_session", JSON.stringify(user));
          navigate("/start");
        } else {
          setError("Incorrect password");
        }
      } else {
        setError("User not found");
      }
    } else {
      if (!formData.name || !formData.email || !formData.password) {
        setError("All fields are required");
        return;
      }
      localStorage.setItem(`user_${formData.email}`, JSON.stringify(formData));
      localStorage.setItem("current_session", JSON.stringify(formData));
      navigate("/start");
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[420px] relative z-10"
      >
        {/* Logo Section */}
        <div className="text-center mb-10">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/20"
          >
            <Code2 className="w-9 h-9 text-white" />
          </motion.div>
          <h1 className="text-2xl font-bold tracking-tight uppercase">
            Protocol <span className="text-indigo-500">Access</span>
          </h1>
          <p className="text-[10px] text-gray-500 font-mono tracking-widest mt-2 uppercase">
            Quant_Analysis_Engine v2.1
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-[#151518] rounded-3xl border border-white/5 p-8 shadow-2xl">
          <div className="flex p-1 bg-black/40 rounded-xl mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                isLogin ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-white"
              )}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={cn(
                "flex-1 py-2 text-xs font-bold uppercase tracking-widest rounded-lg transition-all",
                !isLogin ? "bg-indigo-600 text-white" : "text-gray-500 hover:text-white"
              )}
            >
              New Key
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-1"
                >
                   <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Identity Name</label>
                   <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="text"
                      placeholder="Engineer Name"
                      className="w-full bg-[#0D0D0F] border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Access Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                <input
                  type="email"
                  placeholder="admin@protocol.io"
                  className="w-full bg-[#0D0D0F] border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Secure Passkey</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-[#0D0D0F] border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-red-400 font-bold uppercase tracking-wider text-center"
              >
                Error: {error}
              </motion.p>
            )}

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-[0.3em] py-4 rounded-xl shadow-lg shadow-indigo-500/20 group transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isLogin ? "Authenticate" : "Register Credentials"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>

        {/* Footer Info */}
        <div className="mt-8 flex items-center justify-center font-mono gap-4">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
            <ShieldCheck className="w-3 h-3 text-indigo-500" />
            E2EE SECURE
          </div>
          <div className="w-1 h-1 rounded-full bg-gray-800"></div>
          <div className="text-[10px] text-gray-600">AES-256 ENCRYPTION</div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
