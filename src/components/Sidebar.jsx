import { useState } from 'react';
import { Plus, MessageSquare, Trash2, Edit2, Check, X, Sparkles } from 'lucide-react';

export default function Sidebar({ 
  chats, 
  activeChatId, 
  onSelectChat, 
  onNewChat, 
  onDeleteChat, 
  onRenameChat 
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
      <div className="p-4 flex items-center gap-2 border-b border-glass-border bg-sidebar-bg">
        <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-zinc-100 font-bold shadow-sm">
          <Sparkles className="w-4 h-4 text-zinc-300" />
        </div>
        <div>
          <h1 className="text-sm font-semibold text-zinc-100 tracking-wide">All-in-One AI</h1>
          <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Multi-Modal Hub</p>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700/80 text-zinc-200 hover:text-white hover:bg-zinc-800/20 rounded-xl transition-all duration-200 font-semibold text-sm group shadow-sm"
        >
          <Plus className="w-4 h-4 text-zinc-400 group-hover:text-zinc-200 group-hover:scale-105 transition-transform" />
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
                    ? 'bg-zinc-800 border border-zinc-700/60 text-white shadow-sm' 
                    : 'text-zinc-400 hover:bg-white/[0.02] hover:text-white border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-zinc-200' : 'text-zinc-500'}`} />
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

      {/* Sidebar Footer: Simple copyright / version */}
      <div className="p-3.5 border-t border-glass-border flex items-center justify-center">
        <span className="text-[10px] text-zinc-600 font-medium tracking-wide">All-in-One AI v1.0</span>
      </div>
    </aside>
  );
}
