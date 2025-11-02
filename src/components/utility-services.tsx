'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { usePuter } from '@/hooks/use-puter';
import { FileText, Volume2, Upload, Database, Cloud, Cpu, Sparkles, History, Bug, Image, Camera, Mic } from 'lucide-react';

interface UtilityServicesProps {
  services: Array<{
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    category: string;
    models?: string[];
  }>;
}

interface FileUploadProps {
  onFileSelect: (files: FileList) => void;
  onUploadProgress?: (progress: number) => void;
  onUploadComplete?: (files: FileList) => void;
  onUploadError?: (error: string) => void;
}

interface OCRProps {
  imageUrl: string;
  onTextExtracted?: (text: string) => void;
  onProgress?: (progress: number) => void;
  onError?: (error: string) => void;
}

interface TTSProps {
  text: string;
  onSpeechGenerated?: (audioUrl: string) => void;
  onProgress?: (progress: number) => void;
  onError?: (error: string) => void;
}

interface KVStoreProps {
  onItem?: (key: string, value: any) => void;
  onItemError?: (error: string) => void;
  onDeleteItem?: (key: string) => void;
  onProgress?: (progress: number) => void;
}

interface ServerlessAIProps {
  prompt: string;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

interface LovableCloudProps {
  action: string;
  data?: any;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

interface FreeHostingProps {
  siteData: any;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

interface BackendAIProps {
  request: any;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

interface GameCloudSaveProps {
  gameId: string;
  gameData: any;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

export function UtilityServices({ services }: UtilityServicesProps) {
  const { uploadFile, isReady, isLoading, error } = usePuter();
  const [files, setFiles] = useState<FileList[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  const handleFileSelect = (files: FileList) => {
    setFiles(files);
    setUploadError(null);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files);
    setFiles(selectedFiles);
  };

  const handleUploadProgress = (progress: number) => {
    setUploadProgress(progress);
  };

  const handleUploadComplete = (files: FileList) => {
    setUploadProgress(100);
    setUploadProgress(0);
    setUploadError(null);
  };

  const handleUploadError = (error: string) => {
    setUploadError(error);
  };

  const uploadFiles = async () => {
    try {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.multiple = true;
      fileInput.click();
    } catch (err: any) {
      console.error('File selection failed:', err);
    }
  };

  return {
    uploadFile,
    uploadFiles,
    uploadProgress,
    uploadError,
    handleFileSelect,
    handleFileUpload,
    handleUploadProgress,
    handleUploadComplete,
  };
  };

  const handleOCR = async () => {
    const [ocrImageUrl, setOcrImageUrl] = useState('');
    const [ocrResult, setOcrResult] = useState('');
    const [ocrProgress, setOcrProgress] = useState(0);
    const [ocrError, setOcrError] = useState<string | null>(null);
    
    const handleOCRProgress = (progress: number) => {
      setOcrProgress(progress);
    };

    const handleOCRComplete = (text: string) => {
      setOcrResult(text);
      setOcrProgress(100);
    };

    const handleOCRError = (error: string) => {
      setOcrError(error);
    };

    try {
      const text = await extractTextFromImage(ocrImageUrl);
      setOcrResult(text);
    } catch (err: any) {
      handleOCRError(err.message);
    } finally {
      setOcrProgress(0);
    }
  };

  return {
    ocrImageUrl,
    ocrResult,
    ocrProgress,
    ocrError,
    handleOCRProgress,
    handleOCRComplete,
    handleOCRError,
  };
  };

  const handleTTS = async () => {
    const [ttsText, setTtsText] = useState('');
    const [ttsProgress, setTtsProgress] = useState(0);
    const [ttsError, setTtsError] = useState<string | null>(null);
    
    const handleTTSProgress = (progress: number) => {
      setTtsProgress(progress);
    };

    const handleTTSComplete = (audioUrl: string) => {
      setTtsProgress(100);
    };

    const handleTTSError = (error: string) => {
      setTtsError(error);
    };

    try {
      const audioBlob = await textToSpeech(ttsText, { model: selectedTtsModel });
      await playSpeech(audioBlob);
    } catch (err: any) {
      handleTTSError(err.message);
    } finally {
      setTtsProgress(0);
    }
  };

  return {
    ttsText,
    ttsProgress,
    ttsError,
    handleTTSProgress,
    handleTTSComplete,
    handleTTSError,
  };

  return {
    ocrImageUrl,
    ocrResult,
    ocrProgress,
    ocrError,
    handleOCRProgress,
    handleOCRComplete,
    handleOCRError,
  };
  };

  const kvStore = {
    setItem: async (key: string, value: any) => {
      try {
        await setItem(key, value);
      } catch (err: any) {
        console.error('KV set failed:', err.message);
      }
    },
    getItem: async (key: string) => {
      try {
        return await getItem(key);
      } catch (err: any) {
        console.error('KV get failed:', err.message);
      }
    },
    deleteItem: async (key: string) => {
      try {
        await deleteItem(key);
      } catch (err: any) {
        console.error('KV delete failed:', err.message);
      }
    },
    onProgress: async (progress: number) => {
      try {
        setItem('kv-progress', progress);
      } catch (err: any) {
        console.error('Progress update failed:', err.message);
      }
    },
    onItemError: async (error: string) => {
      console.error('Item set error:', error);
    },
    onDeleteItemError: async (error: string) => {
      console.error('Delete item error:', error);
    },
  };

  const storage = {
    setItem: async (key: string, value: any) => {
      try {
        await setItem(key, value);
      } catch (err: any) {
        console.error('Storage set failed:', err.message);
      }
    },
    getItem: async (key: string) => {
      try {
        return await getItem(key);
      } catch (err: any) {
        console.error('Storage get failed:', err.message);
      }
    },
    deleteItem: async (key: string) => {
      try {
        await deleteItem(key);
      } catch (err: any) {
        console.error('Storage delete failed:', err.message);
      }
    },
  };

  return {
    storage,
    kvStore,
    uploadFile,
    readFile,
    writeFile,
    setItem,
    getItem,
    deleteItem,
  };

  return {
    ocrImageUrl,
    ocrResult,
    ocrProgress,
    ocrError,
    handleOCRProgress,
    handleOCRComplete,
    handleOCRError,
    ttsText,
    ttsProgress,
    ttsError,
    uploadFile,
    uploadFiles,
    uploadProgress,
    uploadError,
    handleUploadComplete,
    kvStore,
  };
}