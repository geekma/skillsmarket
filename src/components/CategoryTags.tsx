"use client";

import { CategoryType } from '@/types';
import { useTranslation } from 'react-i18next';
import LucideIcon from './LucideIcon';

interface CategoryTagsProps {
  categories: CategoryType[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export default function CategoryTags({ categories, selectedId, onSelect }: CategoryTagsProps) {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('zh') ? 'Zh' : '';

  const allBtnClass = "px-4 py-2 rounded-full text-sm font-medium transition-colors " +
    (selectedId === null ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200');

  return (
    <div className="flex flex-wrap gap-2 my-4 justify-center">
      <button onClick={() => onSelect(null)} className={allBtnClass}>
        {t('filter.allScenes')}
      </button>
      {categories.map((cat) => {
        const catBtnClass = "px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 " +
          (selectedId === cat.id
            ? 'bg-blue-600 text-white shadow-md'
            : 'bg-white border text-gray-700 hover:border-blue-400 hover:text-blue-600');

        return (
          <button key={cat.id} onClick={() => onSelect(cat.id)} className={catBtnClass}>
            <LucideIcon name={cat.icon} className="shrink-0 w-4 h-4" />
            <span>{(cat as any)[`name${currentLang}`] || cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
