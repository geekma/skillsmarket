"use client";

import React from 'react';
import * as Icons from '@lobehub/icons';
import { Box } from 'lucide-react'; // Fallback icon

interface ClientIconProps {
  iconName?: string | null;
  size?: number | string;
  className?: string;
}

const ClientIcon: React.FC<ClientIconProps> = ({ iconName, size = 24, className = "" }) => {
  if (!iconName) {
    return <Box size={size} className={className} />;
  }

  // Look up the component in the Icons bundle
  const IconComponent = (Icons as any)[iconName];

  if (!IconComponent) {
    console.warn(`Icon "${iconName}" not found in @lobehub/icons`);
    return <Box size={size} className={className} />;
  }

  return <IconComponent size={size} className={className} />;
};

export default ClientIcon;
