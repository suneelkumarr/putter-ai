'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePuter } from '@/hooks/use-puter';
import { Bug, Play, CheckCircle, XCircle, Image, Volume2 } from 'lucide-react';

export function DebugPanel() {
  const { isReady, isLoading, error, chat, generateImage, playSpeech } = usePuter();
  const [testResults, setTestResults] = useState<string[]>([]);
  const [testInput, setTestInput] = useState('Hello, can you respond with just "test"?');
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    setTestResults(prev => [...prev, `[${timestamp}] ${icon} ${message}`]);
  };

  const testBasicConnection = async () => {
    addResult('Testing basic Puter.js connection...', 'info');
    
    if (!isReady) {
      addResult('❌ Puter.js not ready', 'error');
      return;
    }

    try {
      addResult('✅ Puter.js is loaded and ready', 'success');
      
      // Test basic chat without model
      addResult('Testing basic chat (no model)...', 'info');
      const response1 = await chat('Say "hello"');
      addResult(`Raw Response: ${JSON.stringify(response1)}`, 'success');
      
      // Extract content like the main app does
      let content = '';
      if (response1.message?.content) {
        content = response1.message.content;
      } else if (response1.content) {
        content = response1.content;
      }
      addResult(`Extracted Content: "${content}"`, 'success');
      
      // Test chat with model
      addResult('Testing chat with gpt-4o-mini...', 'info');
      const response2 = await chat('Say "hello"', { model: 'gpt-4o-mini' });
      addResult(`Raw Response: ${JSON.stringify(response2)}`, 'success');
      
      // Extract content
      let content2 = '';
      if (response2.message?.content) {
        content2 = response2.message.content;
      } else if (response2.content) {
        content2 = response2.content;
      }
      addResult(`Extracted Content: "${content2}"`, 'success');
      
      // Test image generation
      addResult('Testing image generation...', 'info');
      try {
        const imageElement = await generateImage('A simple cat');
        addResult(`✅ Image generated: ${imageElement.width}x${imageElement.height}`, 'success');
      } catch (imgErr: any) {
        addResult(`❌ Image generation failed: ${imgErr.message}`, 'error');
      }
      
    } catch (err: any) {
      addResult(`❌ Error: ${err.message}`, 'error');
    }
  };

  const testImageGeneration = async () => {
    if (!isReady) {
      addResult('❌ Puter.js not ready', 'error');
      return;
    }

    addResult('Testing image generation...', 'info');
    
    try {
      // Test without model first
      addResult('Trying image generation without model...', 'info');
      const imageElement1 = await generateImage('A simple red circle');
      addResult(`✅ Image generated without model: ${imageElement1.width}x${imageElement1.height}`, 'success');
      
      // Test with model
      addResult('Trying image generation with dall-e-3...', 'info');
      const imageElement2 = await generateImage('A simple blue square', { model: 'dall-e-3' });
      addResult(`✅ Image generated with dall-e-3: ${imageElement2.width}x${imageElement2.height}`, 'success');
      
    } catch (err: any) {
      addResult(`❌ Image generation failed: ${err.message}`, 'error');
      console.error('Image generation error:', err);
    }
  };

  const testCustomInput = async () => {
    if (!testInput.trim() || !isReady) return;
    
    setIsRunning(true);
    addResult(`Testing: "${testInput}"`, 'info');
    
    try {
      const response = await chat(testInput);
      addResult(`Raw Response: ${JSON.stringify(response)}`, 'success');
      
      // Extract content like the main app does
      let content = '';
      if (response.message?.content) {
        content = response.message.content;
      } else if (response.content) {
        content = response.content;
      }
      addResult(`Extracted Content: "${content}"`, 'success');
      
    } catch (err: any) {
      addResult(`❌ Error: ${err.message}`, 'error');
    } finally {
      setIsRunning(false);
    }
  };

  const testTTS = async () => {
    if (!isReady) {
      addResult('❌ Puter.js not ready', 'error');
      return;
    }

    addResult('Testing Text-to-Speech...', 'info');
    
    try {
      addResult('Testing TTS with "Hello world"...', 'info');
      
      // Test the playSpeech function which includes textToSpeech
      await playSpeech('Hello world, this is a test of the text to speech system.');
      addResult('✅ TTS test completed successfully', 'success');
    } catch (err: any) {
      addResult(`❌ TTS failed: ${err.message}`, 'error');
      console.error('TTS error:', err);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bug className="w-5 h-5" />
          <CardTitle>Debug Panel</CardTitle>
        </div>
        <CardDescription>
          Test Puter.com API integration and debug responses
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="flex items-center gap-2">
          <span className="font-medium">Status:</span>
          {isLoading ? (
            <Badge variant="secondary">Loading...</Badge>
          ) : isReady ? (
            <Badge variant="default" className="bg-green-100 text-green-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              Ready
            </Badge>
          ) : (
            <Badge variant="destructive">
              <XCircle className="w-3 h-3 mr-1" />
              Not Ready
            </Badge>
          )}
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Test Controls */}
        <div className="space-y-2">
          <Button 
            onClick={testBasicConnection}
            disabled={!isReady || isLoading}
            className="w-full"
          >
            <Play className="w-4 h-4 mr-2" />
            Run Basic Tests
          </Button>
          
          <div className="grid grid-cols-2 gap-2">
            <Button 
              onClick={testImageGeneration}
              disabled={!isReady || isLoading}
              className="w-full"
              variant="outline"
            >
              <Image className="w-4 h-4 mr-2" />
              Test Images
            </Button>
            
            <Button 
              onClick={testTTS}
              disabled={!isReady || isLoading}
              className="w-full"
              variant="outline"
            >
              <Volume2 className="w-4 h-4 mr-2" />
              Test TTS
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Textarea
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              placeholder="Enter test message..."
              className="flex-1"
              rows={2}
            />
            <Button 
              onClick={testCustomInput}
              disabled={!isReady || isLoading || !testInput.trim() || isRunning}
            >
              Test
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium">Test Results:</span>
            <Button variant="outline" size="sm" onClick={clearResults}>
              Clear
            </Button>
          </div>
          
          <div className="bg-muted p-3 rounded-md h-64 overflow-y-auto font-mono text-sm">
            {testResults.length === 0 ? (
              <p className="text-muted-foreground">No tests run yet</p>
            ) : (
              testResults.map((result, index) => (
                <div key={index} className="mb-1">
                  {result}
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}