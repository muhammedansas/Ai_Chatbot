import React from 'react';
import { Sparkles, MessageSquare, Image, Music, Film } from 'lucide-react';

const SUGGESTIONS = [
  {
    title: 'Generate an Image',
    desc: 'flux.2-klein text-to-image modal',
    prompt: 'Create a beautiful image of a futuristic floating island city, cyberpunk style, vibrant neon colors, under a purple starry sky, highly detailed.',
    icon: Image,
    color: 'text-sky-400 bg-sky-500/10 border-sky-500/20'
  },
  {
    title: 'Text-to-Speech Audio',
    desc: 'Trigger speech synthesis output',
    prompt: 'Sing a cozy campfire song about coding chatbots under the stars in a pleasant, calming voice.',
    icon: Music,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
  },
  {
    title: 'Search for Video/GIF',
    desc: 'GIPHY visual engine fetcher',
    prompt: 'Show me an animation of an astronaut playing guitar on the moon, highly animated and colorful.',
    icon: Film,
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
  },
  {
    title: 'Write some Code',
    desc: 'Code generation & highlight test',
    prompt: 'Write a clean Python script using asyncio to scrape web titles concurrently. Explain how it works step-by-step.',
    icon: MessageSquare,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
  }
];

export default function WelcomeScreen({ onSelectSuggestion }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center max-w-3xl w-full px-4 text-center mt-[10vh] animate-fade-in select-none">
      {/* Central Glowing Icon */}
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-accent-blue to-accent-purple blur-xl opacity-30 animate-pulse" />
        <div className="relative w-16 h-16 rounded-full bg-white flex items-center justify-center text-black shadow-lg">
          <Sparkles className="w-8 h-8 text-black fill-black/10" />
        </div>
      </div>

      {/* Main Title */}
      <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-2">
        How can I help you today?
      </h2>
      <p className="text-gray-400 text-sm max-w-md mb-8">
        Ask a question, generate images, play audio messages, or search for animations instantly.
      </p>

      {/* Suggestion Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
        {SUGGESTIONS.map((s, idx) => {
          const Icon = s.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelectSuggestion(s.prompt)}
              className="group text-left p-4 rounded-xl border border-glass-border hover:border-accent-blue/30 bg-card-bg hover:bg-white/[0.02] transition-all duration-300 flex items-start gap-3.5 relative overflow-hidden"
            >
              <div className={`p-2.5 rounded-lg border ${s.color} shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-white text-sm group-hover:text-accent-blue transition-colors">
                  {s.title}
                </h3>
                <p className="text-xs text-gray-500 truncate mt-0.5">{s.desc}</p>
                <p className="text-xs text-gray-400 line-clamp-1 mt-1">{s.prompt}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
