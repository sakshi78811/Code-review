import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import Loader from "../components/Loader";

const StartPage = () => {
  const [loadingMessage, setLoadingMessage] = useState("Initializing Core...");
  const navigate = useNavigate();

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await axios.get("/api/connect");
        if (response.data.status === "ready") {
          setTimeout(() => navigate("/review"), 1500);
        }
      } catch (err) {
        console.log("Backend not ready yet, retrying...");
        setLoadingMessage("Calibrating Neural Engine...");
        setTimeout(checkBackend, 2000);
      }
    };

    checkBackend();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0A0B] text-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center p-12 rounded-3xl bg-[#151518] border border-white/5 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600"></div>
        <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl"></div>
        
        <div className="mb-10">
          <motion.div
            animate={{ 
              rotate: [0, 5, -5, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/20"
          >
            <span className="text-2xl font-bold">CR</span>
          </motion.div>
          
          <h1 className="text-sm font-bold uppercase tracking-[0.4em] text-white mb-2">
            Code Review Protocol
          </h1>
          <p className="text-[10px] font-mono text-indigo-400/60 uppercase tracking-widest">
            v2.1.0-stable build
          </p>
        </div>

        <div className="space-y-4">
          <Loader message={loadingMessage} />
          <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest animate-pulse">
            Establishing Secure Link...
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default StartPage;
