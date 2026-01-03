import React, { useState } from 'react';
import { SEOData } from '../types';
import { CopyIcon, CheckIcon } from './Icon';

interface SEOCardProps {
  data: SEOData;
}

export const SEOCard: React.FC<SEOCardProps> = ({ data }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const CopyButton = ({ text, field }: { text: string; field: string }) => (
    <button
      onClick={() => copyToClipboard(text, field)}
      className="ml-2 p-1 text-gray-400 hover:text-indigo-600 transition-colors"
      title="Copy"
    >
      {copiedField === field ? <CheckIcon className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-1">
        
        {/* Title */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Video Title</label>
            <CopyButton text={data.title} field="title" />
          </div>
          <p className="text-lg font-medium text-gray-900">{data.title}</p>
        </div>

        {/* Description */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
            <CopyButton text={data.description} field="description" />
          </div>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{data.description}</p>
        </div>

        {/* Tags */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-3">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tags</label>
            <CopyButton text={data.tags.join(', ')} field="tags" />
          </div>
          <div className="flex flex-wrap gap-2">
            {data.tags.map((tag, idx) => (
              <span key={idx} className="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs rounded-full border border-gray-200">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Hashtags */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-start mb-3">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Hashtags</label>
            <CopyButton text={data.hashtags.join(' ')} field="hashtags" />
          </div>
          <div className="flex flex-wrap gap-2">
            {data.hashtags.map((tag, idx) => (
              <span key={idx} className="text-indigo-600 font-medium text-sm">
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
