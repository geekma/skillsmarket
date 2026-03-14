"use client";

import { ShieldCheck, ShieldAlert, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';

interface SecurityXRayProps {
  level: 'GREEN' | 'YELLOW' | 'RED';
  note: string | null;
  noteZh: string | null;
  mode: 'geek' | 'noob';
}

export default function SecurityXRay({ level, note, noteZh, mode }: SecurityXRayProps) {
  const { t, i18n } = useTranslation();

  const config = {
    GREEN: {
      color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200',
      icon: ShieldCheck,
      title: t('security.greenTitle'),
      desc: t('security.greenDesc'),
    },
    YELLOW: {
      color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200',
      icon: ShieldAlert,
      title: t('security.yellowTitle'),
      desc: t('security.yellowDesc'),
    },
    RED: {
      color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200',
      icon: Shield,
      title: t('security.redTitle'),
      desc: t('security.redDesc'),
    }
  };

  const active = config[level] || config.GREEN;
  const Icon = active.icon;

  const currentLang = i18n.language?.startsWith('zh') ? 'Zh' : '';

  return (
    <div className={"p-4 rounded-xl border " + active.bg + " " + active.border + " flex items-start space-x-4 transition-all"}>
      <div className={"p-2 bg-white rounded-full shadow-sm " + active.color}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className={"font-semibold " + active.color}>{active.title}</h4>
        <p className="text-gray-700 text-sm mt-1 mb-2">{active.desc}</p>
        {(note || noteZh) && (
          <div className="bg-white/60 p-3 rounded-lg text-sm border border-black/5">
            <span className="font-medium text-gray-900 block mb-1">{t('security.noteLabel')}</span>
            <div className="text-gray-600 prose prose-sm max-w-none prose-slate">
              <ReactMarkdown>{(noteZh || note) && currentLang === 'Zh' ? noteZh : (note || noteZh)}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
