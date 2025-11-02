/**
 * Usage History Component
 * Tracks and displays usage history of Puter.com services
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  History, 
  MessageCircle, 
  Image, 
  FileText, 
  Volume2, 
  Trash2,
  Download,
  Clock
} from 'lucide-react';
import { usePuter } from '@/hooks/use-puter';

export interface UsageRecord {
  id: string;
  type: 'chat' | 'image' | 'ocr' | 'tts' | 'upload' | 'download';
  service: string;
  model?: string;
  input: string;
  output?: string;
  timestamp: Date;
  duration?: number;
  metadata?: Record<string, any>;
}

interface UsageHistoryProps {
  records: UsageRecord[];
  onClear?: () => void;
  onExport?: () => void;
}

export function UsageHistory({ records, onClear, onExport }: UsageHistoryProps) {
  const [filteredRecords, setFilteredRecords] = useState<UsageRecord[]>(records);
  const [filter, setFilter] = useState<string>('all');
  const { setItem, getItem } = usePuter();

  // Load saved history from KV store
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const savedHistory = await getItem('puter_usage_history');
        if (savedHistory) {
          setFilteredRecords(savedHistory);
        }
      } catch (error) {
        console.error('Failed to load usage history:', error);
      }
    };
    loadHistory();
  }, [getItem]);

  // Save history to KV store whenever it changes
  useEffect(() => {
    const saveHistory = async () => {
      try {
        await setItem('puter_usage_history', records);
      } catch (error) {
        console.error('Failed to save usage history:', error);
      }
    };
    if (records.length > 0) {
      saveHistory();
    }
  }, [records, setItem]);

  // Filter records by type
  useEffect(() => {
    if (filter === 'all') {
      setFilteredRecords(records);
    } else {
      setFilteredRecords(records.filter(record => record.type === filter));
    }
  }, [filter, records]);

  const getTypeIcon = (type: UsageRecord['type']) => {
    switch (type) {
      case 'chat':
        return <MessageCircle className="w-4 h-4" />;
      case 'image':
        return <Image className="w-4 h-4" />;
      case 'ocr':
        return <FileText className="w-4 h-4" />;
      case 'tts':
        return <Volume2 className="w-4 h-4" />;
      case 'upload':
      case 'download':
        return <Download className="w-4 h-4" />;
      default:
        return <History className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: UsageRecord['type']) => {
    switch (type) {
      case 'chat':
        return 'bg-blue-100 text-blue-800';
      case 'image':
        return 'bg-green-100 text-green-800';
      case 'ocr':
        return 'bg-purple-100 text-purple-800';
      case 'tts':
        return 'bg-orange-100 text-orange-800';
      case 'upload':
        return 'bg-cyan-100 text-cyan-800';
      case 'download':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDuration = (duration?: number) => {
    if (!duration) return '';
    if (duration < 1000) return `${duration}ms`;
    return `${(duration / 1000).toFixed(1)}s`;
  };

  const formatInput = (input: string, maxLength: number = 100) => {
    if (input.length <= maxLength) return input;
    return input.substring(0, maxLength) + '...';
  };

  const exportHistory = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `puter-usage-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExport?.();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5" />
            <CardTitle>Usage History</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={exportHistory}
              disabled={records.length === 0}
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onClear}
              disabled={records.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>
        </div>
        <CardDescription>
          Track your usage of Puter.com services
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All ({records.length})
          </Button>
          <Button
            variant={filter === 'chat' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('chat')}
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            Chat ({records.filter(r => r.type === 'chat').length})
          </Button>
          <Button
            variant={filter === 'image' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('image')}
          >
            <Image className="w-4 h-4 mr-1" />
            Images ({records.filter(r => r.type === 'image').length})
          </Button>
          <Button
            variant={filter === 'ocr' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('ocr')}
          >
            <FileText className="w-4 h-4 mr-1" />
            OCR ({records.filter(r => r.type === 'ocr').length})
          </Button>
          <Button
            variant={filter === 'tts' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('tts')}
          >
            <Volume2 className="w-4 h-4 mr-1" />
            TTS ({records.filter(r => r.type === 'tts').length})
          </Button>
        </div>

        <Separator />

        {/* History List */}
        <ScrollArea className="h-96">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-4 opacity-50" alt="History icon" />
              <p>No usage history yet</p>
              <p className="text-sm">Start using the services to see your history here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecords.map((record) => (
                <div key={record.id} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className={getTypeColor(record.type)}>
                        {getTypeIcon(record.type)}
                        <span className="ml-1">{record.type}</span>
                      </Badge>
                      <span className="font-medium">{record.service}</span>
                      {record.model && (
                        <Badge variant="outline" className="text-xs">
                          {record.model}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {record.timestamp.toLocaleString()}
                      {record.duration && (
                        <span className="text-xs">({formatDuration(record.duration)})</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Input:</p>
                    <p className="text-sm text-muted-foreground bg-muted p-2 rounded">
                      {formatInput(record.input)}
                    </p>
                    
                    {record.output && (
                      <>
                        <p className="text-sm font-medium">Output:</p>
                        <p className="text-sm text-muted-foreground bg-muted p-2 rounded">
                          {formatInput(record.output)}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Hook for managing usage history
export function useUsageHistory() {
  const [records, setRecords] = useState<UsageRecord[]>([]);

  const addRecord = (record: Omit<UsageRecord, 'id' | 'timestamp'>) => {
    const newRecord: UsageRecord = {
      ...record,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };
    
    setRecords(prev => [newRecord, ...prev]);
    return newRecord;
  };

  const clearHistory = () => {
    setRecords([]);
  };

  const getStats = () => {
    const stats = {
      total: records.length,
      chat: records.filter(r => r.type === 'chat').length,
      image: records.filter(r => r.type === 'image').length,
      ocr: records.filter(r => r.type === 'ocr').length,
      tts: records.filter(r => r.type === 'tts').length,
      upload: records.filter(r => r.type === 'upload').length,
      download: records.filter(r => r.type === 'download').length,
    };
    return stats;
  };

  return {
    records,
    addRecord,
    clearHistory,
    getStats,
  };
}