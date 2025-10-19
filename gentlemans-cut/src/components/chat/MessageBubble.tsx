'use client';

import { format } from 'date-fns';

interface MessageBubbleProps {
  message: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  isLoading?: boolean;
}

export default function MessageBubble({
  message,
  role,
  timestamp,
  isLoading = false,
}: MessageBubbleProps) {
  const isAssistant = role === 'assistant';

  return (
    <div className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[80%] rounded-lg p-4 ${
          isAssistant
            ? 'bg-white border border-british-racing-green/20'
            : 'bg-british-racing-green text-white'
        }`}
      >
        {isAssistant && (
          <div className="text-xs font-semibold text-lime mb-1">
            Reggie
          </div>
        )}
        <div className="whitespace-pre-wrap break-words">
          {isLoading ? (
            <div className="flex space-x-2">
              <div className="w-2 h-2 bg-british-racing-green rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-british-racing-green rounded-full animate-bounce delay-100" />
              <div className="w-2 h-2 bg-british-racing-green rounded-full animate-bounce delay-200" />
            </div>
          ) : (
            message
          )}
        </div>
        <div
          className={`text-xs mt-2 ${
            isAssistant ? 'text-gray-500' : 'text-lime-light'
          }`}
        >
          {format(timestamp, 'HH:mm')}
        </div>
      </div>
    </div>
  );
}
