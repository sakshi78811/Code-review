import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GoogleGenAI } from "@google/genai";
import removeMd from "remove-markdown";
import { useNavigate } from "react-router-dom";
import { 
  Code2, 
  Trash2, 
  Copy, 
  Check, 
  Sparkles, 
  ChevronRight,
  Terminal,
  FileText,
  Activity,
  Maximize2,
  Menu,
  X,
  LogOut,
  History,
  MessageSquare,
  Plus
} from "lucide-react";
import { cn } from "../lib/utils";

const geminiApiKey = process.env.GEMINI_API_KEY ?? "";
const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;

interface HistoryItem {
  id: string;
  code: string;
  review: string;
  timestamp: string;
}

const ReviewPage = () => {
  const [code, setCode] = useState("");
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ tokens: 0, time: "0.00s" });
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem("review_history");
    return saved ? JSON.parse(saved) : [];
  });
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("review_history", JSON.stringify(history));
  }, [history]);

  const handleReview = async () => {
    if (!code.trim()) return;
    if (!ai) {
      setReview("⚠️ Missing Gemini API key. Set GEMINI_API_KEY in .env.local or your environment and restart the app.");
      return;
    }

    const startTime = performance.now();
    setLoading(true);
    setReview("");

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        config: {
            systemInstruction: "You are an expert senior code reviewer. Analyze the provided code for bugs, security vulnerabilities, performance issues, and readability. Provide clear, actionable feedback in a professional tone. Keep the response concise but thorough."
        },
        contents: [{ parts: [{ text: `Please review this code:\n\n${code}` }] }],
      });

      const endTime = performance.now();
      const resultText = response.text || "";
      setReview(resultText);
      setStats({
        tokens: Math.round(code.length / 4),
        time: ((endTime - startTime) / 1000).toFixed(2) + "s"
      });

      // Add to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        code,
        review: resultText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setHistory(prev => [newItem, ...prev.slice(0, 19)]); // Keep last 20

    } catch (err) {
      console.error("❌ Error fetching review:", err);
      setReview("❌ Failed to get review. Please check your API key or connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!review) return;
    const cleanReview = removeMd(review);
    navigator.clipboard.writeText(cleanReview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem("current_session");
    navigate("/login");
  };

  const loadFromHistory = (item: HistoryItem) => {
    setCode(item.code);
    setReview(item.review);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="h-screen bg-[#0A0A0B] text-white overflow-hidden flex font-sans">
      
      {/* ChatGPT Style Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? "300px" : "0px", opacity: isSidebarOpen ? 1 : 0 }}
        className="h-full bg-[#0D0D0F] border-r border-white/5 flex flex-col relative z-50 transition-all overflow-hidden"
      >
        <div className="p-4 flex flex-col h-full w-[300px]">
          {/* New Review Button */}
          <button 
            onClick={() => { setCode(""); setReview(""); }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-all mb-6 group text-sm font-semibold"
          >
            <Plus className="w-4 h-4 text-indigo-500 group-hover:rotate-90 transition-transform" />
            New Assessment
          </button>

          {/* History List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
            <div className="flex items-center justify-between mb-3 px-2">
              <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                <History className="w-3 h-3" />
                History Buffer
              </span>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-[9px] text-gray-500 hover:text-red-400 font-bold uppercase transition-colors">
                  Purge
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/5 rounded-2xl opacity-30">
                <MessageSquare className="w-8 h-8 mx-auto mb-3" />
                <p className="text-[10px] font-bold uppercase tracking-wider">Empty Vector</p>
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className="w-full text-left p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all group"
                >
                  <p className="text-xs font-medium text-gray-300 truncate mb-1">
                    {item.code.split('\n')[0] || "Empty Slice"}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-600 font-mono italic">
                      {item.timestamp}
                    </span>
                    <ChevronRight className="w-3 h-3 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))
            )}
          </div>

          {/* User Profile / Logout */}
          <div className="mt-auto pt-6 border-t border-white/5">
            <div className="flex items-center gap-3 p-2">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xs uppercase tracking-tighter">
                {JSON.parse(localStorage.getItem("current_session") || "{}").name?.[0] || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {JSON.parse(localStorage.getItem("current_session") || "{}").name || "User"}
                </p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 hover:bg-red-500/10 rounded-lg text-gray-500 hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Bar */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-white/5 bg-[#0F0F11] shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-xl transition-all"
            >
              {isSidebarOpen ? <X className="w-5 h-5 text-gray-400" /> : <Menu className="w-5 h-5 text-gray-400" />}
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-sm shadow-lg shadow-indigo-500/20">
                CR
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-tight uppercase">Code Review Tool</h1>
                <p className="text-[10px] text-gray-500 font-mono tracking-wider">v2.1.0-stable</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex gap-4 items-center mr-4">
              <span className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>
                Secure Cloud
              </span>
            </div>
          </div>
        </header>

        {/* Main Bento Layout */}
        <main className="flex-1 p-6 grid grid-cols-12 grid-rows-12 gap-4 overflow-hidden h-full">
          
          {/* Editor Bento Card */}
          <div className="col-span-12 lg:col-span-7 row-span-8 lg:row-span-12 bg-[#151518] rounded-2xl border border-white/5 flex flex-col overflow-hidden shadow-2xl transition-all">
            <div className="px-4 py-3 bg-[#1A1A1E] border-b border-white/5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5 mr-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]"></span>
                </div>
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Terminal className="w-3 h-3" />
                  Editor_Session.ts
                </span>
              </div>
              <button 
                onClick={() => { setCode(""); setReview(""); }}
                className="text-[9px] uppercase tracking-[0.2em] text-gray-500 hover:text-red-400 font-bold transition-colors"
              >
                Clear Buffer
              </button>
            </div>
            
            <div className="flex-1 relative bg-[#0D0D0F] p-5 font-mono text-[13px] leading-relaxed overflow-hidden">
              <div className="flex gap-4 h-full">
                <div className="text-gray-700 text-right select-none hidden sm:block border-r border-white/5 pr-4">
                  {Array.from({ length: 35 }).map((_, i) => (
                    <div key={i}>{String(i + 1).padStart(2, '0')}</div>
                  ))}
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  placeholder="// Enter your logic here..."
                  className="flex-1 bg-transparent text-indigo-300 resize-none focus:outline-none placeholder-gray-700 custom-scrollbar"
                />
              </div>
              {code.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] filter grayscale scale-110">
                  <Code2 className="w-[30%] h-[30%] text-indigo-500" />
                </div>
              )}
            </div>

            <div className="p-4 bg-[#1A1A1E] flex items-center justify-between border-t border-white/5 shrink-0">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  code.length > 0 ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]" : "bg-gray-600"
                )}></div>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  {code.length > 0 ? "Vector Ready" : "System Standby"}
                </span>
              </div>
              
              <button 
                onClick={handleReview}
                disabled={!code.trim() || loading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-xl font-bold text-xs shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all flex items-center gap-2 group active:scale-95"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                )}
                {loading ? "ANALYZING..." : "DEPLOY ASSESSMENT"}
              </button>
            </div>
          </div>

          {/* Assessment Bento Card */}
          <div className="col-span-12 lg:col-span-5 row-span-12 bg-[#151518] rounded-2xl border border-white/5 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-[#1A1A1E]/50 shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400">Analysis Feedback</h2>
              </div>
              
              <AnimatePresence>
                {review && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={handleCopy}
                    className="text-[9px] font-bold uppercase tracking-widest py-1.5 px-3 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 border border-white/10 transition-all flex items-center gap-2"
                  >
                    {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    {copied ? "Copied" : "Export Output"}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center">
                  <div className="relative mb-6">
                    <div className="w-16 h-16 border-4 border-indigo-600/10 rounded-full" />
                    <div className="absolute top-0 w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-500 animate-pulse">Running Neural Review...</p>
                </div>
              ) : review ? (
                <div className="space-y-4">
                   <div className="p-4 rounded-2xl bg-indigo-600/5 border border-indigo-500/10 mb-6">
                     <div className="flex items-center gap-2 mb-3">
                       <Activity className="w-3 h-3 text-indigo-400" />
                       <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Diagnostics Report</span>
                     </div>
                     <div className="prose prose-invert prose-xs max-w-none">
                       {/* High quality typography for review */}
                       <pre className="whitespace-pre-wrap text-[13px] leading-relaxed text-gray-300 font-sans p-0 bg-transparent">
                        {review}
                       </pre>
                     </div>
                   </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/5">
                    <Maximize2 className="w-6 h-6 text-gray-700" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-200 mb-2">IO Link Idle</h3>
                  <p className="text-[11px] text-gray-600 leading-relaxed max-w-[200px] font-medium tracking-wide">
                    The intelligence core is waiting for code input from the editor block.
                  </p>
                </div>
              )}
            </div>

            {/* Performance Stats */}
            <div className="p-5 border-t border-white/5 bg-[#1A1A1E]/30 shrink-0">
               <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#0D0D0F] border border-white/5">
                  <div className="text-[8px] uppercase text-gray-600 mb-1 font-bold tracking-[0.2em]">Inference Time</div>
                  <div className="text-lg font-mono text-indigo-400 font-bold">{stats.time}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0D0D0F] border border-white/5">
                  <div className="text-[8px] uppercase text-gray-600 mb-1 font-bold tracking-[0.2em]">Chars Count</div>
                  <div className="text-lg font-mono text-white/80 font-bold">{code.length}</div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer Bar */}
        <footer className="h-8 bg-[#0F0F11] border-t border-white/5 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-6 text-[9px] text-gray-600 font-bold uppercase tracking-[0.2em]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]"></span>
              CORE v2.1 ACTIVE
            </span>
            <span className="hidden sm:inline">User Linked: {JSON.parse(localStorage.getItem("current_session") || "{}").email || "Guest"}</span>
          </div>
          <p className="text-[9px] text-gray-700 uppercase tracking-[0.3em] font-bold italic hidden sm:block">
            Autonomous Code Intelligence Protocol
          </p>
        </footer>
      </div>
    </div>
  );
};

export default ReviewPage;