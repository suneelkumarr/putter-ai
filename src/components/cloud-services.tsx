'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePuter } from '@/hooks/use-puter';
import { Cloud, Database, Upload, Globe, Sparkles, History } from 'lucide-react';

interface CloudServicesProps {
  services: Array<{
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    category: string;
    models?: string[];
  }>;

interface CloudStorageProps {
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

interface FileUploadProps {
  onFileSelect: (files: FileList) => void;
  onUploadProgress?: (progress: number) => void;
  onUploadComplete?: (files: FileList) => void;
  onUploadError?: (error: string) => void;
}

interface KVStoreProps {
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
  onDeleteItem?: (error: string) => void;
}

interface GameCloudSaveProps {
  gameId: string;
  gameData: any;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

export function CloudServices({ services }: CloudServicesProps) {
  const { uploadFile, isReady, isLoading, error } = usePuter();
  const [files, setFiles] = useState<FileList[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileSelect = (files: FileList) => {
    setFiles(files);
    setUploadError(null);
  };

  const handleFileUploadProgress = (progress: number) => {
    setUploadProgress(progress);
  };

  const handleFileUploadComplete = (files: FileList) => {
    setUploadProgress(100);
    setUploadError(null);
  };

  const handleFileUploadError = (error: string) => {
    setUploadError(error);
  };

  const clearFiles = () => {
    setFiles([]);
    setUploadProgress(0);
    setUploadError(null);
  };

  return {
    uploadFile,
    files,
    uploadProgress,
    uploadError,
    handleFileSelect,
    handleFileUploadProgress,
    handleFileUploadComplete,
    clearFiles,
  };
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
    onProgress: async (progress: number) => {
      try {
        await setItem('storage-progress', progress);
      } catch (err: any) {
        console.error('Progress update failed:', err.message);
      }
    },
    onItemError: async (error: string) => {
      console.error('Item set error:', err.message);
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
    storage,
    kvStore,
    uploadFile,
    readFile,
    writeFile,
    setItem,
    getItem,
    deleteItem,
  };
}