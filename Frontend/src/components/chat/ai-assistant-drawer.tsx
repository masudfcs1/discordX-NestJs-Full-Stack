'use client';

import React, { useState } from 'react';
import { Bot, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { useAiChatMutation, useAiSummarizeMutation } from '@/services/api/ai-api';
import { toggleAiAssistant } from '@/store/slices/ui-slice';

export function AiAssistantDrawer({ recentMessages }: { recentMessages: string[] }) {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((s) => s.ui.showAiAssistant);
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [aiChat, { isLoading: chatting }] = useAiChatMutation();
  const [aiSummarize, { isLoading: summarizing }] = useAiSummarizeMutation();

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const text = prompt.trim();
    setPrompt('');
    setMessages((prev) => [...prev, { role: 'user', text }]);
    try {
      const res = await aiChat({ prompt: text }).unwrap();
      setMessages((prev) => [...prev, { role: 'ai', text: res.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', text: 'Failed to reach AI service.' }]);
    }
  };

  const handleSummarize = async () => {
    try {
      const res = await aiSummarize({ messages: recentMessages }).unwrap();
      setMessages((prev) => [...prev, { role: 'ai', text: res.summary }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'ai', text: 'Could not summarize messages.' }]);
    }
  };

  return (
    <aside className="flex w-80 shrink-0 flex-col border-l border-[#1e1f22] bg-[#2b2d31]">
      <div className="flex items-center justify-between px-4 h-12 border-b border-[#1e1f22]">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Bot className="h-4 w-4 text-[#5865f2]" />
          DiscordX AI
        </div>
        <button
          type="button"
          onClick={() => dispatch(toggleAiAssistant())}
          className="text-[#949ba4] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-3 border-b border-[#1e1f22]">
        <Button
          size="sm"
          variant="secondary"
          className="w-full gap-1.5"
          onClick={handleSummarize}
          disabled={summarizing || recentMessages.length === 0}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {summarizing ? 'Summarizing...' : 'Summarize Channel'}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-[#949ba4] text-center mt-8">
            Ask DiscordX AI anything or summarize the current channel.
          </p>
        )}
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-lg p-2.5 text-xs ${
              m.role === 'user'
                ? 'bg-[#5865f2] text-white ml-6'
                : 'bg-[#1e1f22] text-[#dbdee1] mr-4'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-[#1e1f22] flex gap-2">
        <Input
          placeholder="Ask AI..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="h-9 text-xs"
        />
        <Button type="submit" size="sm" disabled={chatting}>
          Send
        </Button>
      </form>
    </aside>
  );
}
