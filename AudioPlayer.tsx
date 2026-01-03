import React, { useState, useEffect, useRef } from 'react';
import { generateAudioFromText } from '../services/geminiService';
import { createWavBlob } from '../utils/wavUtils';
import { LoaderIcon } from './Icon';

interface AudioPlayerProps {
  script: string;
  language: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ script, language }) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'ready'>('idle');
  const [showTranscript, setShowTranscript] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Auto-generate audio when script changes
  useEffect(() => {
    let isMounted = true;

    const generate = async () => {
      if (!script) return;
      
      // Cleanup previous url
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      setStatus('loading');
      try {
        const base64Data = await generateAudioFromText(script, language);
        if (!isMounted) return;

        // Convert raw PCM Base64 to WAV Blob URL for the audio element
        const wavBlob = createWavBlob(base64Data);
        const url = URL.createObjectURL(wavBlob);
        
        setAudioUrl(url);
        setStatus('ready');
      } catch (e) {
        if (!isMounted) return;
        setStatus('error');
      }
    };

    generate();

    return () => {
      isMounted = false;
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script, language]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>🎧 Audio Narration ({language})</span>
        </h3>

        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center py-12 text-indigo-600 bg-gray-50 rounded-lg border border-dashed border-gray-200">
            <LoaderIcon className="w-8 h-8 animate-spin mb-3" />
            <p className="text-sm font-medium">Synthesizing voice (this may take a moment)...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center text-sm">
            Failed to generate audio. The content might be too long or an API issue occurred.
          </div>
        )}

        {status === 'ready' && audioUrl && (
          <div className="flex flex-col gap-4">
             <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-lg border border-indigo-100 flex flex-col items-center">
                {/* Standard HTML5 Audio Player */}
                <audio 
                  ref={audioRef}
                  controls 
                  src={audioUrl} 
                  className="w-full h-12 focus:outline-none"
                  autoPlay
                >
                  Your browser does not support the audio element.
                </audio>
                <p className="text-xs text-gray-500 mt-3 text-center">
                  *Preview generated for the first ~5 minutes of the script to ensure speed.
                </p>
             </div>
          </div>
        )}
      </div>

      {/* Transcript Toggle */}
      <div className="border-t border-gray-100 pt-6">
        <button
          onClick={() => setShowTranscript(!showTranscript)}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-2 transition-colors"
        >
          {showTranscript ? 'Hide Transcript' : 'Show Full Transcript'}
        </button>

        {showTranscript && (
          <div className="mt-4 p-6 bg-white border border-gray-200 rounded-lg shadow-sm prose prose-indigo max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed font-serif animate-fade-in-up">
            {script}
          </div>
        )}
      </div>
    </div>
  );
};
