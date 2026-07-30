import React, { useState } from 'react';
import { User as UserIcon } from 'lucide-react';

interface UserAvatarProps {
  username: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ username, size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11'
  }[size];

  const iconSizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }[size];

  // Illustrated character avatar seed generated deterministically from username
  const avatarUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username || 'User')}&backgroundColor=fef3c7,f59e0b,fbbf24`;

  return (
    <div className={`relative flex items-center justify-center shrink-0 rounded-xl overflow-hidden bg-amber-50 border border-amber-300 shadow-sm ${sizeClasses} ${className}`}>
      {!imgError ? (
        <img
          src={avatarUrl}
          alt={username}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover p-0.5"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-tr from-amber-500 via-yellow-500 to-amber-600 text-slate-950 flex items-center justify-center">
          <UserIcon className={`${iconSizes} text-slate-950`} />
        </div>
      )}
    </div>
  );
};
