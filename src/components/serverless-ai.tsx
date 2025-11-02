'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePuter } from '@/hooks/use-puter';
import { Brain, Zap, Sparkles, Globe, Cloud, Cpu, FileText, Volume2, Upload, Database, History } from 'lucide-react';

interface ServerlessAIProps {
  prompt: string;
  onProgress?: (progress: number) => void;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

export function ServerlessAI({ prompt, onProgress, onComplete, onError }: ServerlessAIProps) {
  const { isReady, isLoading, error } = usePuter();
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<any>(null);
  const [serverlessError, setServerlessError] = useState<string | null>(null);

  const handleServerlessAI = async () => {
    if (!prompt.trim() || !isReady) return;
    
    setProgress(10);
    setError(null);
    const startTime = Date.now();
    
    try {
      const result = await puterService.serverlessAI(prompt);
      setResult(result);
      setProgress(100);
      if (onComplete) {
        onComplete(result);
      }
    } catch (err: any) {
      setServerlessError(err.message);
      setProgress(0);
    } finally {
      const duration = Date.now() - startTime;
      console.log(`Serverless AI completed in ${duration}ms`);
    }
  };

  return {
    progress,
    result,
    serverlessError,
    handleServerlessAI,
  };

  return {
    progress,
    result,
    serverlessError,
    handleServerlessAI,
  };
}