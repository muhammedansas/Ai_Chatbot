import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import InputArea from './components/InputArea';
import SettingsModal from './components/SettingsModal';
import { fetchChatResponse, executeMultimodalAPI } from './services/api';

// Pre-filled fallback API key from original script.js
const DEFAULT_API_KEY = import.meta.env.API_TOKEN;

export default function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [selectedModelIndex, setSelectedModelIndex] = useState('auto');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Initialize and load state from localStorage
  useEffect(() => {
    const savedChats = localStorage.getItem('ai_chats');
    const savedActiveId = localStorage.getItem('ai_active_chat_id');
    const savedApiKey = localStorage.getItem('ai_api_key');
    const savedModelIdx = localStorage.getItem('ai_selected_model_index');

    if (savedChats) {
      const parsed = JSON.parse(savedChats);
      setChats(parsed);
      if (savedActiveId && parsed.some(c => c.id === savedActiveId)) {
        setActiveChatId(savedActiveId);
      } else if (parsed.length > 0) {
        setActiveChatId(parsed[0].id);
      }
    } else {
      // Create first empty chat
      const firstChatId = 'chat_' + Date.now();
      const initialChats = [{
        id: firstChatId,
        title: 'New chat',
        messages: []
      }];
      setChats(initialChats);
      setActiveChatId(firstChatId);
      localStorage.setItem('ai_chats', JSON.stringify(initialChats));
      localStorage.setItem('ai_active_chat_id', firstChatId);
    }

    // Set API Key: Use saved key, fallback to default key, then save to localStorage if missing
    if (savedApiKey) {
      setApiKey(savedApiKey);
    } else {
      setApiKey(DEFAULT_API_KEY);
      localStorage.setItem('ai_api_key', DEFAULT_API_KEY);
    }

    if (savedModelIdx !== null) {
      setSelectedModelIndex(savedModelIdx === 'auto' ? 'auto' : parseInt(savedModelIdx, 10));
    }
  }, []);

  // Save changes to chats
  const updateChatsState = (newChats) => {
    setChats(newChats);
    localStorage.setItem('ai_chats', JSON.stringify(newChats));
  };

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('ai_api_key', key);
  };

  const handleSelectModel = (val) => {
    setSelectedModelIndex(val);
    localStorage.setItem('ai_selected_model_index', val.toString());
  };

  const handleNewChat = () => {
    const newId = 'chat_' + Date.now();
    const newChat = {
      id: newId,
      title: 'New chat',
      messages: []
    };
    const updated = [newChat, ...chats];
    updateChatsState(updated);
    setActiveChatId(newId);
    setMobileSidebarOpen(false);
  };

  const handleDeleteChat = (chatId) => {
    const updated = chats.filter(c => c.id !== chatId);
    updateChatsState(updated);

    if (activeChatId === chatId) {
      if (updated.length > 0) {
        setActiveChatId(updated[0].id);
      } else {
        const newId = 'chat_' + Date.now();
        const initial = [{
          id: newId,
          title: 'New chat',
          messages: []
        }];
        updateChatsState(initial);
        setActiveChatId(newId);
      }
    }
  };

  const handleRenameChat = (chatId, newTitle) => {
    const updated = chats.map(c => c.id === chatId ? { ...c, title: newTitle } : c);
    updateChatsState(updated);
  };

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
    setMobileSidebarOpen(false);
  };

  // Main sending message sequence
  const handleSendMessage = async (overridePrompt) => {
    const promptToSend = (overridePrompt || input).trim();
    if (!promptToSend) return;

    if (!overridePrompt) {
      setInput('');
    }

    const currentChat = chats.find(c => c.id === activeChatId);
    if (!currentChat) return;

    // Create User Message
    const userMsg = {
      id: 'msg_user_' + Date.now(),
      role: 'user',
      type: 'text',
      content: promptToSend
    };

    // Update active chat with User Message
    let updatedMessages = [...currentChat.messages, userMsg];
    let chatTitle = currentChat.title;

    // Auto rename new chats based on first user prompt
    if (currentChat.messages.length === 0) {
      chatTitle = promptToSend.slice(0, 30) + (promptToSend.length > 30 ? '...' : '');
    }

    const newChatsList = chats.map(c =>
      c.id === activeChatId
        ? { ...c, title: chatTitle, messages: updatedMessages }
        : c
    );
    updateChatsState(newChatsList);
    setIsTyping(true);

    try {
      // Map React messages to raw JSON history string for OpenRouter context
      const historyForAPI = updatedMessages.map(msg => {
        if (msg.role === 'user') {
          return { role: 'user', content: msg.content };
        } else {
          // Re-create the expected JSON format the model returns so it retains memory
          let rawJson = '';
          if (msg.type === 'image') {
            rawJson = JSON.stringify({ type: 'image', prompt: msg.prompt });
          } else if (msg.type === 'video') {
            rawJson = JSON.stringify({ type: 'video', prompt: msg.prompt });
          } else if (msg.type === 'audio') {
            rawJson = JSON.stringify({ type: 'audio', prompt: msg.prompt });
          } else {
            rawJson = JSON.stringify({ type: 'text', content: msg.content });
          }
          return { role: 'assistant', content: rawJson };
        }
      });

      // Fetch chatbot text response
      const apiResponse = await fetchChatResponse(
        historyForAPI,
        apiKey,
        selectedModelIndex,
        (rotatedModelIdx) => {
          // Callback if model rotated in auto mode
          console.log(`API rotated model to index: ${rotatedModelIdx}`);
        }
      );

      // Parse JSON intent from LLM output
      let parsedData = null;
      try {
        const jsonMatch = apiResponse.rawContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedData = JSON.parse(jsonMatch[0]);
        } else {
          parsedData = JSON.parse(apiResponse.rawContent);
        }
      } catch (e) {
        // Fallback to text mode
        parsedData = { type: 'text', content: apiResponse.rawContent };
      }

      setIsTyping(false);

      // Handle multimodal response branches
      if (parsedData.type === 'text') {
        const textMsg = {
          id: 'msg_ai_' + Date.now(),
          role: 'assistant',
          type: 'text',
          content: parsedData.content || parsedData.prompt || ''
        };
        addAIMessage(textMsg);

      } else if (parsedData.type === 'image') {
        const imageLoaderMsgId = 'msg_ai_img_' + Date.now();
        const imageLoaderMsg = {
          id: imageLoaderMsgId,
          role: 'assistant',
          type: 'image',
          prompt: parsedData.prompt,
          loading: true
        };

        // Add loading block
        addAIMessage(imageLoaderMsg);

        // Fetch image asynchronously
        try {
          const imgUrl = await executeMultimodalAPI(parsedData, apiKey);
          updateAIMessage(imageLoaderMsgId, { mediaUrl: imgUrl, loading: false });
        } catch (err) {
          updateAIMessage(imageLoaderMsgId, { error: err.message, loading: false });
        }

      } else if (parsedData.type === 'video') {
        const videoLoaderMsgId = 'msg_ai_vid_' + Date.now();
        const videoLoaderMsg = {
          id: videoLoaderMsgId,
          role: 'assistant',
          type: 'video',
          prompt: parsedData.prompt,
          loading: true
        };

        // Add loading block
        addAIMessage(videoLoaderMsg);

        // Fetch GIPHY GIF asynchronously
        try {
          const gifData = await executeMultimodalAPI(parsedData, apiKey);
          updateAIMessage(videoLoaderMsgId, {
            mediaUrl: gifData.gifUrl,
            prompt: gifData.title,
            loading: false
          });
        } catch (err) {
          updateAIMessage(videoLoaderMsgId, { error: err.message, loading: false });
        }

      } else if (parsedData.type === 'audio') {
        const audioMsg = {
          id: 'msg_ai_aud_' + Date.now(),
          role: 'assistant',
          type: 'audio',
          prompt: parsedData.prompt
        };
        addAIMessage(audioMsg);
      }

    } catch (err) {
      setIsTyping(false);
      const errMsg = {
        id: 'msg_ai_err_' + Date.now(),
        role: 'assistant',
        type: 'text',
        content: `❌ System Error: ${err.message}`
      };
      addAIMessage(errMsg);
    }
  };

  // Helper to append AI messages
  const addAIMessage = (newMsg) => {
    const updatedChatsList = chats.map(c => {
      if (c.id === activeChatId) {
        return {
          ...c,
          messages: [...c.messages, newMsg]
        };
      }
      return c;
    });
    updateChatsState(updatedChatsList);
  };

  // Helper to update specific asynchronous AI message contents
  const updateAIMessage = (msgId, properties) => {
    const updatedChatsList = chats.map(c => {
      if (c.id === activeChatId) {
        return {
          ...c,
          messages: c.messages.map(m => m.id === msgId ? { ...m, ...properties } : m)
        };
      }
      return c;
    });
    updateChatsState(updatedChatsList);
  };

  const activeChat = chats.find(c => c.id === activeChatId);

  return (
    <div className="flex h-screen w-screen bg-chat-bg overflow-hidden text-gray-200">
      {/* Desktop Sidebar */}
      <div className="hidden md:block h-full">
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onRenameChat={handleRenameChat}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      </div>

      {/* Mobile Sidebar overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden animate-fade-in">
          {/* Backdrop blur clickoff */}
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="relative w-[260px] h-full shadow-2xl">
            <Sidebar
              chats={chats}
              activeChatId={activeChatId}
              onSelectChat={handleSelectChat}
              onNewChat={handleNewChat}
              onDeleteChat={handleDeleteChat}
              onRenameChat={handleRenameChat}
              onOpenSettings={() => {
                setSettingsOpen(true);
                setMobileSidebarOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 h-full flex flex-col min-w-0 bg-chat-bg relative">
        <Header
          selectedModelIndex={selectedModelIndex}
          onSelectModel={handleSelectModel}
          hasApiKey={!!apiKey && apiKey !== DEFAULT_API_KEY}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        <ChatWindow
          messages={activeChat ? activeChat.messages : []}
          isTyping={isTyping}
          apiKey={apiKey}
          onSelectSuggestion={handleSendMessage}
        />

        <InputArea
          input={input}
          setInput={setInput}
          onSubmit={() => handleSendMessage()}
          isDisabled={isTyping}
        />
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}
