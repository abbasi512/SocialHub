'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import apiClient from '@/lib/api-client';
import { useSocket } from '@/hooks/useSocket';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send } from 'lucide-react';

interface ChatWindowProps {
  userId: string;
  contactId: string;
  contactName: string;
  contactAvatar?: string;
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  createdAt: string;
  sender?: {
    username: string;
    avatar?: string;
  };
}

export default function ChatWindow({
  userId,
  contactId,
  contactName,
}: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const { socket } = useSocket(userId);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Fetch initial message history
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/messages?receiverId=${contactId}`);
        setMessages(response.data.messages || []);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [contactId]);

  // Socket Events
  useEffect(() => {
    if (!socket) return;

    const onMessageReceive = (data: Message) => {
      // Only append if the message is from the person we are currently talking to
      if (data.senderId === contactId) {
        setMessages((prev) => [...prev, data]);
      }
    };

    const onTypingStatus = (data: { senderId: string; isTyping: boolean }) => {
      if (data.senderId === contactId) {
        setIsTyping(data.isTyping);
      }
    };

    socket.on('message:receive', onMessageReceive);
    socket.on('user:typing', onTypingStatus);

    return () => {
      socket.off('message:receive', onMessageReceive);
      socket.off('user:typing', onTypingStatus);
    };
  }, [socket, contactId]);

  const handleTyping = () => {
    if (!socket) return;

    // Send typing start
    socket.emit('user:typing', { senderId: userId, receiverId: contactId });

    // Clear existing timeout to stop typing
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    // Set timeout to send stop-typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('user:stop-typing', { senderId: userId, receiverId: contactId });
    }, 2000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const messageContent = newMessage.trim();

    if (!messageContent || !socket) return;

    try {
      // 1. Persist to DB
      const response = await apiClient.post('/messages', {
        receiverId: contactId,
        content: messageContent,
      });

      const savedMessage = response.data.message;

      // 2. Update local UI immediately
      setMessages((prev) => [...prev, savedMessage]);
      setNewMessage('');

      // 3. Inform the other user via Socket
      socket.emit('message:send', {
        senderId: userId,
        receiverId: contactId,
        content: messageContent,
      });

      // 4. Force stop typing indicator
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      socket.emit('user:stop-typing', { senderId: userId, receiverId: contactId });
      
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <Card className="h-full flex flex-col shadow-lg border-none bg-background">
      {/* Header */}
      <div className="p-4 border-b flex flex-col justify-center">
        <h3 className="font-bold text-lg">{contactName}</h3>
        <div className="h-4">
          {isTyping && (
            <p className="text-xs text-primary animate-pulse italic">
              {contactName} is typing...
            </p>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-zinc-950/50">
        {loading ? (
          <div className="flex justify-center items-center h-full text-muted-foreground">
            Loading...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center items-center h-full text-muted-foreground text-sm">
            No messages yet. Say hi!
          </div>
        ) : (
          messages.map((message, index) => {
            const isMe = message.senderId === userId;
            return (
              <div
                key={message.id || index}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2 rounded-2xl shadow-sm ${
                    isMe
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white dark:bg-zinc-800 text-foreground border rounded-tl-none'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className={`text-[10px] mt-1 text-right opacity-70`}>
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Footer */}
      <form onSubmit={handleSendMessage} className="p-4 border-t bg-background">
        <div className="flex gap-2 items-center">
          <Input
            type="text"
            autoFocus
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type your message..."
            className="flex-1 focus-visible:ring-blue-500"
          />
          <Button 
            type="submit" 
            disabled={!newMessage.trim()} 
            size="icon"
            className="rounded-full h-10 w-10 bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </Button>
        </div>
      </form>
    </Card>
  );
}