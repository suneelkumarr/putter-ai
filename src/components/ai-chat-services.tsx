'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { usePuter } from '@/hooks/use-puter';
import { ChatMessage } from '@/app/page';
import { History } from 'lucide-react';

interface AIChatServicesProps {
  services: Array<{
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    models: string[];
  }>;
}

export function AIChatServices({ services }: AIChatProps) {
  const { chat, isReady, isLoading, error } = usePuter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');

  const handleSendMessage = async () => {
    if (!input.trim() || !isReady) return;
    
    const startTime = Date.now();
    
    try {
      const response = await chat(input, { model: selectedModel });
      
      const newMessage: ChatMessage = {
        role: 'assistant',
        content: response.message?.content?.[0]?.text || response.content || 'No response',
        model: selectedModel,
        timestamp: new Date()
      };
      
      setMessages(prev => [
        ...prev,
        { role: 'user', content: input, model: selectedModel, timestamp: new Date() },
        newMessage
      ]);
      
      setInput('');
    } catch (err: any) {
      console.error('Chat error:', err);
    } finally {
      const duration = Date.now() - startTime;
      console.log(`Chat completed in ${duration}ms`);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const exportChatHistory = () => {
    const history = messages.map(msg => ({
      ...msg,
      id: `${msg.timestamp.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: msg.timestamp
    }));
    
    // Save to KV store
    try {
      const { setItem } = usePuter();
      await setItem('chat-history', history);
    } catch (err) {
      console.error('Failed to save chat history:', err);
    }
    
    return history;
  };

  const chatServices = services.filter(s => s.category === 'chat');
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            AI Chat Interface
          </CardTitle>
          <CardDescription>
            Chat with various AI models
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <select 
              value={selectedModel} 
              onChange={(e) => setSelectedChatModel(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
            >
              {chatServices.flatMap(service => 
                service.models?.map(model => (
                  <option key={model} value={model}>
                    {service.name} - {model}
                  </option>
                ))
              ))}
            </select>
          </div>
          
          <ScrollArea className="h-96 border rounded-md p-4">
            {messages.length === 0 ? (
              <p className="text-muted-foreground text-center">Start a conversation...</p>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-lg ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted'
                    }`}>
                      <MarkdownRenderer content={msg.content} />
                      <p className="text-xs opacity-70 mt-2">{msg.model}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          
          <div className="flex gap-2">
            <Button 
              onClick={handleSendMessage} 
              disabled={loading || !isReady}
              className="w-full"
            >
              {loading ? 'Sending...' : 'Send'}
            </Button>
            <Button 
              onClick={clearChat}
              variant="outline"
              className="w-full"
            >
              Clear Chat
            </Button>
          </div>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Available Models</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {chatServices.map(service => (
                <div key={service.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    {service.icon}
                    <span className="font-medium">{service.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 ml-7">
                    {service.models?.map(model => (
                      <Badge key={model} variant="outline" className="text-xs">
                        {model}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <UsageHistory 
        records={messages.map(msg => ({
          ...msg,
          id: `${msg.timestamp.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: msg.timestamp
        }))} 
        onClear={clearChat}
        onExport={exportChatHistory}
      />
    </div>
  );
}