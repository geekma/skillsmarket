"use client";

import React, { useMemo } from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface WorkflowNode {
    id: string;
    name: string;
    logoUrl?: string;
    type: 'input' | 'mcp' | 'output';
    description?: string;
    icon?: React.ReactNode;
}

interface WorkflowVisualizerProps {
    items: any[];
    flowData?: string; // Future use for positions
}

export default function WorkflowVisualizer({ items, flowData }: WorkflowVisualizerProps) {
    const { t } = useTranslation();

    const nodes: WorkflowNode[] = useMemo(() => {
        const inputNode: WorkflowNode = {
            id: 'input',
            name: t('workflow.visualizer.userInput', 'User Input'),
            type: 'input',
            description: t('workflow.visualizer.inputDesc', 'Starting point for the workflow'),
            icon: <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500"><Sparkles className="w-5 h-5" /></div>
        };

        const middleNodes: WorkflowNode[] = items.map(item => {
            const isSkill = !!item.skill;
            const entity = isSkill ? item.skill : item.mcpServer;
            return {
                id: entity.id,
                name: entity.name,
                logoUrl: entity.logoUrl,
                type: isSkill ? 'skill' : 'mcp' as any,
                description: item.note || entity.summaryZh || entity.descriptionZh
            };
        });

        const outputNode: WorkflowNode = {
            id: 'output',
            name: t('workflow.visualizer.finalOutput', 'Final Output'),
            type: 'output',
            description: t('workflow.visualizer.outputDesc', 'End result or action'),
            icon: <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500"><Sparkles className="w-5 h-5" /></div>
        };

        return [inputNode, ...middleNodes, outputNode];
    }, [items, t]);

    return (
        <div className="relative w-full overflow-hidden bg-slate-950 rounded-3xl p-8 border border-white/5 shadow-2xl min-h-[500px] flex flex-col items-center gap-12">
            {/* Background Grid */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}>
            </div>

            {/* Animated Glows */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>
            <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px]"></div>

            <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
                {nodes.map((node, index) => (
                    <React.Fragment key={node.id}>
                        {/* Node */}
                        <div className={`
                            group relative w-full p-5 rounded-2xl border transition-all duration-500
                            ${node.type === 'input' ? 'border-blue-500/30 bg-blue-500/5 hover:border-blue-500/50' : 
                              node.type === 'output' ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50' : 
                              'border-white/10 bg-white/5 hover:border-white/20'}
                            flex items-center gap-4 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)]
                        `}>
                            <div className="shrink-0">
                                {node.logoUrl ? (
                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-2 flex items-center justify-center">
                                        <img src={node.logoUrl} alt={node.name} className="w-full h-full object-contain" />
                                    </div>
                                ) : node.icon}
                            </div>
                            <div className="flex-grow">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-white font-bold text-sm">{node.name}</h4>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider
                                        ${node.type === 'input' ? 'bg-blue-500/20 text-blue-400' : 
                                          node.type === 'output' ? 'bg-emerald-500/20 text-emerald-400' : 
                                          'bg-white/10 text-gray-400'}
                                    `}>
                                        {t(`workflow.visualizer.types.${node.type}`, node.type)}
                                    </span>
                                </div>
                                <p className="text-gray-400 text-xs mt-1 line-clamp-1">{node.description}</p>
                            </div>

                            {/* Node Glow Overlay */}
                            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                                 style={{ background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.03), transparent)' }}>
                            </div>
                        </div>

                        {/* Connection Line */}
                        {index < nodes.length - 1 && (
                            <div className="h-12 w-px relative flex flex-col items-center">
                                <div className="h-full w-px bg-gradient-to-b from-white/20 to-white/5"></div>
                                {/* Animated Arrow Tip */}
                                <div className="absolute bottom-0 w-2 h-2 border-r border-b border-white/40 rotate-45 mb-[1px]"></div>
                                {/* Flowing Particle */}
                                <div className="absolute top-0 w-1 h-1 bg-blue-400 rounded-full animate-flow-down shadow-[0_0_10px_#60a5fa]"></div>
                            </div>
                        )}
                    </React.Fragment>
                ))}
            </div>

            <style jsx>{`
                @keyframes flow-down {
                    0% { transform: translateY(0); opacity: 0; }
                    20% { opacity: 1; }
                    80% { opacity: 1; }
                    100% { transform: translateY(48px); opacity: 0; }
                }
                .animate-flow-down {
                    animation: flow-down 2s infinite linear;
                }
            `}</style>
        </div>
    );
}
