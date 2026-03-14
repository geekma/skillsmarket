"use client";

import { Search } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

export default function HeaderSearch() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    useEffect(() => {
        if (open && inputRef.current) inputRef.current.focus();
    }, [open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            router.push('/search?q=' + encodeURIComponent(query.trim()));
            setOpen(false);
            setQuery('');
        }
    };

    return open ? (
        <form onSubmit={handleSubmit} className="flex items-center">
            <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('search.placeholder')}
                onBlur={() => { if (!query) setOpen(false); }}
                className="w-48 md:w-64 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
        </form>
    ) : (
        <button onClick={() => setOpen(true)} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <Search className="w-5 h-5" />
        </button>
    );
}
