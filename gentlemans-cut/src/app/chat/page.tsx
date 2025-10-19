'use client';

import { useState, useEffect } from 'react';
import ChatInterface from '@/components/chat/ChatInterface';
import { v4 as uuidv4 } from 'uuid';

export default function ChatPage() {
  const [sessionId, setSessionId] = useState<string>('');

  useEffect(() => {
    const storedSessionId = localStorage.getItem('chatSessionId');
    if (storedSessionId) {
      setSessionId(storedSessionId);
    } else {
      const newSessionId = uuidv4();
      localStorage.setItem('chatSessionId', newSessionId);
      setSessionId(newSessionId);
    }
  }, []);

  if (!sessionId) return null;

  return (
    <main className="min-h-screen bg-gray-50">
      <ChatInterface sessionId={sessionId} />
    </main>
  );
}
