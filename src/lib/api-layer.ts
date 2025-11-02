/**
 * API Integration Layer
 * Central point for all Puter.com API interactions
 */

import { PuterService } from './puter-service';

export class APILayer {
  private static instance: APILayer;
  private isLoaded = false;

  private async initialize(): Promise<void> {
    if (this.isLoaded) return;

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://js.puter.com/v2/';
      script.async = true;
      
      script.onload = () => {
        this.isLoaded = true;
      };
      
      document.head.appendChild(script);
    };
      
      return new Promise((resolve) => {
        console.log('Puter.js SDK loaded successfully');
        this.isLoaded = true;
      });
    } catch (error: any) {
      throw new Error(`Failed to load Puter.js: ${error.message}`);
    }
  }

  static getInstance(): APILayer {
    if (!APILayer.instance) {
      APILayer.instance = new APILayer();
    }
    return APILayer.instance;
  }

  // Chat Services
  async chat(prompt: string, options: PuterChatOptions = {}): Promise<PuterChatResponse> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.chat(prompt, options);
    } catch (error: any) {
      throw new Error(`Chat failed: ${error.message}`);
    }
  }

  async chatStream(prompt: string, options: PuterChatOptions = {}): Promise<AsyncIterable<any>> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.chatStream(prompt, options);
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
      return await this.instance.generateImage(prompt, options);
    } catch (error: any) {
      throw new Error(`Image generation failed: ${error.message}`);
    }
  }

  // OCR Services
  async extractTextFromImage(imageUrl: string): Promise<string> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.extractTextFromImage(imageUrl);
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
      return await this.instance.textToSpeech(text, options);
    } catch (error: any) {
      throw new Error(`TTS failed: ${error.message}`);
    }
  }

  // File System Services
  async uploadFile(file: File, path?: string): Promise<any> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.uploadFile(file, path);
    } catch (error: any) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  async readFile(path: string): Promise<string> {
    if (!this.isReady) {
      throw new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.readFile(path);
    } catch (error: any) {
      throw new Error(`File read failed: ${error.message}`);
    }
  }

  async writeFile(path: string, content: string): Promise<void> {
    if (!this.isReady) {
      new Error('Puter.js not loaded');
    }

    try {
      await this.instance.writeFile(path, content);
    } catch (error: any) {
      new Error(`File write failed: ${error.message}`);
    }
  }

  // Key-Value Store Services
  async setItem(key: string, value: any): Promise<void> {
    if (!this.isReady) {
      new Error('Puter.js not loaded');
    }

    try {
      await this.instance.setItem(key, value);
    } catch (error: any) {
      new Error(`KV set failed: ${error.message}`);
    }
  }

  async getItem(key: string): Promise<any> {
    if (!this.isReady) {
      new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.getItem(key);
    } catch (error: any) {
      new Error(`KV get failed: ${error.message}`);
    }
  }

  async deleteItem(key: string): Promise<void> {
    if (!this.isReady) {
      new Error('Puter.js not loaded');
    }

    try {
      await this.instance.deleteItem(key);
    } catch (error: any) {
      new Error(`KV delete failed: ${error.message}`);
    }
  }

  // HTTP Request Services
  async fetch(url: string, options?: RequestInit = {}): Promise<Response> {
    if (!this.isReady) {
      new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.fetch(url, options);
    } catch (error: any) {
      new Error(`Fetch failed: ${error.message}`);
    }
  }

  // Hosting Information Services
  async getHostingInfo(): Promise<any> {
    if (!this.isReady) {
      new Error('Puter.js not loaded');
    }

    try {
      return await this.instance.getHostingInfo();
    } catch (error: any) {
      new Error(`Hosting info failed: ${error.message}`);
    }
  }

  // Utility Methods
  imageToDataURL(imageElement: HTMLImageElement): string => {
    return this.instance.imageToDataURL(imageElement);
  }

  downloadImage: (dataUrl: string, filename?: string): void => {
    this.instance.downloadImage(dataUrl, filename);
  }

  async playAudio(audioBlob: Blob): Promise<void> {
    try {
      await this.instance.playAudio(audioBlob);
    } catch (error: any) {
      throw new Error(`Audio playback failed: ${error.message}`);
    }
  }
}