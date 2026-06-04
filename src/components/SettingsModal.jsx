import React, { useState } from 'react';
import { X, Key, Shield, Eye, EyeOff, CheckCircle } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, apiKey, onSaveApiKey }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSaveApiKey(keyInput.trim());
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md overflow-hidden rounded-2xl glass-effect shadow-2xl border border-glass-border">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-glass-border">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent-purple" />
            <h2 className="text-lg font-semibold text-white">Settings</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-sm font-medium text-gray-300">
              <Key className="w-4 h-4 text-accent-blue" />
              OpenRouter API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="sk-or-v1-..."
                className="w-full px-4 py-2.5 bg-input-bg border border-glass-border rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all pr-12 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-white"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Your API key is stored locally in your browser and never sent anywhere else besides the official OpenRouter API.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-accent-blue/10 border border-accent-blue/20 text-xs text-blue-300 space-y-1">
            <span className="font-semibold">How to get an API key:</span>
            <ol className="list-decimal pl-4 space-y-0.5 mt-1">
              <li>Go to <a href="https://openrouter.ai/" target="_blank" rel="noopener noreferrer" className="underline font-medium hover:text-white">openrouter.ai</a> and sign up.</li>
              <li>Navigate to Keys and create a new key.</li>
              <li>Paste the key here to access a range of models.</li>
            </ol>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-glass-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saved}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-accent-blue to-accent-purple text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity focus:ring-2 focus:ring-accent-blue/50"
            >
              {saved ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Saved!
                </>
              ) : (
                'Save Key'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
