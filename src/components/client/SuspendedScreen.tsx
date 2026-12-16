import { Power } from 'lucide-react';

export default function SuspendedScreen({ nomeLoja }: { nomeLoja: string }) {
  return (
    <div className="min-h-screen bg-brand-black flex flex-col items-center justify-center px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/20 flex items-center justify-center mb-5">
        <Power className="w-8 h-8 text-red-400" />
      </div>
      <h1 className="text-white text-xl font-extrabold">{nomeLoja}</h1>
      <p className="text-white/50 text-sm mt-2 max-w-xs">
        O sistema está temporariamente suspenso. Por favor, tente novamente mais tarde.
      </p>
    </div>
  );
}
