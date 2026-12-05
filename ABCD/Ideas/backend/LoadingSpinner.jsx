
const LoadingSpinner = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050a18] text-white">
      <div className="relative">
        {/* Outer Ring */}
        <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
        {/* Inner Pulse */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-indigo-500/40 rounded-full animate-pulse"></div>
      </div>
      <h2 className="mt-8 text-sm font-bold tracking-[0.3em] uppercase text-indigo-200/50 animate-pulse">
        Synchronizing Identity
      </h2>
    </div>
  );
};
export default LoadingSpinner;