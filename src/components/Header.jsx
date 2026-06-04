import React, { useState, useRef, useEffect } from 'react';
import { Menu, ChevronDown, Cpu, ShieldAlert, ShieldCheck } from 'lucide-react';
import { FREE_MODELS } from '../services/api';

export default function Header({ 
  selectedModelIndex, 
  onSelectModel, 
  hasApiKey, 
  onOpenSettings,
  onToggleMobileSidebar 
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getModelName = () => {
    if (selectedModelIndex === 'auto') return 'Auto-Rotate Models';
    return FREE_MODELS[selectedModelIndex]?.name || 'Auto-Rotate Models';
  };

  return (
    <header className="h-[60px] border-b border-glass-border flex items-center justify-between px-4 md:px-6 shrink-0 z-20 bg-chat-bg/85 backdrop-blur-md">
      {/* Left side: Hamburger (mobile) + Model selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 md:hidden transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Model dropdown container */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/[0.04] text-sm text-gray-300 hover:text-white transition-all font-semibold border border-glass-border bg-card-bg"
          >
            <Cpu className="w-4 h-4 text-accent-blue" />
            <span>{getModelName()}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-2 w-64 rounded-xl glass-effect shadow-xl border border-glass-border p-1 space-y-0.5 animate-fade-in text-sm text-gray-300 z-50">
              <button
                onClick={() => {
                  onSelectModel('auto');
                  setDropdownOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex flex-col ${
                  selectedModelIndex === 'auto'
                    ? 'bg-accent-blue/15 text-white font-medium'
                    : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>Auto-Rotate Models</span>
                <span className="text-[10px] text-gray-500 font-normal">Automatically rotates through free models on rate limit</span>
              </button>
              <div className="h-[1px] bg-glass-border my-1" />
              {FREE_MODELS.map((model, idx) => (
                <button
                  key={model.id}
                  onClick={() => {
                    onSelectModel(idx);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    selectedModelIndex === idx
                      ? 'bg-accent-blue/15 text-white font-medium'
                      : 'hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {model.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right side: API Key Status Indicators */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenSettings}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            hasApiKey
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20 animate-pulse'
          }`}
        >
          {hasApiKey ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>API Key Connected</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Configure API Key</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
