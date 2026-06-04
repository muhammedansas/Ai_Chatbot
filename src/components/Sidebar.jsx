import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, Edit2, Check, X, Settings, Sparkles } from 'lucide-react';

export default function Sidebar({ 
  chats, 
  activeChatId, 
  onSelectChat, 
  onNewChat, 
  onDeleteChat, 
  onRenameChat, 
  onOpenSettings 
}) {
  const [editingChatId, setEditingChatId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const startEditing = (chat, e) => {
    e.stopPropagation();
    setEditingChatId(chat.id);
    setEditTitle(chat.title);
  };

  const cancelEditing = (e) => {
    e.stopPropagation();
    setEditingChatId(null);
    setEditTitle('');
  };

  const saveRename = (chatId, e) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameChat(chatId, editTitle.trim());
    }
    setEditingChatId(null);
  };

  return (
    <aside className="w-[260px] h-full bg-sidebar-bg border-r border-glass-border flex flex-col shrink-0 overflow-hidden select-none">
      {/* App Logo/Header */}
      <div className="p-4 flex items-center gap-2 border-b border-glass-border">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-accent-blue to-accent-purple flex items-center justify-center text-white font-bold">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-white tracking-wide">All-in-One AI</h1>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Multi-Modal Hub</p>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent-blue/10 to-accent-purple/10 border border-accent-blue/30 hover:border-accent-blue/60 text-white hover:bg-gradient-to-r hover:from-accent-blue/20 hover:to-accent-purple/20 rounded-xl transition-all duration-300 font-medium text-sm group"
        >
          <Plus className="w-4 h-4 text-accent-blue group-hover:scale-110 transition-transform" />
          New chat
        </button>
      </div>

      {/* Recent Chats Section Header */}
      <div className="px-4 py-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
        Recent Chats
      </div>

      {/* Chat History List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
        {chats.length === 0 ? (
          <div className="text-xs text-gray-500 text-center py-8">No chat history</div>
        ) : (
          chats.map((chat) => {
            const isActive = chat.id === activeChatId;
            const isEditing = chat.id === editingChatId;

            return (
              <div
                key={chat.id}
                onClick={() => !isEditing && onSelectChat(chat.id)}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-accent-blue/20 to-accent-purple/5 border border-accent-blue/30 text-white shadow-inner' 
                    : 'text-gray-400 hover:bg-white/[0.04] hover:text-white border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-accent-blue' : 'text-gray-500'}`} />
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveRename(chat.id, e);
                        if (e.key === 'Escape') cancelEditing(e);
                      }}
                      autoFocus
                      className="bg-transparent text-white border-b border-accent-blue focus:outline-none w-full text-sm py-0.5"
                    />
                  ) : (
                    <span className="truncate pr-1 text-sm">{chat.title}</span>
                  )}
                </div>

                {/* Edit & Delete Action Buttons */}
                {!isEditing && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                    <button
                      onClick={(e) => startEditing(chat, e)}
                      className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded transition-colors"
                      title="Rename Chat"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      className="p-1 text-gray-500 hover:text-rose-400 hover:bg-white/10 rounded transition-colors"
                      title="Delete Chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {isEditing && (
                  <div className="flex items-center gap-0.5 ml-1 shrink-0">
                    <button
                      onClick={(e) => saveRename(chat.id, e)}
                      className="p-1 text-emerald-400 hover:bg-white/10 rounded"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="p-1 text-rose-400 hover:bg-white/10 rounded"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Sidebar Footer with Settings Button */}
      <div className="p-3 border-t border-glass-border">
        <button
          onClick={onOpenSettings}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/[0.04] transition-all font-medium text-sm border border-transparent"
        >
          <div className="flex items-center gap-2.5">
            <Settings className="w-4.5 h-4.5" />
            Settings
          </div>
        </button>
      </div>
    </aside>
  );
}
