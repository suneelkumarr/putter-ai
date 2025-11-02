/**
 * Puter.com API Service Layer
 * Provides a clean interface for all Puter.com services
 */

export interface PuterChatResponse {
  message?: {
    role?: string;
    content?: string;
    refusal?: any;
    annotations?: any[];
  };
  index?: number;
  logprobs?: any;
  finish_reason?: string;
  usage?: Array<{
    type: string;
    model: string;
    amount: number;
    cost: number;
  }>;
  via_ai_chat_service?: boolean;
  // Fallback for other response formats
  content?: string;
  response?: string;
  text?: string;
}

export interface PuterImageGenerationOptions {
  model?: string;
  quality?: string;
  size?: string;
}

export interface PuterChatOptions {
  model?: string;
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
}

export interface PuterTTSOptions {
  model?: string;
  voice?: string;
  speed?: number;
}

export class PuterService {
  private static instance: PuterService;
  private puter: any = null;
  private isLoaded = false;

  private constructor() {}

  static getInstance(): PuterService {
    if (!PuterService.instance) {
      PuterService.instance = new PuterService();
    }
    return PuterService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isLoaded) return;

    return new Promise((resolve, reject) => {
      if (typeof window !== 'undefined' && window.puter) {
        this.puter = window.puter;
        this.isLoaded = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://js.puter.com/v2/';
      script.async = true;
      
      script.onload = () => {
        if (window.puter) {
          this.puter = window.puter;
          this.isLoaded = true;
          resolve();
        } else {
          reject(new Error('Failed to load Puter.js'));
        }
      };

      script.onerror = () => {
        reject(new Error('Failed to load Puter.js script'));
      };

      document.head.appendChild(script);
    });
  }

  get isReady(): boolean {
    return this.isLoaded && this.puter !== null;
  }

  // AI Chat Services
  async chat(prompt: string, options: PuterChatOptions = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const response = await this.puter.ai.chat(prompt, options);
      console.log('Raw Puter Response:', response);
      return response;
    } catch (error: any) {
      throw new Error(`Chat failed: ${error.message}`);
    }
  }

  async chatStream(prompt: string, options: PuterChatOptions = {}): Promise<AsyncIterable<any>> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const response = await this.puter.ai.chat(prompt, { ...options, stream: true });
      return response;
    } catch (error: any) {
      throw new Error(`Chat stream failed: ${error.message}`);
    }
  }

  // Image Generation Services
  async generateImage(prompt: string, options: PuterImageGenerationOptions = {}): Promise<HTMLImageElement> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling puter.ai.txt2img with:', { prompt, options });
      const imageElement = await this.puter.ai.txt2img(prompt, options);
      console.log('Puter.ai.txt2img returned:', imageElement);
      
      if (!imageElement) {
        throw new Error('No image element returned from Puter.ai.txt2img');
      }
      
      return imageElement;
    } catch (error: any) {
      console.error('Puter image generation error:', error);
      throw new Error(`Image generation failed: ${error.message || 'Unknown error'}`);
    }
  }

  // OCR Services
  async extractTextFromImage(imageUrl: string): Promise<string> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const text = await this.puter.ai.img2txt(imageUrl);
      return text || '';
    } catch (error: any) {
      throw new Error(`OCR failed: ${error.message}`);
    }
  }

  // Text-to-Speech Services
  async textToSpeech(text: string, options: PuterTTSOptions = {}): Promise<Blob> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      // Use the correct Puter.com function name: txt2speech
      if (!this.puter.ai.txt2speech) {
        // List available functions for debugging
        const availableFunctions = Object.keys(this.puter.ai || {});
        throw new Error(`TTS (txt2speech) is not available in Puter.js. Available AI functions: ${availableFunctions.join(', ')}`);
      }
      
      console.log('Calling puter.ai.txt2speech with:', { text, options });
      const result = await this.puter.ai.txt2speech(text, options);
      console.log('TTS returned:', result);
      console.log('TTS result type:', typeof result);
      console.log('TTS result constructor:', result?.constructor?.name);
      console.log('TTS result keys:', Object.keys(result || {}));
      
      // Handle different response types from Puter.com
      let audioBlob: Blob;
      
      if (result instanceof Blob) {
        audioBlob = result;
        console.log('Using direct Blob response');
      } else if (result instanceof ArrayBuffer) {
        audioBlob = new Blob([result], { type: 'audio/mpeg' });
        console.log('Converted ArrayBuffer to Blob');
      } else if (result && typeof result === 'object') {
        // Check various possible response structures
        console.log('Processing object response with keys:', Object.keys(result));
        
        // Special handling for objects with only toString/valueOf (likely primitive wrappers)
        const keys = Object.keys(result);
        if (keys.length === 2 && keys.includes('toString') && keys.includes('valueOf')) {
          console.log('Detected primitive wrapper object, trying toString()');
          try {
            const stringValue = result.toString();
            console.log('toString() returned:', typeof stringValue, stringValue.length, stringValue.substring(0, 100));
            
            // Check if it's a base64 string
            if (typeof stringValue === 'string' && stringValue.length > 0) {
              // Try to detect if it's base64
              try {
                // Test if it's valid base64 by trying to decode it
                atob(stringValue);
                console.log('String appears to be valid base64');
                
                // Convert base64 to blob
                const byteCharacters = atob(stringValue);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                  byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                audioBlob = new Blob([byteArray], { type: 'audio/mpeg' });
                console.log('Successfully converted base64 string to Blob');
              } catch (e) {
                console.log('String is not valid base64, might be direct audio data');
                // If it's not base64, it might be raw audio data or a URL
                if (stringValue.startsWith('http')) {
                  console.log('Detected URL, fetching audio');
                  const response = await fetch(stringValue);
                  if (!response.ok) {
                    throw new Error(`Failed to fetch audio from URL: ${response.statusText}`);
                  }
                  audioBlob = await response.blob();
                  console.log('Fetched audio blob from URL');
                } else {
                  // Try to treat it as a data URL
                  if (stringValue.startsWith('data:')) {
                    console.log('Detected data URL, processing');
                    const response = await fetch(stringValue);
                    if (!response.ok) {
                      throw new Error(`Failed to fetch audio from data URL: ${response.statusText}`);
                    }
                    audioBlob = await response.blob();
                    console.log('Fetched audio blob from data URL');
                  } else {
                    throw new Error('Unknown string format - not base64, URL, or data URL');
                  }
                }
              }
            } else {
              throw new Error('toString() did not return a string');
            }
          } catch (e) {
            console.log('Failed to process toString() result:', e);
            throw new Error(`Failed to process primitive wrapper: ${e.message}`);
          }
        } else {
          // Try different common response patterns
          if (result.data) {
            console.log('Found data property:', typeof result.data);
            if (result.data instanceof Blob) {
              audioBlob = result.data;
            } else if (result.data instanceof ArrayBuffer) {
              audioBlob = new Blob([result.data], { type: 'audio/mpeg' });
            } else if (typeof result.data === 'string') {
              // Convert base64 to blob
              try {
                const byteCharacters = atob(result.data);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                  byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                audioBlob = new Blob([byteArray], { type: 'audio/mpeg' });
                console.log('Converted base64 data to Blob');
              } catch (e) {
                console.log('Failed to decode base64:', e);
                throw new Error('String response is not valid base64 audio data');
              }
            } else {
              throw new Error('Unknown response data format');
            }
          } else if (result.audio) {
            console.log('Found audio property:', typeof result.audio);
            if (result.audio instanceof Blob) {
              audioBlob = result.audio;
            } else if (result.audio instanceof ArrayBuffer) {
              audioBlob = new Blob([result.audio], { type: 'audio/mpeg' });
            } else if (typeof result.audio === 'string') {
              // Convert base64 to blob
              try {
                const byteCharacters = atob(result.audio);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                  byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                audioBlob = new Blob([byteArray], { type: 'audio/mpeg' });
                console.log('Converted base64 audio to Blob');
              } catch (e) {
                console.log('Failed to decode base64 audio:', e);
                throw new Error('String response is not valid base64 audio data');
              }
            } else {
              throw new Error('Unknown response audio format');
            }
          } else if (result.blob) {
            console.log('Found blob property:', typeof result.blob);
            if (result.blob instanceof Blob) {
              audioBlob = result.blob;
            } else {
              throw new Error('Blob property is not a valid Blob');
            }
          } else if (result.url) {
            console.log('Found URL property, trying to fetch:', result.url);
            // Try to fetch the audio from the URL
            const response = await fetch(result.url);
            if (!response.ok) {
              throw new Error(`Failed to fetch audio from URL: ${response.statusText}`);
            }
            audioBlob = await response.blob();
            console.log('Fetched audio blob from URL');
          } else {
            // If none of the expected properties exist, try to find any property that might be audio data
            const possibleAudioKeys = ['audioData', 'sound', 'voice', 'speech', 'media'];
            for (const key of possibleAudioKeys) {
              if (result[key]) {
                console.log(`Found possible audio data in property '${key}':`, typeof result[key]);
                if (result[key] instanceof Blob) {
                  audioBlob = result[key];
                  break;
                } else if (typeof result[key] === 'string') {
                  try {
                    const byteCharacters = atob(result[key]);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let i = 0; i < byteCharacters.length; i++) {
                      byteNumbers[i] = byteCharacters.charCodeAt(i);
                    }
                    const byteArray = new Uint8Array(byteNumbers);
                    audioBlob = new Blob([byteArray], { type: 'audio/mpeg' });
                    console.log(`Converted base64 from '${key}' to Blob`);
                    break;
                  } catch (e) {
                    console.log(`Failed to decode base64 from '${key}':`, e);
                  }
                }
              }
            }
            
            if (!audioBlob) {
              throw new Error(`Response object missing expected properties. Available keys: ${Object.keys(result).join(', ')}`);
            }
          }
        }
      } else if (typeof result === 'string') {
        // Handle direct string response (might be base64)
        console.log('Processing string response');
        try {
          // Check if it's a URL
          if (result.startsWith('http')) {
            console.log('Detected URL in string response, fetching audio');
            const response = await fetch(result);
            if (!response.ok) {
              throw new Error(`Failed to fetch audio from URL: ${response.statusText}`);
            }
            audioBlob = await response.blob();
            console.log('Fetched audio blob from URL');
          } else if (result.startsWith('data:')) {
            console.log('Detected data URL in string response, processing');
            const response = await fetch(result);
            if (!response.ok) {
              throw new Error(`Failed to fetch audio from data URL: ${response.statusText}`);
            }
            audioBlob = await response.blob();
            console.log('Fetched audio blob from data URL');
          } else {
            // Try to decode as base64
            const byteCharacters = atob(result);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            audioBlob = new Blob([byteArray], { type: 'audio/mpeg' });
            console.log('Converted string to Blob');
          }
        } catch (e) {
          console.log('Failed to decode string as base64:', e);
          throw new Error('String response is not valid base64 audio data');
        }
      } else {
        throw new Error(`Unknown response type: ${typeof result}`);
      }
      
      console.log('Processed audio blob:', audioBlob);
      console.log('Audio blob size:', audioBlob.size);
      console.log('Audio blob type:', audioBlob.type);
      return audioBlob;
    } catch (error: any) {
      console.error('TTS error:', error);
      throw new Error(`TTS failed: ${error.message || 'Unknown error'}`);
    }
  }

  // Serverless AI Services
  async serverlessAI(prompt: string, options: any = {}): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling serverless AI with:', { prompt, options });
      const result = await this.puter.ai.serverlessAI(prompt, options);
      console.log('Serverless AI returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Serverless AI failed: ${error.message}`);
    }
  }

  // Lovable Cloud Alternative Services
  async lovableCloud(action: string, data: any = {}): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling lovable cloud with:', { action, data });
      const result = await this.puter.ai.lovableCloud(action, data);
      console.log('Lovable Cloud returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Lovable Cloud failed: ${error.message}`);
    }
  }

  // Free Hosting Services
  async freeHosting(siteData: any): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling free hosting with:', { siteData });
      const result = await this.puter.ai.freeHosting(siteData);
      console.log('Free Hosting returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Free Hosting failed: ${error.message}`);
    }
  }

  // Backend for AI Services
  async backendForAI(request: any): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling backend for AI with:', { request });
      const result = await this.puter.ai.backendForAI(request);
      console.log('Backend for AI returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Backend for AI failed: ${error.message}`);
    }
  }

  // Game Cloud Save Services
  async gameCloudSave(gameData: any, gameId: string): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling game cloud save with:', { gameId, gameData });
      const result = await this.puter.ai.gameCloudSave(gameData, gameId);
      console.log('Game Cloud Save returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Game Cloud Save failed: ${error.message}`);
    }
  }

  // Nano Banana AI Services
  async nanoBananaChat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling nano banana chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'nano-banana-1' });
      console.log('Nano Banana chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Nano Banana chat failed: ${error.message}`);
    }
  }

  // OpenRouter API Services
  async openRouterChat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling openrouter chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'openrouter' });
      console.log('OpenRouter chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`OpenRouter chat failed: ${error.message}`);
    }
  }

  // Liquid AI Services
  async liquidAIChat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling liquid AI chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'liquid-1' });
      console.log('Liquid AI chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Liquid AI chat failed: ${error.message}`);
    }
  }

  // General AI API Services
  async generalAIChat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling general AI chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'ai-gpt' });
      console.log('General AI chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`General AI chat failed: ${error.message}`);
    }
  }

  // Cohere AI Services
  async cohereChat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling cohere chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'cohere-command' });
      console.log('Cohere chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Cohere chat failed: ${error.message}`);
    }
  }

  // Kimi K2 AI Services
  async kimiK2Chat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling Kimi K2 chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'kimi-k2' });
      console.log('Kimi K2 chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Kimi K2 chat failed: ${error.message}`);
    }
  }

  // Sonoma AI Services
  async sonomaAIChat(prompt: string, options: any = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      console.log('Calling Sonoma AI chat with:', { prompt, options });
      const result = await this.puter.ai.chat(prompt, { ...options, model: 'sonoma-1' });
      console.log('Sonoma AI chat returned:', result);
      return result;
    } catch (error: any) {
      throw new Error(`Sonoma AI chat failed: ${error.message}`);
    }
  }
  async uploadFile(file: File, path?: string): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const result = await this.puter.fs.upload(file, path);
      return result;
    } catch (error: any) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  async readFile(path: string): Promise<string> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const content = await this.puter.fs.read(path);
      return content;
    } catch (error: any) {
      throw new Error(`File read failed: ${error.message}`);
    }
  }

  async writeFile(path: string, content: string): Promise<void> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      await this.puter.fs.write(path, content);
    } catch (error: any) {
      throw new Error(`File write failed: ${error.message}`);
    }
  }

  // Key-Value Store Services
  async setItem(key: string, value: any): Promise<void> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      await this.puter.kv.set(key, value);
    } catch (error: any) {
      throw new Error(`KV set failed: ${error.message}`);
    }
  }

  async getItem(key: string): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const value = await this.puter.kv.get(key);
      return value;
    } catch (error: any) {
      throw new Error(`KV get failed: ${error.message}`);
    }
  }

  async deleteItem(key: string): Promise<void> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      await this.puter.kv.delete(key);
    } catch (error: any) {
      throw new Error(`KV delete failed: ${error.message}`);
    }
  }

  // HTTP Request Services (CORS-free fetch)
  async fetch(url: string, options: RequestInit = {}): Promise<Response> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const response = await this.puter.fetch(url, options);
      return response;
    } catch (error: any) {
      throw new Error(`Fetch failed: ${error.message}`);
    }
  }

  // Hosting Services
  async getHostingInfo(): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      const info = await this.puter.hosting.info();
      return info;
    } catch (error: any) {
      throw new Error(`Hosting info failed: ${error.message}`);
    }
  }

  // Utility Methods
  imageToDataURL(imageElement: HTMLImageElement): string {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = imageElement.width || 512;
    canvas.height = imageElement.height || 512;
    ctx?.drawImage(imageElement, 0, 0);
    return canvas.toDataURL();
  }

  downloadImage(dataUrl: string, filename: string = 'generated-image.png'): void {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async playAudio(audioBlob: Blob): Promise<void> {
    try {
      console.log('Playing audio blob:', audioBlob);
      
      // Validate the blob
      if (!(audioBlob instanceof Blob)) {
        throw new Error('Invalid audio blob provided');
      }
      
      if (audioBlob.size === 0) {
        throw new Error('Audio blob is empty');
      }
      
      const audioUrl = URL.createObjectURL(audioBlob);
      console.log('Created audio URL:', audioUrl);
      
      const audio = new Audio(audioUrl);
      
      // Add event listeners for better debugging
      audio.addEventListener('error', (e) => {
        console.error('Audio error:', e);
        URL.revokeObjectURL(audioUrl);
        throw new Error('Audio playback failed');
      });
      
      audio.addEventListener('ended', () => {
        console.log('Audio playback completed');
        URL.revokeObjectURL(audioUrl);
      });
      
      audio.addEventListener('canplaythrough', () => {
        console.log('Audio ready to play');
      });
      
      // Attempt to play
      try {
        await audio.play();
        console.log('Audio playback started');
      } catch (playError: any) {
        console.error('Play error:', playError);
        URL.revokeObjectURL(audioUrl);
        throw new Error(`Audio play failed: ${playError.message}`);
      }
      
    } catch (error: any) {
      console.error('Audio playback error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const puterService = PuterService.getInstance();

// Export types
export type { PuterChatResponse, PuterImageGenerationOptions, PuterChatOptions, PuterTTSOptions };