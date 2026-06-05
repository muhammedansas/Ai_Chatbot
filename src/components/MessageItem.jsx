import { useEffect, useRef, useState } from 'react';
import { Sparkles, Copy, Check, Play, VolumeX, Download, Image as ImageIcon, Film, Music, AlertTriangle } from 'lucide-react';
import { marked } from 'marked';
import Prism from 'prismjs';

// Import Prism themes and components
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-bash';

export default function MessageItem({ message }) {
  const containerRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);

  function addCopyButtonsToCodeBlocks() {
    if (!containerRef.current) return;
    const preBlocks = containerRef.current.querySelectorAll('pre');
    preBlocks.forEach((pre) => {
      // Avoid duplicate buttons
      if (pre.querySelector('.copy-code-btn')) return;

      // Position relative for container
      pre.style.position = 'relative';

      const button = document.createElement('button');
      button.className = 'copy-code-btn absolute top-2 right-2 p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white border border-white/5 transition-colors z-10';
      button.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
      button.title = 'Copy code';

      button.addEventListener('click', () => {
        const code = pre.querySelector('code')?.innerText || '';
        navigator.clipboard.writeText(code).then(() => {
          button.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-400"><polyline points="20 6 9 17 4 12"></polyline></svg>';
          setTimeout(() => {
            button.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
          }, 2000);
        });
      });

      pre.appendChild(button);
    });
  }

  // Setup Prism syntax highlighting on mount/content change
  useEffect(() => {
    if (message.role === 'assistant' && message.type === 'text' && containerRef.current) {
      Prism.highlightAllUnder(containerRef.current);
      addCopyButtonsToCodeBlocks();
    }
  }, [message.content, message.type, message.role]);

  const copyText = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Speaks audio using browser speechSynthesis
  const handlePlayAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech Synthesis is not supported in this browser.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    // Cancel any active Speech
    window.speechSynthesis.cancel();

    const textToSpeak = message.prompt || message.content;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    utterance.onend = () => {
      setIsPlayingAudio(false);
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setIsPlayingAudio(false);
    };

    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  // Clean up speech synthesis when component unmounts
  useEffect(() => {
    return () => {
      if (isPlayingAudio) window.speechSynthesis.cancel();
    };
  }, [isPlayingAudio]);

  const renderContent = () => {
    // 1. Loading state for generation
    if (message.loading) {
      return (
        <div className="flex flex-col items-center gap-3 p-6 rounded-2xl glass-effect border border-glass-border max-w-sm w-full animate-pulse my-2">
          {message.type === 'image' && <ImageIcon className="w-10 h-10 text-accent-blue" />}
          {message.type === 'video' && <Film className="w-10 h-10 text-accent-purple" />}
          <div className="h-4 bg-white/10 w-2/3 rounded-md" />
          <div className="h-3 bg-white/5 w-1/2 rounded-md" />
        </div>
      );
    }

    // 2. Error state
    if (message.error) {
      return (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 my-2">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-sm">Generation Failed</div>
            <div className="text-xs text-rose-300/80 mt-0.5">{message.error}</div>
          </div>
        </div>
      );
    }

    // 3. Multimodal: Image Generation Block
    if (message.type === 'image') {
      return (
        <div className="space-y-2 mt-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
            <ImageIcon className="w-4 h-4 text-zinc-400" />
            <span>Generated AI Image</span>
          </div>
          <div className="relative group rounded-2xl overflow-hidden glass-effect border border-glass-border max-w-xl shadow-2xl">
            <img
              src={message.mediaUrl}
              alt="AI Generated"
              onClick={() => setShowFullImage(true)}
              className="w-full h-auto object-cover max-h-[400px] cursor-zoom-in hover:scale-[1.01] transition-transform duration-300"
            />
            {/* Hover Actions */}
            <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <a
                href={message.mediaUrl}
                download={`ai_image_${message.id}.png`}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-colors"
                title="Open/Download"
              >
                <Download className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Full Screen Image Modal */}
          {showFullImage && (
            <div 
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-zoom-out"
              onClick={() => setShowFullImage(false)}
            >
              <img
                src={message.mediaUrl}
                alt="AI Generated Full"
                className="max-w-full max-h-full object-contain rounded-lg animate-fade-in"
              />
              <button 
                onClick={() => setShowFullImage(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <VolumeX className="w-6 h-6 rotate-45" />
              </button>
            </div>
          )}
        </div>
      );
    }

    // 4. Multimodal: Video/GIF Search Block
    if (message.type === 'video') {
      return (
        <div className="space-y-2 mt-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
            <Film className="w-4 h-4 text-zinc-400" />
            <span>Animated GIF via GIPHY</span>
          </div>
          <div className="rounded-xl overflow-hidden glass-effect border border-glass-border max-w-md shadow-lg">
            <img
              src={message.mediaUrl}
              alt={message.prompt}
              className="w-full h-auto object-cover"
            />
          </div>
          <p className="text-[10px] text-gray-500 font-medium">Powered by GIPHY</p>
        </div>
      );
    }

    // 5. Multimodal: Audio TTS Block
    if (message.type === 'audio') {
      return (
        <div className="space-y-2 mt-2">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
            <Music className="w-4 h-4 text-zinc-400" />
            <span>AI Audio Player</span>
          </div>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/40 border border-zinc-800 max-w-md shadow-sm">
            <button
              onClick={handlePlayAudio}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
                isPlayingAudio 
                  ? 'bg-zinc-850 border border-zinc-700 text-zinc-300 animate-pulse hover:bg-zinc-800' 
                  : 'bg-zinc-100 hover:bg-white text-zinc-950 shadow-md hover:scale-105'
              }`}
            >
              {isPlayingAudio ? <VolumeX className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 fill-current ml-0.5" />}
            </button>
            
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-zinc-200">Text-to-Speech Activated</div>
              <div className="text-xs text-zinc-400 truncate mt-0.5 font-medium">"{message.prompt}"</div>
              
              {/* Visualizer bars */}
              {isPlayingAudio && (
                <div className="flex items-end gap-0.5 h-2.5 mt-2">
                  <span className="w-0.5 bg-zinc-400 audio-visualizer-bar h-full rounded-full origin-bottom" style={{ animationDelay: '0.1s' }} />
                  <span className="w-0.5 bg-zinc-500 audio-visualizer-bar h-full rounded-full origin-bottom" style={{ animationDelay: '0.4s' }} />
                  <span className="w-0.5 bg-zinc-400 audio-visualizer-bar h-full rounded-full origin-bottom" style={{ animationDelay: '0.2s' }} />
                  <span className="w-0.5 bg-zinc-500 audio-visualizer-bar h-full rounded-full origin-bottom" style={{ animationDelay: '0.5s' }} />
                  <span className="w-0.5 bg-zinc-400 audio-visualizer-bar h-full rounded-full origin-bottom" style={{ animationDelay: '0.3s' }} />
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // 6. Text message
    const htmlContent = marked.parse(message.content || '');
    return (
      <div 
        ref={containerRef}
        className="markdown-body text-[15px] leading-relaxed text-gray-200"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    );
  };

  const isUser = message.role === 'user';

  return (
    <div className={`w-full flex items-start gap-4 py-4 md:py-6 px-4 md:px-0 max-w-3xl border-b border-white/[0.03] animate-fade-in ${
      isUser ? 'justify-end' : 'justify-start'
    }`}>
      {/* AI Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center text-zinc-350 shrink-0 mt-0.5 shadow-sm">
          <Sparkles className="w-4 h-4 text-zinc-400" />
        </div>
      )}

      {/* Message Content Bubble / Container */}
      <div className={`min-w-0 ${
        isUser 
          ? 'bg-user-bubble px-4 py-3 rounded-2xl max-w-[85%] text-[15px] border border-glass-border shadow-md text-white' 
          : 'flex-1'
      }`}>
        {renderContent()}

        {/* Copy Text Action for text responses */}
        {!isUser && message.type === 'text' && !message.loading && !message.error && (
          <div className="flex items-center gap-2 mt-3.5">
            <button
              onClick={copyText}
              className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-white transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
