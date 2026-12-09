import React, { useState } from 'react';
import { User } from 'lucide-react';

export default function Avatar({
  user,
  size = 'md',
  className = '',
  onClick,
  title,
  alt
}) {
  const [imageError, setImageError] = useState(false);

  // Normalize user data
  const name = typeof user === 'string' ? user : (user?.name || 'Student');
  const avatarUrl = typeof user === 'object' ? user?.avatarUrl : null;
  const initials = typeof user === 'object'
    ? (user?.avatar || (name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'AI'))
    : (user || 'AI');

  const sizeClasses = {
    xs: 'w-5 h-5 text-[9px]',
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm',
    xl: 'w-16 h-16 text-lg',
    '2xl': 'w-20 h-20 md:w-24 md:h-24 text-2xl'
  };

  const containerSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div
      onClick={onClick}
      title={title || name}
      className={`relative rounded-full shrink-0 overflow-hidden select-none flex items-center justify-center font-bold tracking-tight border border-[#E1E8ED] dark:border-[#38444D] ${
        onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''
      } ${containerSize} ${className}`}
    >
      {avatarUrl && !imageError ? (
        <img
          src={avatarUrl}
          alt={alt || `${name}'s profile photo`}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        <div className="w-full h-full bg-[#1DA1F2] text-white flex items-center justify-center font-bold">
          {initials && initials.length > 0 ? (
            <span>{initials}</span>
          ) : (
            <User size={size === '2xl' ? 36 : size === 'xl' ? 24 : 14} />
          )}
        </div>
      )}
    </div>
  );
}
