"use client";

import * as LucideIcons from 'lucide-react';
import type { LucideIcon as LucideIconType } from 'lucide-react';

interface LucideIconProps {
  name: string | null;
  className?: string;
  size?: number;
}

export default function LucideIcon({ name, className = "w-4 h-4", size }: LucideIconProps) {
  if (!name) return null;

  // If it's an emoji (roughly check for non-ASCII or just common emoji usage)
  // Or if it's explicitly not a Lucide icon name pattern
  if (name.length <= 2 || !/^[a-zA-Z0-9-_]+$/.test(name)) {
    return <span className={className}>{name}</span>;
  }

  // Normalize icon name to PascalCase for Lucide lookup
  // e.g., "file-chart-column-increasing" -> "FileChartColumnIncreasing"
  const pascalName = name
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join('');

  const iconMap = LucideIcons as unknown as Record<string, any>;
  const IconComponent = iconMap[pascalName] || iconMap[name];

  if (IconComponent) {
    const Component = IconComponent;
    return <Component className={className} size={size} />;
  }

  // Fallback to text
  return <span className={className}>{name}</span>;
}
