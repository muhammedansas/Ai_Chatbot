import { Sparkles, MessageSquare, Image, Music, Film } from 'lucide-react';

const SUGGESTIONS = [
  {
    title: 'Generate an Image',
    desc: 'Flux.2-Klein image generator',
    prompt: 'Create a beautiful image of a futuristic floating island city, cyberpunk style, vibrant neon colors, under a purple starry sky, highly detailed.',
    icon: Image,
    color: 'text-zinc-300 bg-zinc-800/40 border-zinc-700/30'
  },
  {
    title: 'Text-to-Speech Audio',
    desc: 'Synthesize voice outputs',
    prompt: 'Sing a cozy campfire song about coding chatbots under the stars in a pleasant, calming voice.',
    icon: Music,
    color: 'text-zinc-300 bg-zinc-800/40 border-zinc-700/30'
  },
  {
    title: 'Search for Video/GIF',
    desc: 'GIPHY visual engine fetcher',
    prompt: 'Show me an animation of an astronaut playing guitar on the moon, highly animated and colorful.',
    icon: Film,
    color: 'text-zinc-300 bg-zinc-800/40 border-zinc-700/30'
  },
  {
    title: 'Write some Code',
    desc: 'Code generation & highlight',
    prompt: 'Write a clean Python script using asyncio to scrape web titles concurrently. Explain how it works step-by-step.',
    icon: MessageSquare,
    color: 'text-zinc-300 bg-zinc-800/40 border-zinc-700/30'
  }
];

export default function WelcomeScreen({ onSelectSuggestion }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center max-w-3xl w-full px-4 text-center mt-[8vh] animate-fade-in select-none">
      {/* Central Glowing Icon */}
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-zinc-700/10 blur-xl opacity-50" />
        <div className="relative w-14 h-14 rounded-2xl border border-zinc-800 bg-zinc-900 flex items-center justify-center text-zinc-100 shadow-md">
          <Sparkles className="w-6 h-6 text-zinc-200 fill-zinc-200/5" />
        </div>
      </div>

      {/* Main Title */}
      <h2 className="text-2xl md:text-3xl font-semibold text-zinc-100 tracking-tight mb-2">
        How can I help you today?
      </h2>
      <p className="text-zinc-400 text-sm max-w-md mb-8 font-medium">
        Ask a question, generate images, play audio messages, or search for animations instantly.
      </p>

      {/* Suggestion Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 w-full max-w-2xl">
        {SUGGESTIONS.map((s, idx) => {
          const Icon = s.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectSuggestion(s.prompt)}
              className="group text-left p-4 rounded-xl border border-zinc-800/80 hover:border-zinc-700 bg-zinc-900/20 hover:bg-zinc-800/25 transition-all duration-200 flex items-start gap-3.5 relative overflow-hidden shadow-sm"
            >
              <div className={`p-2.5 rounded-lg border ${s.color} shrink-0`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-zinc-200 text-sm group-hover:text-white transition-colors">
                  {s.title}
                </h3>
                <p className="text-[11px] text-zinc-500 font-medium truncate mt-0.5">{s.desc}</p>
                <p className="text-xs text-zinc-400 font-medium line-clamp-1 mt-1">{s.prompt}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
