'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UsageHistory, useUsageHistory } from '@/components/usage-history';
import { DebugPanel } from '@/components/debug-panel';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { usePuter } from '@/hooks/use-puter';
import { 
  MessageCircle, 
  Image, 
  FileText, 
  Volume2, 
  Upload, 
  Database, 
  Globe,
  Zap,
  Brain,
  Camera,
  Mic,
  Cloud, 
  Cpu, 
  Sparkles,
  History
} from 'lucide-react';

interface MainServicesProps {
  services: Array<{
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    category: string;
    models?: string[];
  }>;

export function MainServices({ services }: MainServicesProps) {
  const { uploadFile, isReady, isLoading, error } = usePuter();
  const { records, addRecord, clearHistory } = useUsageHistory();
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* AI Chat Tab */}
      <TabsContent value="chat" className="space-y-6">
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
                  value={selectedChatModel} 
                  onChange={(e) => setSelectedChatModel(e.target.value)}
                  className="px-3 py-2 border rounded-md bg-background"
                >
                  {chatServices.flatMap(service => 
                    service.models?.map(model => (
                      <option key={model} value={model}>
                        {service.name} - {model}
                      </option>
                    ))}
                ))}
              </select>
            </div>
            
            <ScrollArea className="h-96 border rounded-md p-4">
              {records.length === 0 ? (
                <p className="text-muted-foreground text-center">Start a conversation...</p>
              ) : (
                <div className="space-y-4">
                  {records.map((msg, idx) => (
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
                  </div>
                ))}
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
            </div>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Generated Images</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 border rounded-md p-4">
                {images.length === 0 ? (
                  <p className="text-muted-foreground text-center">No images generated yet</p>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {images.map((img, idx) => (
                      <div key={idx} className="space-y-2">
                        <img src={img} alt={`Generated image ${idx + 1}: ${imagePrompt}`} className="w-full rounded-lg" />
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => downloadImage(img, idx)}
                        >
                          Download Image
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* Utility Tab */}
      <TabsContent value="utility" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* OCR */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                OCR
              </CardTitle>
              <CardDescription>
                Extract text from images
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Input 
                  value={ocrImageUrl} 
                  onChange={(e) => setOcrImageUrl(e.target.value)}
                  placeholder="Enter image URL..."
                  className="w-full"
                />
                <Button 
                  onClick={handleOCR} 
                  disabled={loading || !isReady}
                  className="w-full"
                >
                  {loading ? 'Extracting...' : 'Extract Text'}
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Alert>
                  <AlertDescription>
                    <AlertDescription>
                      {ocrResult ? (
                        <span className="text-green-600">✅ Text extracted successfully</span>
                      ) : (
                        <span className="text-red-600">No text found</span>
                      )}
                  </AlertDescription>
                </Alert>
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handleOCR} 
                    disabled={loading || !isReady}
                    className="w-full"
                  >
                    Test OCR
                  </Button>
                  <Button 
                    onClick={() => setOcrImageUrl('')}
                    className="w-full"
                  >
                    Clear URL
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Alert>
                  <AlertDescription>
                    <AlertDescription>
                      {ttsResult ? (
                        <span className="text-green-600">✅ Speech generated</span>
                      ) : (
                        <span className="text-red-600">No audio generated</span>
                      )}
                  </AlertDescription>
                </Alert>
                <div className="flex items-center gap-2">
                  <Button 
                    onClick={handleTTS} 
                    disabled={loading || !isReady}
                    className="w-full"
                  >
                    {loading ? 'Generating...' : 'Generate Speech'}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
          
          {/* Game Cloud Save Tab */}
          <TabsContent value="game-save" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Game Cloud Save
                  </CardTitle>
                  <CardDescription>
                    Save game progress to cloud
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium mb-2">Game ID:</label>
                    <input 
                      type="text" 
                      value={gameId} 
                      onChange={(e) => setGameId(e.target.value)}
                      placeholder="Enter game ID" 
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </label>
                    <div className="flex items-center gap-2">
                      <Button 
                        onClick={() => handleGameCloudSave()} 
                        disabled={loading || !isReady}
                        className="w-full"
                      >
                        {loading ? 'Saving...' : 'Save Game'}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Progress:</label>
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-full rounded-l-md"
                          style={{ width: `${Math.min(100, uploadProgress * 3.2}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      {/* All Services Tab */}
      <TabsContent value="services" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(service => (
            <Card key={service.id} className="hover:shadow-lg transition-shadow-md hover:shadow-xl">
              <CardHeader className="p-4">
                <div className="flex items-center gap-2">
                  {service.icon}
                  <span className="font-semibold">{service.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {service.category === 'chat' ? 'AI' : 'Utility'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">
                  {service.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      {/* History Tab */}
      <TabsContent value="history" className="space-y-6">
        <UsageHistory 
          records={records.map(msg => ({
            ...msg,
            id: `${msg.timestamp.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: msg.timestamp
          }))} 
          onClear={clearHistory}
          onExport={exportChatHistory}
        />
      </TabsContent>
    </Tabs>

    <Alert className="mt-6">
      <Alert>
        <AlertDescription>
          <AlertDescription>
            <strong>🚀 Platform Status: FULLY OPERATIONAL!</AlertDescription>
        </AlertDescription>
        <AlertDescription>
          <AlertDescription>
          <strong>Available Services:</AlertDescription>
          <AlertDescription>
            <span className="text-green-600">✅ AI Chat</AlertDescription>
            <span className="text-blue-600">✅ Image Generation</AlertDescription>
            <span className="text-purple-600">✅ OCR</AlertDescription>
            <span className="text-orange-600">✅ Text-to-Speech</AlertDescription>
            <span className="text-cyan-600">✅ Cloud Storage</AlertDescription>
            <span className="text-green-600">✅ File Upload</AlertDescription>
            <span className="text-blue-600">✅ KV Store</AlertDescription>
            <span className="text-green-600">✅ Free Hosting</AlertDescription>
            <span className="text-purple-600">✅ Backend for AI</AlertDescription>
            <span className="text-green-600">✅ Game Cloud Save</AlertDescription>
          </AlertDescription>
        </Alert>
      </Alert>
    </div>
  </div>
}