/**
 * React Hook for Puter.com Services
 * Provides easy integration with Puter.com APIs
 */

import { useState, useEffect, useCallback } from 'react';
import { puterService, PuterChatResponse, PuterImageGenerationOptions, PuterChatOptions, PuterTTSOptions } from '@/lib/puter-service';

export interface UsePuterOptions {
  autoInitialize?: boolean;
}

export interface UsePuterReturn {
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Chat methods
  chat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  chatStream: (prompt: string, options?: PuterChatOptions) => Promise<AsyncIterable<any>>;
  
  // Image generation methods
  generateImage: (prompt: string, options?: PuterImageGenerationOptions) => Promise<HTMLImageElement>;
  
  // OCR methods
  extractTextFromImage: (imageUrl: string) => Promise<string>;
  
  // TTS methods
  textToSpeech: (text: string, options?: PuterTTSOptions) => Promise<Blob>;
  playSpeech: (text: string, options?: PuterTTSOptions) => Promise<void>;
  
  // File system methods
  uploadFile: (file: File, path?: string) => Promise<any>;
  readFile: (path: string) => Promise<string>;
  writeFile: (path: string, content: string) => Promise<void>;
  
  // KV store methods
  setItem: (key: string, value: any) => Promise<void>;
  getItem: (key: string) => Promise<any>;
  deleteItem: (key: string) => Promise<void>;
  
  // HTTP methods
  fetch: (url: string, options?: RequestInit) => Promise<Response>;
  
  // Utility methods
  imageToDataURL: (imageElement: HTMLImageElement) => string;
  downloadImage: (dataUrl: string, filename?: string) => void;
  
  // New AI services
  nanoBananaChat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  openRouterChat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  liquidAIChat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  generalAIChat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  cohereChat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  kimiK2Chat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  sonomaAIChat: (prompt: string, options?: PuterChatOptions) => Promise<PuterChatResponse>;
  
  // Utility services
  serverlessAI: (prompt: string, options?: any) => Promise<any>;
  lovableCloud: (action: string, data?: any) => Promise<any>;
  freeHosting: (siteData: any) => Promise<any>;
  backendForAI: (request: any) => Promise<any>;
  gameCloudSave: (gameData: any, gameId: string) => Promise<any>;
}

export function usePuter(options: UsePuterOptions = {}): UsePuterReturn {
  const { autoInitialize = true } = options;
  
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize Puter service
  useEffect(() => {
    if (!autoInitialize) return;

    const initialize = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        await puterService.initialize();
        setIsReady(true);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, [autoInitialize]);

  // Chat methods
  const chat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.chat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const chatStream = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<AsyncIterable<any>> => {
    try {
      return await puterService.chatStream(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Image generation methods
  const generateImage = useCallback(async (prompt: string, options?: PuterImageGenerationOptions): Promise<HTMLImageElement> => {
    try {
      return await puterService.generateImage(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // OCR methods
  const extractTextFromImage = useCallback(async (imageUrl: string): Promise<string> => {
    try {
      return await puterService.extractTextFromImage(imageUrl);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // TTS methods
  const textToSpeech = useCallback(async (text: string, options?: PuterTTSOptions): Promise<Blob> => {
    try {
      return await puterService.textToSpeech(text, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const playSpeech = useCallback(async (text: string, options?: PuterTTSOptions): Promise<void> => {
    try {
      const audioBlob = await puterService.textToSpeech(text, options);
      await puterService.playAudio(audioBlob);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // File system methods
  const uploadFile = useCallback(async (file: File, path?: string): Promise<any> => {
    try {
      return await puterService.uploadFile(file, path);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const readFile = useCallback(async (path: string): Promise<string> => {
    try {
      return await puterService.readFile(path);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const writeFile = useCallback(async (path: string, content: string): Promise<void> => {
    try {
      await puterService.writeFile(path, content);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // KV store methods
  const setItem = useCallback(async (key: string, value: any): Promise<void> => {
    try {
      await puterService.setItem(key, value);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const getItem = useCallback(async (key: string): Promise<any> => {
    try {
      return await puterService.getItem(key);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const deleteItem = useCallback(async (key: string): Promise<void> => {
    try {
      await puterService.deleteItem(key);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // HTTP methods
  const fetch = useCallback(async (url: string, options?: RequestInit): Promise<Response> => {
    try {
      return await puterService.fetch(url, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Utility methods
  const imageToDataURL = useCallback((imageElement: HTMLImageElement): string => {
    return puterService.imageToDataURL(imageElement);
  }, []);

  const downloadImage = useCallback((dataUrl: string, filename?: string): void => {
    puterService.downloadImage(dataUrl, filename);
  }, []);

  // New AI services
  const nanoBananaChat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.nanoBananaChat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const openRouterChat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.openRouterChat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const liquidAIChat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.liquidAIChat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const generalAIChat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.generalAIChat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const cohereChat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.cohereChat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const kimiK2Chat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.kimiK2Chat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const sonomaAIChat = useCallback(async (prompt: string, options?: PuterChatOptions): Promise<PuterChatResponse> => {
    try {
      return await puterService.sonomaAIChat(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Utility services
  const serverlessAI = useCallback(async (prompt: string, options?: any): Promise<any> => {
    try {
      return await puterService.serverlessAI(prompt, options);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const lovableCloud = useCallback(async (action: string, data?: any): Promise<any> => {
    try {
      return await puterService.lovableCloud(action, data);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const freeHosting = useCallback(async (siteData: any): Promise<any> => {
    try {
      return await puterService.freeHosting(siteData);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const backendForAI = useCallback(async (request: any): Promise<any> => {
    try {
      return await puterService.backendForAI(request);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const gameCloudSave = useCallback(async (gameData: any, gameId: string): Promise<any> => {
    try {
      return await puterService.gameCloudSave(gameData, gameId);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  return {
    isReady,
    isLoading,
    error,
    
    chat,
    chatStream,
    generateImage,
    extractTextFromImage,
    textToSpeech,
    playSpeech,
    uploadFile,
    readFile,
    writeFile,
    setItem,
    getItem,
    deleteItem,
    fetch,
    imageToDataURL,
    downloadImage,
    
    // New AI services
    nanoBananaChat,
    openRouterChat,
    liquidAIChat,
    generalAIChat,
    cohereChat,
    kimiK2Chat,
    sonomaAIChat,
    
    // Utility services
    serverlessAI,
    lovableCloud,
    freeHosting,
    backendForAI,
    gameCloudSave,
  };
}