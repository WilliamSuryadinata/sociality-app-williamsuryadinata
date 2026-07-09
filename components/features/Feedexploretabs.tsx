'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Home, Compass } from 'lucide-react';

export type FeedTab = 'feed' | 'explore';

interface FeedExploreTabsProps {
  value: FeedTab;
  onChange: (tab: FeedTab) => void;
}

const TABS: { key: FeedTab; label: string; icon: React.ElementType }[] = [
  { key: 'feed', label: 'Feed', icon: Home },
  { key: 'explore', label: 'Explore', icon: Compass },
];

export default function FeedExploreTabs({
  value,
  onChange,
}: FeedExploreTabsProps) {
  return (
    <div className='flex items-center justify-center gap-1 py-4'>
      {TABS.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = value === tab.key;

        return (
          <React.Fragment key={tab.key}>
            <button
              type='button'
              onClick={() => onChange(tab.key)}
              className='relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors'
            >
              {isActive && (
                <motion.div
                  layoutId='feed-explore-active-bg'
                  className='absolute inset-0 rounded-full bg-gradient-to-r from-[#6936F2]/40 to-[#6936F2]/10 border border-[#6936F2]/40'
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className='relative flex items-center gap-2'>
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-white' : 'text-zinc-500'
                  }`}
                />
                <span
                  className={`transition-colors ${
                    isActive ? 'text-white' : 'text-zinc-500'
                  }`}
                >
                  {tab.label}
                </span>
              </span>
            </button>

            {/* Garis pembatas gradient di antara Feed & Explore */}
            {index === 0 && (
              <div className='w-px h-6 bg-gradient-to-b from-transparent via-[#3f3f46] to-transparent mx-1' />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
