'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
  History,
  Bug
} from 'lucide-react';

interface Service {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  models?: string[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  model: string;
  timestamp: Date;
}

export default function PuterPlatform() {
  const { isReady, isLoading, error: puterError, chat, generateImage, extractTextFromImage, playSpeech, imageToDataURL, downloadImage } = usePuter();
  const { records, addRecord, clearHistory } = useUsageHistory();
  
  const [activeTab, setActiveTab] = useState('chat');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [selectedChatModel, setSelectedChatModel] = useState('gpt-4o-mini');
  
  // Image generation states
  const [imagePrompt, setImagePrompt] = useState('');
  const [selectedImageModel, setSelectedImageModel] = useState('dall-e-3');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  
  // OCR states
  const [ocrImageUrl, setOcrImageUrl] = useState('');
  const [ocrResult, setOcrResult] = useState('');
  
  // TTS states
  const [ttsText, setTtsText] = useState('');
  const [selectedTtsModel, setSelectedTtsModel] = useState('default');

  const services: Service[] = [
    // AI Chat Services
    { id: 'openai', name: 'OpenAI GPT', description: 'GPT-4o, GPT-5, o1, o3 models', icon: <Brain className="w-5 h-5" />, category: 'chat', models: ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo', 'o1-preview', 'o1-mini'] },
    { id: 'claude', name: 'Claude', description: 'Claude Sonnet, Opus models', icon: <Sparkles className="w-5 h-5" />, category: 'chat', models: ['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307', 'claude-3-opus-20240229'] },
    { id: 'gemini', name: 'Gemini', description: 'Google Gemini models', icon: <Zap className="w-5 h-5" />, category: 'chat', models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-pro'] },
    { id: 'llama', name: 'Llama', description: 'Meta Llama models', icon: <Cpu className="w-5 h-5" />, category: 'chat', models: ['llama-3.1-8b', 'llama-3.1-70b', 'llama-3.2-3b'] },
    { id: 'deepseek', name: 'DeepSeek', description: 'DeepSeek AI models', icon: <Brain className="w-5 h-5" />, category: 'chat', models: ['deepseek-chat', 'deepseek-coder'] },
    { id: 'grok', name: 'Grok', description: 'xAI Grok models', icon: <Zap className="w-5 h-5" />, category: 'chat', models: ['grok-beta'] },
    { id: 'perplexity', name: 'Perplexity', description: 'Perplexity AI models', icon: <Globe className="w-5 h-5" />, category: 'chat', models: ['perplexity-online'] },
    { id: 'nano-banana', name: 'Nano Banana', description: 'Nano Banana AI models', icon: <Sparkles className="w-5 h-5" />, category: 'chat', models: ['nano-banana-1', 'nano-banana-2'] },
    { id: 'openrouter', name: 'OpenRouter', description: 'OpenRouter API access', icon: <Globe className="w-5 h-5" />, category: 'chat', models: ['openrouter', 'anthropic/claude-3.5-sonnet', 'openai/gpt-4'] },
    { id: 'liquid', name: 'Liquid AI', description: 'Liquid AI models', icon: <Zap className="w-5 h-5" />, category: 'chat', models: ['liquid-1', 'liquid-2'] },
    { id: 'ai-api', name: 'AI API', description: 'General AI API access', icon: <Brain className="w-5 h-5" />, category: 'chat', models: ['ai-gpt', 'ai-claude', 'ai-gemini'] },
    { id: 'cohere', name: 'Cohere', description: 'Cohere AI models', icon: <Sparkles className="w-5 h-5" />, category: 'chat', models: ['cohere-command', 'cohere-text', 'cohere-embed'] },
    { id: 'kimi-k2', name: 'Kimi K2', description: 'Kimi K2 AI models', icon: <Zap className="w-5 h-5" />, category: 'chat', models: ['kimi-k2', 'kimi-k2-pro'] },
    { id: 'sonoma-ai', name: 'Sonoma AI', description: 'Sonoma AI models', icon: <Sparkles className="w-5 h-5" />, category: 'chat', models: ['sonoma-1', 'sonoma-2'] },
    
    // Image Generation Services
    { id: 'dalle', name: 'DALL-E', description: 'OpenAI DALL-E models', icon: <Image className="w-5 h-5" />, category: 'image', models: ['dall-e-3', 'dall-e-2'] },
    { id: 'gpt-image', name: 'GPT Image', description: 'GPT Image generation', icon: <Camera className="w-5 h-5" />, category: 'image', models: ['gpt-image-1', 'gpt-image-1-mini'] },
    { id: 'gemini-image', name: 'Gemini Image', description: 'Google Gemini Image', icon: <Image className="w-5 h-5" />, category: 'image', models: ['gemini-2.5-flash-image-preview'] },
    { id: 'stable-diffusion', name: 'Stable Diffusion', description: 'Stable Diffusion models', icon: <Image className="w-5 h-5" />, category: 'image', models: ['stable-diffusion'] },
    
    // Utility Services
    { id: 'ocr', name: 'OCR', description: 'Extract text from images', icon: <FileText className="w-5 h-5" />, category: 'utility' },
    { id: 'tts', name: 'Text-to-Speech', description: 'Convert text to speech using txt2speech', icon: <Volume2 className="w-5 h-5" />, category: 'utility' },
    { id: 'storage', name: 'Cloud Storage', description: 'Free cloud storage', icon: <Cloud className="w-5 h-5" />, category: 'utility' },
    { id: 'upload', name: 'File Upload', description: 'Handle file uploads', icon: <Upload className="w-5 h-5" />, category: 'utility' },
    { id: 'kv', name: 'KV Store', description: 'Key-value storage', icon: <Database className="w-5 h-5" />, category: 'utility' },
    { id: 'serverless-ai', name: 'Serverless AI', description: 'Serverless AI for developers', icon: <Cloud className="w-5 h-5" />, category: 'utility' },
    { id: 'lovable-cloud', name: 'Lovable Cloud', description: 'Lovable Cloud alternative', icon: <Cloud className="w-5 h-5" />, category: 'utility' },
    { id: 'hosting', name: 'Free Hosting', description: 'Free hosting services', icon: <Globe className="w-5 h-5" />, category: 'utility' },
    { id: 'backend', name: 'Backend for AI', description: 'Backend services for AI', icon: <Cpu className="w-5 h-5" />, category: 'utility' },
    { id: 'game-save', name: 'Game Cloud Save', description: 'Cloud save for games', icon: <Database className="w-5 h-5" />, category: 'utility' },
  ];

  const handleChat = async () => {
    if (!chatInput.trim() || !isReady) return;
    
    setLoading(true);
    setError(null);
    const startTime = Date.now();
    
    try {
      // Try without model first, then with model
      let response;
      try {
        response = await chat(chatInput);
      } catch (err) {
        console.log('Trying with model:', selectedChatModel);
        response = await chat(chatInput, { model: selectedChatModel });
      }
      
      // Debug: Log the full response to understand the structure
      console.log('Puter Chat Response:', response);
      
      // Extract content from the actual Puter.com response structure
      let content = '';
      
      if (response.message?.content) {
        // Direct content from Puter.com response
        content = response.message.content;
      } else if (response.message?.content?.[0]?.text) {
        // OpenAI-style nested content
        content = response.message.content[0].text;
      } else if (response.content) {
        // Simple content field
        content = response.content;
      } else if (response.response) {
        // Alternative response field
        content = response.response;
      } else if (response.text) {
        // Text field
        content = response.text;
      } else if (typeof response === 'string') {
        // Direct string response
        content = response;
      } else {
        // If it's an object, try to stringify it for debugging
        content = JSON.stringify(response);
      }
      
      const newMessage: ChatMessage = {
        role: 'assistant',
        content: content || 'No response received',
        model: selectedChatModel,
        timestamp: new Date()
      };
      
      setChatMessages(prev => [
        ...prev,
        { role: 'user', content: chatInput, model: selectedChatModel, timestamp: new Date() },
        newMessage
      ]);
      
      // Add to usage history
      addRecord({
        type: 'chat',
        service: 'AI Chat',
        model: selectedChatModel,
        input: chatInput,
        output: content,
        duration: Date.now() - startTime
      });
      
      setChatInput('');
    } catch (err: any) {
      console.error('Chat Error:', err);
      setError(err.message || 'Failed to get response');
    } finally {
      setLoading(false);
    }
  };

  const handleImageGeneration = async () => {
    if (!imagePrompt.trim() || !isReady) return;
    
    setLoading(true);
    setError(null);
    const startTime = Date.now();
    
    try {
      console.log('Generating image with prompt:', imagePrompt);
      console.log('Using model:', selectedImageModel);
      
      let imageElement;
      
      // Try without model first, then with model
      try {
        console.log('Trying without model...');
        imageElement = await generateImage(imagePrompt);
      } catch (err1) {
        console.log('Failed without model, trying with model:', selectedImageModel);
        imageElement = await generateImage(imagePrompt, { model: selectedImageModel });
      }
      
      console.log('Generated image element:', imageElement);
      
      if (!imageElement) {
        throw new Error('No image element returned');
      }
      
      // Convert image element to data URL
      const dataUrl = imageToDataURL(imageElement);
      
      if (!dataUrl) {
        throw new Error('Failed to convert image to data URL');
      }
      
      setGeneratedImages(prev => [...prev, dataUrl]);
      
      // Add to usage history
      addRecord({
        type: 'image',
        service: 'Image Generation',
        model: selectedImageModel,
        input: imagePrompt,
        output: `Generated image (${imageElement.width || 'unknown'}x${imageElement.height || 'unknown'})`,
        duration: Date.now() - startTime
      });
      
      setImagePrompt('');
    } catch (err: any) {
      console.error('Image generation error:', err);
      const errorMessage = err?.message || err?.toString() || 'Unknown error occurred';
      setError(`Image generation failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleOCR = async () => {
    if (!ocrImageUrl.trim() || !isReady) return;
    
    setLoading(true);
    setError(null);
    const startTime = Date.now();
    
    try {
      const text = await extractTextFromImage(ocrImageUrl);
      setOcrResult(text || 'No text found in image');
      
      // Add to usage history
      addRecord({
        type: 'ocr',
        service: 'OCR',
        input: ocrImageUrl,
        output: text || 'No text found',
        duration: Date.now() - startTime
      });
    } catch (err: any) {
      setError(err.message || 'Failed to extract text');
    } finally {
      setLoading(false);
    }
  };

  const handleTTS = async () => {
    if (!ttsText.trim() || !isReady) return;
    
    setLoading(true);
    setError(null);
    const startTime = Date.now();
    
    try {
      await playSpeech(ttsText, { model: selectedTtsModel });
      
      // Add to usage history
      addRecord({
        type: 'tts',
        service: 'Text-to-Speech',
        model: selectedTtsModel,
        input: ttsText,
        output: 'Audio played successfully',
        duration: Date.now() - startTime
      });
    } catch (err: any) {
      setError(err.message || 'Failed to generate speech');
    } finally {
      setLoading(false);
    }
  };

  const chatServices = services.filter(s => s.category === 'chat');
  const imageServices = services.filter(s => s.category === 'image');
  const utilityServices = services.filter(s => s.category === 'utility');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="p-3 bg-primary rounded-lg">
              <Sparkles className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Puter AI Platform
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Access unlimited free AI services including chat, image generation, OCR, text-to-speech, and more
          </p>
          {!isReady && (
            <Alert className="mt-4 max-w-md mx-auto">
              <AlertDescription>
                {isLoading ? 'Loading Puter.js SDK...' : 'Failed to load Puter.js SDK'}
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              AI Chat
            </TabsTrigger>
            <TabsTrigger value="image" className="flex items-center gap-2">
              <Image className="w-4 h-4" />
              Images
            </TabsTrigger>
            <TabsTrigger value="utility" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Utilities
            </TabsTrigger>
            <TabsTrigger value="services" className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              All Services
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              History
            </TabsTrigger>
            <TabsTrigger value="debug" className="flex items-center gap-2">
              <Bug className="w-4 h-4" />
              Debug
            </TabsTrigger>
          </TabsList>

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
                        ))
                      )}
                    </select>
                  </div>
                  
                  <ScrollArea className="h-96 border rounded-md p-4">
                    {chatMessages.length === 0 ? (
                      <p className="text-muted-foreground text-center">Start a conversation...</p>
                    ) : (
                      <div className="space-y-4">
                        {chatMessages.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-3 rounded-lg ${
                              msg.role === 'user' 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-muted'
                            }`}>
                              {msg.role === 'assistant' ? (
                                <MarkdownRenderer content={msg.content} />
                              ) : (
                                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                              )}
                              <p className="text-xs opacity-70 mt-2">{msg.model}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                  
                  <div className="flex gap-2">
                    <Input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Type your message..."
                      onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                      disabled={loading || !isReady}
                    />
                    <Button onClick={handleChat} disabled={loading || !isReady}>
                      {loading ? 'Sending...' : 'Send'}
                    </Button>
                  </div>
                </CardContent>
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
                            <Badge key={model} variant="secondary" className="text-xs">
                              {model}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Image Generation Tab */}
          <TabsContent value="image" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Image className="w-5 h-5" />
                    Image Generation
                  </CardTitle>
                  <CardDescription>
                    Generate images from text descriptions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <select 
                      value={selectedImageModel} 
                      onChange={(e) => setSelectedImageModel(e.target.value)}
                      className="px-3 py-2 border rounded-md bg-background"
                    >
                      {imageServices.flatMap(service => 
                        service.models?.map(model => (
                          <option key={model} value={model}>
                            {service.name} - {model}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  
                  <Textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Describe the image you want to generate..."
                    rows={3}
                  />
                  
                  <Button 
                    onClick={handleImageGeneration} 
                    disabled={loading || !isReady}
                    className="w-full"
                  >
                    {loading ? 'Generating...' : 'Generate Image'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Generated Images</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    {generatedImages.length === 0 ? (
                      <p className="text-muted-foreground text-center">No images generated yet</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {generatedImages.map((img, idx) => (
                          <div key={idx} className="space-y-2">
                            <img src={img} alt={`Generated image ${idx + 1}: ${imagePrompt}`} className="w-full rounded-lg" />
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full"
                              onClick={() => downloadImage(img, `generated-image-${idx + 1}.png`)}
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

          {/* Utilities Tab */}
          <TabsContent value="utility" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* OCR */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    OCR - Text Extraction
                  </CardTitle>
                  <CardDescription>
                    Extract text from images
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    value={ocrImageUrl}
                    onChange={(e) => setOcrImageUrl(e.target.value)}
                    placeholder="Enter image URL..."
                  />
                  <Button 
                    onClick={handleOCR} 
                    disabled={loading || !isReady}
                    className="w-full"
                  >
                    {loading ? 'Extracting...' : 'Extract Text'}
                  </Button>
                  {ocrResult && (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="text-sm">{ocrResult}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Text-to-Speech */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Volume2 className="w-5 h-5" />
                    Text-to-Speech
                  </CardTitle>
                  <CardDescription>
                    Convert text to speech using Puter.com txt2speech
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    value={ttsText}
                    onChange={(e) => setTtsText(e.target.value)}
                    placeholder="Enter text to convert to speech..."
                    rows={3}
                  />
                  <Button 
                    onClick={handleTTS} 
                    disabled={loading || !isReady}
                    className="w-full"
                  >
                    {loading ? 'Generating...' : 'Generate Speech'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* All Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map(service => (
                <Card key={service.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        {service.icon}
                      </div>
                      <CardTitle className="text-lg">{service.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm mb-3">
                      {service.description}
                    </CardDescription>
                    {service.models && (
                      <div className="flex flex-wrap gap-1">
                        {service.models.slice(0, 3).map(model => (
                          <Badge key={model} variant="outline" className="text-xs">
                            {model}
                          </Badge>
                        ))}
                        {service.models.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{service.models.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <UsageHistory 
              records={records} 
              onClear={clearHistory}
            />
          </TabsContent>

          {/* Debug Tab */}
          <TabsContent value="debug" className="space-y-6">
            <DebugPanel />
          </TabsContent>
        </Tabs>

        {/* Error Display */}
        {(error || puterError) && (
          <Alert className="mt-6" variant="destructive">
            <AlertDescription>{error || puterError}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}