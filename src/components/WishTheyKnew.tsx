import React, { useState, useEffect } from 'react';
import {
  Lightbulb,
  Sparkles,
  ThumbsUp,
  Share2,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Tag,
  GraduationCap
} from 'lucide-react';
import { WishTheyKnewItem } from '../types';

interface WishTheyKnewProps {
  items: WishTheyKnewItem[];
  onNavigateToAsk: (topic: string) => void;
}

export const WishTheyKnew: React.FC<WishTheyKnewProps> = ({
  items: initialItems,
  onNavigateToAsk,
}) => {
  const [items, setItems] = useState<WishTheyKnewItem[]>(initialItems);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [upvotedIds, setUpvotedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('campuslore_wish_upvoted_ids');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const categories = ['All', 'Academics', 'Hackathons', 'Internships', 'Placements', 'Projects', 'Campus Life'];

  const filteredItems = selectedCategory === 'All'
    ? items
    : items.filter(item => item.category.toLowerCase() === selectedCategory.toLowerCase());

  const handleUpvote = (id: string) => {
    const isUpvoted = upvotedIds.includes(id);
    const nextUpvoted = isUpvoted
      ? upvotedIds.filter(item => item !== id)
      : [...upvotedIds, id];

    setUpvotedIds(nextUpvoted);
    try {
      localStorage.setItem('campuslore_wish_upvoted_ids', JSON.stringify(nextUpvoted));
    } catch (e) {
      console.error(e);
    }

    const delta = isUpvoted ? -1 : 1;
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const currentCount = item.upvotes ?? item.helpfulCount ?? 0;
        return { ...item, upvotes: Math.max(0, currentCount + delta) };
      }
      return item;
    }));
  };

  const handleShare = (quote: string, id: string) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(`"${quote}" - CampusLore Senior Wisdom`);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div id="wish-they-knew-container" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 mb-2">
          <Lightbulb className="h-3.5 w-3.5 text-indigo-600" />
          <span>Curated Senior Wisdom Wall</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
          What Seniors Wish They Knew
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          High-impact realizations from previous batches to save you time, stress, and missed opportunities.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Quotes Bento Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-xs">
          <Lightbulb className="h-8 w-8 text-indigo-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No student wisdom in this category yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Be the first to share key realizations from your academic journey to help future juniors.
          </p>
          <button
            onClick={() => setSelectedCategory('All')}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
          >
            View All Categories
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isUpvoted = upvotedIds.includes(item.id);
            const count = item.upvotes ?? item.helpfulCount ?? 0;

            return (
              <div
                key={item.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs hover:border-slate-300 hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-900">
                      {item.category}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {item.subject || item.relatedSubject}
                    </span>
                  </div>

                  {/* Quote text */}
                  <blockquote className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    "{item.quote}"
                  </blockquote>

                  {item.context && (
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {item.context}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{item.authorBatch || item.authorLabel}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleShare(item.quote, item.id)}
                        title="Copy Quote"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer relative"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        {copiedId === item.id && (
                          <span className="absolute -top-7 -left-4 bg-slate-900 text-white text-[10px] py-0.5 px-1.5 rounded whitespace-nowrap shadow">
                            Copied!
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => handleUpvote(item.id)}
                        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 transition cursor-pointer ${
                          isUpvoted
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700 font-semibold shadow-2xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                        title={isUpvoted ? 'Remove Upvote' : 'Upvote'}
                      >
                        <ThumbsUp className={`h-3 w-3 ${isUpvoted ? 'text-indigo-600 fill-indigo-100' : 'text-slate-500'}`} />
                        <span className="font-bold text-xs">{count}</span>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigateToAsk(`What do seniors say about ${item.subject || item.relatedSubject || item.category}?`)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 py-2 text-center text-xs font-semibold text-slate-800 hover:bg-indigo-50 hover:text-indigo-950 hover:border-indigo-300 transition cursor-pointer"
                  >
                    Ask CampusLore about {item.subject || item.relatedSubject || item.category} →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
