import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import {
  MessageSquare,
  Send,
  Search,
  Plus,
  User,
  Shield,
  Clock,
  Sparkles,
  ArrowLeft
} from 'lucide-react';

export default function MessagesView() {
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    currentUser,
    users,
    sendMessage,
    startConversationWith,
    navigateToProfile
  } = useApp();

  const [messageText, setMessageText] = useState('');
  const [searchConv, setSearchConv] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const activeConv = conversations.find(c => c.id === activeConversationId) || conversations[0];
  const participant = activeConv ? users.find(u => u.id === activeConv.participantId) : null;

  const filteredConversations = conversations.filter(c =>
    c.participantName.toLowerCase().includes(searchConv.toLowerCase()) ||
    c.participantCourse.toLowerCase().includes(searchConv.toLowerCase()) ||
    (c.messages.length > 0 && c.messages[c.messages.length - 1].text.toLowerCase().includes(searchConv.toLowerCase()))
  );

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConv) return;
    sendMessage(activeConv.participantId, messageText);
    setMessageText('');
  };

  const selectConversation = (id) => {
    setActiveConversationId(id);
    setMobileChatOpen(true);
  };

  return (
    <div className="w-full h-[calc(100vh-60px)] md:h-screen flex flex-col overflow-hidden bg-white dark:bg-[#15202B]">
      {/* Top Header */}
      <div className="p-4 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          {mobileChatOpen && (
            <button
              onClick={() => setMobileChatOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-zinc-500 hover:text-black dark:hover:text-white"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h1 className="text-base md:text-lg font-black tracking-tight text-zinc-950 dark:text-zinc-50 flex items-center space-x-2">
              <MessageSquare size={18} />
              <span>AIET Direct Messages</span>
            </h1>
            <p className="text-xs text-zinc-500">
              Private inter-student collaboration & project sync
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowNewChatModal(true)}
          className="px-3 py-1.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white text-xs font-bold hover:opacity-90 flex items-center space-x-1"
        >
          <Plus size={14} />
          <span>New Chat</span>
        </button>
      </div>

      {/* 2-Column Split: Conversations list on left, chat thread on right */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left List of Conversations */}
        <div
          className={`${
            mobileChatOpen ? 'hidden md:flex' : 'flex'
          } flex-col w-full md:w-80 lg:w-88 border-r border-[#E1E8ED] dark:border-[#38444D] overflow-y-auto shrink-0`}
        >
          {/* Search conversations */}
          <div className="p-3 border-b border-[#E1E8ED] dark:border-[#38444D]">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchConv}
                onChange={(e) => setSearchConv(e.target.value)}
                placeholder="Search messages or students..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Conversation Items */}
          <div className="divide-y divide-zinc-100 dark:divide-zinc-900 flex-1 overflow-y-auto">
            {filteredConversations.map((conv) => {
              const isSelected = activeConv && activeConv.id === conv.id;
              const lastMsg = conv.messages[conv.messages.length - 1];
              const pUser = users.find(u => u.id === conv.participantId);

              return (
                <div
                  key={conv.id}
                  onClick={() => selectConversation(conv.id)}
                  className={`p-3.5 cursor-pointer transition-colors flex items-start space-x-3 ${
                    isSelected
                      ? 'bg-[#F5F8FA] dark:bg-[#192734]'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-950/60'
                  }`}
                >
                  <Avatar
                    user={pUser || { name: conv.participantName, avatar: conv.participantAvatar }}
                    size="md"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-xs text-zinc-950 dark:text-zinc-50 truncate">
                        {conv.participantName}
                      </span>
                      {lastMsg && (
                        <span className="text-[10px] text-zinc-400">
                          {new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] text-zinc-500 truncate mb-1">
                      {pUser ? pUser.course.split(' ')[0] : conv.participantCourse}
                    </div>

                    {lastMsg ? (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
                        {lastMsg.senderId === currentUser?.id ? 'You: ' : ''}
                        {lastMsg.text}
                      </p>
                    ) : (
                      <p className="text-xs text-zinc-400 italic">No messages yet</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Active Chat Pane */}
        <div
          className={`${
            !mobileChatOpen ? 'hidden md:flex' : 'flex'
          } flex-1 flex-col h-full bg-white dark:bg-[#15202B] overflow-hidden`}
        >
          {activeConv && participant ? (
            <>
              {/* Active Chat Header */}
              <div className="p-3.5 border-b border-[#E1E8ED] dark:border-[#38444D] flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-950/70 shrink-0">
                <div
                  onClick={() => navigateToProfile(participant.id)}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <Avatar user={participant} size="md" />
                  <div>
                    <div className="font-bold text-xs md:text-sm text-zinc-950 dark:text-zinc-50 hover:underline">
                      {participant.name}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      {participant.course} ({participant.year})
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigateToProfile(participant.id)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                >
                  View Profile
                </button>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                {activeConv.messages.map((msg) => {
                  const isMe = msg.senderId === currentUser?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs md:text-sm ${
                          isMe
                            ? 'bg-black text-white dark:bg-white dark:text-black rounded-tr-xs'
                            : 'bg-[#F5F8FA] dark:bg-[#192734] text-zinc-900 dark:text-zinc-100 rounded-tl-xs border border-[#E1E8ED] dark:border-[#38444D]'
                        }`}
                      >
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      </div>
                      <span className="text-[10px] text-zinc-400 mt-1 px-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Message Composer */}
              <form onSubmit={handleSend} className="p-3 border-t border-[#E1E8ED] dark:border-[#38444D] flex items-center space-x-2 shrink-0">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Message ${participant.name.split(' ')[0]}...`}
                  className="flex-1 px-4 py-2.5 rounded-xl text-xs md:text-sm bg-[#F5F8FA] dark:bg-[#192734] border border-[#E1E8ED] dark:border-[#38444D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs disabled:opacity-40 hover:opacity-90 transition-opacity flex items-center space-x-1"
                >
                  <Send size={13} />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500">
              <MessageSquare size={36} className="mb-2 text-zinc-300 dark:text-zinc-700" />
              <p className="text-sm font-semibold">Select a conversation or start a new chat</p>
            </div>
          )}
        </div>
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-[#E1E8ED] dark:border-[#38444D]">
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">
                Start Chat with AIET Student
              </h3>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="text-xs text-zinc-500 hover:text-black dark:hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {users
                .filter(u => u.id !== currentUser?.id)
                .map((u) => (
                  <div
                    key={u.id}
                    onClick={() => {
                      startConversationWith(u.id);
                      setShowNewChatModal(false);
                      setMobileChatOpen(true);
                    }}
                    className="p-3 rounded-xl border border-[#E1E8ED] dark:border-[#38444D] hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer flex items-center space-x-3"
                  >
                    <Avatar user={u} size="sm" />
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-zinc-900 dark:text-white truncate">
                        {u.name}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {u.course} ({u.year})
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
