import React, { useState } from 'react';

interface UserAvatarProps {
  username: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ username, size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-11 h-11 text-sm'
  }[size];

  // High-resolution UI Avatar URL with gold/amber branding
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=f59e0b&color=0f172a&bold=true&font-size=0.45`;

  const initials = (username || 'U').slice(0, 2).toUpperCase();

  return (
    <div className={`relative flex items-center justify-center shrink-0 rounded-xl overflow-hidden border border-amber-300 shadow-sm ${sizeClasses} ${className}`}>
      {!imgError ? (
        <img
          src={avatarUrl}
          alt={username}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-tr from-amber-500 to-yellow-500 text-slate-950 font-black flex items-center justify-center">
          {initials}
        </div>
      )}
    </div>
  );
};
