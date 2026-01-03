import React from 'react';

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick, disabled }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-b-2
        ${disabled ? 'opacity-50 cursor-not-allowed text-gray-400 border-transparent' : ''}
        ${isActive 
          ? 'text-indigo-600 border-indigo-600 bg-indigo-50/50' 
          : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'}
      `}
    >
      {label}
    </button>
  );
};
