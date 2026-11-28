import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center px-4">
      <div className="max-w-md w-full glass rounded-3xl border border-white/[0.08] p-10 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center mx-auto mb-6 shadow-[0_0_25px_rgba(99,102,241,0.5)]">
          <Zap size={22} className="text-white" />
        </div>
        <p className="text-5xl font-bold text-gradient mb-3">404</p>
        <h1 className="text-xl font-bold text-white mb-2">Node Not Found</h1>
        <p className="text-sm text-zinc-400 mb-8">
          The route you requested doesn&apos;t exist on our edge network.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold px-6 py-3 rounded-xl hover:shadow-[0_0_25px_rgba(99,102,241,0.5)] transition-all"
        >
          <ArrowLeft size={16} /> Back to FuchurCloud
        </Link>
      </div>
    </div>
  );
}
