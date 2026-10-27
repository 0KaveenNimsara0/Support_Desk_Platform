import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles,
  LockKeyhole,
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  MessageSquare,
  Clock,
  PanelRightClose,
  PanelRightOpen,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { copilotApi } from '../../api';
import type { AIChatMessage, AIChatSession } from '../../types';
import { useAuth, useToast } from '../../hooks';
import { Spinner } from '../../components/common';
import { formatDate } from '../../utils';

const CopilotWorkspace: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [sessions, setSessions] = useState<AIChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoadingHistory, setIsLoadingHistory] = useState(enabled);
  const [isSending, setIsSending] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Suggested prompt pills (Gemini look)
  const suggestionCards = [
    {
      title: 'Billing Inquiry',
      desc: 'Explain duplicate payment refund policy and standard SLA',
      prompt: 'What is our standard policy and turnaround time for customer duplicate billing refunds?',
    },
    {
      title: 'Draft Ticket Reply',
      desc: 'Craft an empathetic message for an angry or frustrated customer',
      prompt: 'Draft an empathetic, reassuring response to a customer whose production service had downtime.',
    },
    {
      title: 'Security Guidance',
      desc: 'Summarize 2FA authenticator recovery steps from Knowledge Base',
      prompt: 'How do we verify and recover access for a customer who lost their 2FA authenticator device?',
    },
    {
      title: 'Ticket Triage Help',
      desc: 'Best practices for prioritizing high volume incident queues',
      prompt: 'Give me a concise triage checklist for prioritizing urgent vs high customer tickets.',
    },
  ];

  // Fetch conversation history
  const loadHistory = useCallback(async () => {
    if (!enabled) return;
    try {
      const historySessions = await copilotApi.getHistory();
      setSessions(historySessions);

    } catch (err) {
      console.error('Failed to load chat history:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [enabled]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Synchronize remote history.
    loadHistory();
  }, [loadHistory]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleStartNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setInputText('');
    textareaRef.current?.focus();
  };

  const handleSelectSession = (session: AIChatSession) => {
    setActiveSessionId(session.session_id);
    setMessages(session.messages);
  };

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!enabled) return;
    try {
      await copilotApi.deleteSession(sessionId);
      success('Chat session deleted.');
      setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
      if (activeSessionId === sessionId) {
        handleStartNewChat();
      }
    } catch {
      error('Failed to delete session.');
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!enabled || !text || isSending) return;

    // Optimistically append user message
    const tempUserMsg: AIChatMessage = {
      session_id: activeSessionId || 'temp',
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputText('');
    setIsSending(true);

    try {
      const res = await copilotApi.sendMessage({
        message: text,
        session_id: activeSessionId || undefined,
      });

      const assistantMsg: AIChatMessage = {
        session_id: res.session_id,
        role: 'assistant',
        content: res.reply,
        created_at: res.created_at,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setActiveSessionId(res.session_id);

      // Refresh history sidebar list
      await loadHistory();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to get AI response';
      error(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    success('Copied to clipboard!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="h-[calc(100vh-5rem)] flex flex-row overflow-hidden bg-white -m-6 sm:-m-8 lg:-m-10">
      {/* ============================================================== */}
      {/* MAIN CHAT AREA (LEFT / CENTER) */}
      {/* ============================================================== */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {/* Top Floating Mini Header */}
        <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white/95 backdrop-blur-xs z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900 tracking-tight">
                  Support Copilot
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  Assistant
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStartNewChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>

            {/* History Toggle Button */}
            <button
              type="button"
              onClick={() => setIsHistoryOpen(!isHistoryOpen)}
              className="p-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
              title={isHistoryOpen ? 'Collapse chat history' : 'Open chat history'}
            >
              {isHistoryOpen ? (
                <PanelRightClose className="w-4 h-4" />
              ) : (
                <PanelRightOpen className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Chat Scroll Container */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6">
          {messages.length === 0 ? (
            /* Gemini Welcome Screen */
            <div className="max-w-2xl mx-auto pt-10 sm:pt-16 pb-6 text-center space-y-8 animate-fadeIn">
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Hello, {user?.name?.split(' ')[0] || 'There'}
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-slate-400 font-medium max-w-md mx-auto">
                  How can I assist your support desk operations or customer inquiries today?
                </p>
              </div>

              {/* 4 Gemini-Style Suggestion Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-4">
                {suggestionCards.map((card, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(card.prompt)}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100 hover:border-slate-200 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {card.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-600 transition-all" />
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {card.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Message Stream */
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';

                return (
                  <div
                    key={idx}
                    className={`flex items-start gap-3.5 ${
                      isUser ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {/* Avatar */}
                    {isUser ? (
                      <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                        {user?.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt="User"
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <span>{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
                        )}
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}

                    {/* Bubble */}
                    <div
                      className={`group relative rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed ${
                        isUser
                          ? 'bg-slate-900 text-white rounded-tr-xs shadow-xs max-w-[85%] sm:max-w-[75%]'
                          : 'bg-slate-50/90 border border-slate-100 text-slate-800 rounded-tl-xs max-w-[90%] sm:max-w-[85%]'
                      }`}
                    >
                      <div className="whitespace-pre-wrap font-sans">{msg.content}</div>

                      {/* Assistant Bottom Toolbar */}
                      {!isUser && (
                        <div className="mt-3 pt-2 border-t border-slate-100/60 flex items-center justify-between text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {msg.created_at ? formatDate(msg.created_at) : 'Just now'}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleCopy(msg.content, idx)}
                            className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors inline-flex items-center gap-1 cursor-pointer"
                            title="Copy response"
                          >
                            {copiedIndex === idx ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-600">Copied</span>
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
              })}

              {/* Streaming/Typing indicator */}
              {isSending && (
                <div className="flex items-start gap-3.5 animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-3xl rounded-tl-xs px-5 py-3.5 text-xs text-slate-500 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                    <span>Copilot is generating response...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Floating Bottom Composer Bar */}
        <div className="p-4 sm:p-6 bg-gradient-to-t from-white via-white to-transparent shrink-0">
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-center bg-slate-50/90 border border-slate-200/80 rounded-full px-5 py-2 shadow-xs focus-within:border-slate-900 focus-within:bg-white focus-within:shadow-md transition-all">
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask AI Copilot anything (e.g. summarize policy, draft reply)..."
                disabled={isSending}
                className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none resize-none max-h-32 py-2 font-medium"
              />

              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={isSending || !inputText.trim()}
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center shadow-xs transition-all shrink-0 cursor-pointer disabled:cursor-not-allowed ml-2"
                title="Send Message"
              >
                <Send className="w-4 h-4 -translate-y-px translate-x-px" />
              </button>
            </div>

            <p className="text-[10px] text-center text-slate-400 mt-2 font-medium">
              AI Copilot suggestions are advisory. Press Enter to send, Shift+Enter for newline.
            </p>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* RIGHT SIDE PANEL: CONVERSATION HISTORY (User Explicit Request) */}
      {/* ============================================================== */}
      {isHistoryOpen && (
        <aside className="w-72 sm:w-80 border-l border-slate-100 bg-[#fafafa] flex flex-col shrink-0 h-full transition-all">
          {/* Header */}
          <div className="p-4 border-b border-slate-200/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Chat History
              </h3>
            </div>

            <button
              type="button"
              onClick={handleStartNewChat}
              className="p-1.5 rounded-full hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Start New Chat"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Session List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {isLoadingHistory ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
                <Spinner size="sm" className="text-slate-900" />
                <span>Loading sessions...</span>
              </div>
            ) : sessions.length === 0 ? (
              <div className="py-16 text-center px-4 text-slate-400 text-xs">
                <p className="font-semibold text-slate-600">No conversations yet</p>
                <p className="text-[11px] mt-1">Start chatting to see your session history here.</p>
              </div>
            ) : (
              sessions.map((sess) => {
                const isActive = activeSessionId === sess.session_id;

                return (
                  <div
                    key={sess.session_id}
                    onClick={() => handleSelectSession(sess)}
                    className={`w-full text-left p-3 rounded-2xl transition-all cursor-pointer group flex items-start justify-between gap-2 ${
                      isActive
                        ? 'bg-white shadow-xs border border-slate-200 font-bold text-slate-900'
                        : 'hover:bg-slate-200/60 text-slate-600'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs truncate">{sess.title}</p>
                      <p className="text-[10px] text-slate-400 font-normal mt-0.5 truncate">
                        {sess.last_message}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(sess.session_id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-opacity cursor-pointer shrink-0"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      )}
    </div>
  );
};


// Keep the existing workspace ready for activation without making AI/history requests.
export const AICopilotPage: React.FC = () => (
  <div className="relative min-h-[calc(100dvh-8rem)] rounded-2xl overflow-hidden">
    <div inert aria-hidden="true" data-testid="copilot-placeholder" className="blur-[5px] opacity-45 pointer-events-none select-none p-6 sm:p-8 lg:p-10">
      <CopilotWorkspace enabled={false} />
    </div>
    <div className="absolute inset-0 flex items-center justify-center bg-white/30 p-5">
      <section aria-labelledby="copilot-coming-soon" className="w-full max-w-md rounded-3xl border border-violet-100 bg-white/95 p-8 text-center shadow-xl shadow-slate-200/60">
        <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center"><LockKeyhole size={25} /></div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 bg-violet-50 rounded-full px-3 py-1"><Sparkles size={13} /> Coming soon</span>
        <h1 id="copilot-coming-soon" className="text-2xl font-bold text-slate-900 mt-4">AI conversations are on the way</h1>
        <p className="text-sm text-slate-500 leading-relaxed mt-3">Chat with your support copilot when the AI feature is available. Conversations and chat history are currently unavailable.</p>
        <Link to="/articles" className="inline-flex mt-6 px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-slate-700">Browse Knowledge Base</Link>
      </section>
    </div>
  </div>
);
