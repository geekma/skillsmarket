import { Metadata } from 'next';
import prisma from '@/lib/prisma';
import McpDetailClient from './McpDetailClient';

async function getMcp(slug: string) {
  return await prisma.mcpServer.findUnique({
    where: { slug },
    include: {
      categories: { include: { category: true } },
      requiredEnvs: { orderBy: { order: 'asc' } },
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
  const mcp = await getMcp(slug);
  if (!mcp) return { title: 'Not Found' };
  return {
    title: mcp.name + " | AI Superpower Market",
    description: mcp.description,
  };
}

export default async function McpDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mcp = await getMcp(slug);
  const clients = await getClients();

  if (!mcp) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Not Found</h1>
      </div>
    );
  }

  return <McpDetailClient mcp={JSON.parse(JSON.stringify(mcp))} clients={JSON.parse(JSON.stringify(clients))} />;
}
