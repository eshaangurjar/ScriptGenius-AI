import React, { useState } from 'react';
import { CopyIcon, CheckIcon } from './Icon';

interface ScriptCardProps {
  content: string;
}

export const ScriptCard: React.FC<ScriptCardProps> = ({ content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
        <h3 className="text-sm font-semibold text-gray-700">Documentary Script</h3>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
        >
          {copied ? <CheckIcon className="w-3.5 h-3.5 text-green-600" /> : <CopyIcon className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy Text'}
        </button>
      </div>
      <div className="p-6 overflow-y-auto max-h-[600px] prose prose-indigo max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed font-serif">
        {content}
      </div>
    </div>
  );
};
