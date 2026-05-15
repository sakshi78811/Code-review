import { motion } from "motion/react";

interface LoaderProps {
  message?: string;
}

const Loader = ({ message = "Loading..." }: LoaderProps) => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "linear",
        }}
        className="w-10 h-10 border-2 border-indigo-600/20 border-t-indigo-500 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.2)]"
      />
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-6 text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500"
      >
        {message}
      </motion.p>
    </div>
  );
};

export default Loader;
