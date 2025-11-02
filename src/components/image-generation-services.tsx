'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { usePuter } from '@/hooks/use-puter';
import { Image } from 'lucide-react';
import { Download } from 'lucide-react';
import { History } from 'lucide-react';
import { Upload } from 'lucide-react';
import { Database } from 'lucide-react';
import { Cloud } from 'lucide-react';
import { Cpu } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import { Zap } from 'lucide-react';
import { Brain } from 'lucide-react';
import { Globe } from 'lucide-react';
import { Bug } from 'lucide-react';
import { Volume2 } from 'lucide-react';
import { Mic } from 'lucide-react';
import { Camera } from 'lucide-react';
import { FileText } from 'lucide-react';
import { Upload } from 'lucide-react';
import { Database } from 'lucide-react';
import { History } from 'lucide-react';

interface ImageGenerationServicesProps {
  services: Array<{
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    models: string[];
  }>;
}

interface GeneratedImage {
  id: string;
  url: string;
  model: string;
  prompt: string;
  timestamp: Date;
}

export function ImageGenerationServices({ services }: ImageGenerationProps) {
  const { generateImage, isReady, isLoading, error } = usePuter();
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [imagePrompt, setImagePrompt] = useState('');
  const [selectedImageModel, setSelectedImageModel] = useState('dall-e-3');
  
  const handleImageGeneration = async () => {
    if (!imagePrompt.trim() || !isReady) return;
    
    setLoading(true);
    setError(null);
    const startTime = Date.now();
    
    try {
      const imageElement = await generateImage(imagePrompt, { model: selectedImageModel });
      
      // Convert image element to data URL
      const dataUrl = imageToDataURL(imageElement);
      setImages(prev => [...prev, dataUrl]);
      
      // Add to usage history
      const history = useUsageHistory();
      history.addRecord({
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
      setError(err.message || 'Failed to generate image');
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (dataUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `generated-image-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearImages = () => {
    setImages([]);
  };

  const imageServices = services.filter(s => s.category === 'image');
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="lg:col-span-2">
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
              ))}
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
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}