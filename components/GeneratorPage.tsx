
import React, { useState } from 'react';
import { Sparkles, Loader2, Download, Image as ImageIcon } from 'lucide-react';
import { api } from '../services/api';
import type { User } from '../types';

interface GeneratorPageProps {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const ImageSkeleton: React.FC = () => (
    <div className="aspect-square bg-gray-200 dark:bg-gray-800 rounded-2xl shimmer-bg"></div>
);

const GeneratorPage: React.FC<GeneratorPageProps> = ({ user, setUser }) => {
  const [prompt, setPrompt] = useState('');
  const [numberOfImages, setNumberOfImages] = useState(1);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cost = 5 * numberOfImages;

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }
    if (user.credits < cost) {
      setError("Insufficient credits. Please purchase a new plan.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const result = await api.generateImage(prompt, numberOfImages);
      setGeneratedImages(result.images);
      setUser(prev => prev ? { ...prev, credits: result.newCredits } : null);
    } catch (err: any) {
      setError(err.message || "An error occurred during image generation.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    const safePrompt = prompt.slice(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `xry_ai_${safePrompt || 'image'}_${index + 1}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Input Section */}
        <div className="sticky top-24 z-10 p-6 glass-card rounded-3xl shadow-2xl">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your imagination… e.g., a futuristic cyberpunk city in rain"
              className="flex-grow w-full rounded-xl border-0 py-3.5 px-4 text-gray-900 dark:text-white bg-white/50 dark:bg-black/20 ring-1 ring-inset ring-gray-300/50 dark:ring-white/10 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
            />
            <div className="flex items-center gap-4">
              <select
                value={numberOfImages}
                onChange={(e) => setNumberOfImages(Number(e.target.value))}
                className="rounded-xl border-0 py-3.5 px-4 text-gray-900 dark:text-white bg-white/50 dark:bg-black/20 ring-1 ring-inset ring-gray-300/50 dark:ring-white/10 focus:ring-2 focus:ring-inset focus:ring-indigo-600"
              >
                <option value={1}>1 Image</option>
                <option value={2}>2 Images</option>
                <option value={3}>3 Images</option>
              </select>
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="flex-shrink-0 flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3.5 font-semibold text-white bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 hover:bg-indigo-500 transition-all transform hover:scale-105 disabled:bg-indigo-400 disabled:cursor-not-allowed disabled:scale-100"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Sparkles size={20} />
                )}
                <span>Generate ({cost})</span>
              </button>
            </div>
          </div>
          {error && <p className="text-sm text-red-400 mt-3 text-center md:text-left">{error}</p>}
        </div>

        {/* Output Section */}
        <div className="mt-12">
            {isLoading && (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: numberOfImages }).map((_, i) => <ImageSkeleton key={i} />)}
                 </div>
            )}

            {!isLoading && generatedImages.length === 0 && (
                <div className="text-center p-8 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-3xl">
                    <ImageIcon className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold">Your AI-generated images will appear here</h3>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Let your creativity flow and see what you can create!</p>
                </div>
            )}

            {generatedImages.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {generatedImages.map((imageSrc, index) => (
                  <div 
                    key={index} 
                    className="group relative overflow-hidden rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 transition-transform duration-300 hover:!scale-105"
                    style={{transformStyle: 'preserve-3d', transform: 'perspective(1000px)'}}
                  >
                    <img src={imageSrc} alt={`Generated image ${index + 1} for prompt: ${prompt}`} className="w-full h-full object-cover aspect-square transition-transform duration-300 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                      <button 
                        onClick={() => handleDownload(imageSrc, index)}
                        className="flex items-center gap-2 px-5 py-3 bg-white/90 text-black font-semibold rounded-full hover:bg-white transition-all transform hover:scale-110"
                       >
                         <Download size={18} /> Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default GeneratorPage;
