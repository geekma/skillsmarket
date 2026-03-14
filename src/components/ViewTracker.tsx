"use client";

import { useEffect, useRef } from 'react';

interface ViewTrackerProps {
    targetType: 'mcp' | 'skill';
    targetId: string;
}

export default function ViewTracker({ targetType, targetId }: ViewTrackerProps) {
    const tracked = useRef(false);

    useEffect(() => {
        if (tracked.current) return;
        tracked.current = true;
        fetch('/api/stats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'view', targetType, targetId })
        }).catch(() => { });
    }, [targetType, targetId]);

    return null;
}
