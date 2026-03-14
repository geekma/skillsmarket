import { Metadata } from 'next';
import prisma from '@/lib/prisma';
import SkillDetailClient from './SkillDetailClient';

async function getSkill(slug: string) {
    return await prisma.skill.findFirst({
        where: { slug },
        include: {
            categories: { include: { category: true } },
            installTemplates: { include: { clientApplication: true } }
        }
    });
}

async function getClients() {
    return await prisma.clientApplication.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
    });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const skill = await getSkill(slug);
    if (!skill) return { title: 'Not Found' };
    return {
        title: skill.name + " | AI Superpower Market",
        description: skill.description,
    };
}

export default async function SkillDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const skill = await getSkill(slug);
    const clients = await getClients();

    if (!skill) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-24 text-center">
                <h1 className="text-3xl font-bold">Not Found</h1>
            </div>
        );
    }

    return <SkillDetailClient skill={JSON.parse(JSON.stringify(skill))} clients={JSON.parse(JSON.stringify(clients))} />;
}
