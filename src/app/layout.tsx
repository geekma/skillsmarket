import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import I18nProvider from '@/components/I18nProvider';

const inter = Inter({ subsets: ['latin'] });

import SiteSettingsProvider from '@/components/SiteSettingsProvider';

import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import path from 'path';
import fs from 'fs';

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const locale = cookieStore.get('i18next')?.value === 'zh' ? 'zh' : 'en';

  const configs = await prisma.systemConfig.findMany({
    where: {
      configKey: {
        in: [
          `site_name_${locale}`,
          `site_slogan_${locale}`,
          `home_slogan_sub_${locale}`
        ]
      }
    }
  });

  const configMap = configs.reduce<Record<string, string>>((acc, curr) => {
    acc[curr.configKey] = curr.configVal;
    return acc;
  }, {});

  const siteName = configMap[`site_name_${locale}`] || (locale === 'zh' ? 'AI 超能力市场' : 'AI Superpower Market');
  const siteSlogan = configMap[`site_slogan_${locale}`] || (locale === 'zh' ? '属于每个人的 AI 超能力市场。' : 'The AI Superpower Market for everyone.');
  const siteDesc = configMap[`home_slogan_sub_${locale}`] || 'MCP + Skills + 工作流，一站式为你的 AI 赋能。';

  return {
    title: `${siteName} | ${siteSlogan}`,
    description: siteDesc,
    authors: [{ name: 'geek007', url: 'mailto:geek007@live.com' }],
    other: {
      author: 'geek007@live.com',
    },
    openGraph: {
      title: siteName,
      description: siteSlogan,
      type: 'website',
    }
  };
}

function Attribution() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `console.log("%c Developed by geek007@live.com ","background: #24272e; color: #729fcf; padding: 5px; border-radius: 3px; font-family: sans-serif;");`,
      }}
    />
  );
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const locale = cookieStore.get('i18next')?.value === 'zh' ? 'zh' : 'en';

  // Load translation resources on server for hydration
  const translationsPath = path.join(process.cwd(), 'public/locales', locale, 'common.json');
  let resources = {};
  try {
    const fileContents = fs.readFileSync(translationsPath, 'utf8');
    resources = {
      [locale]: {
        common: JSON.parse(fileContents)
      }
    };
  } catch (error) {
    console.error('Failed to load translations on server:', error);
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <Attribution />
      </head>
      <body className={inter.className + " min-h-screen flex flex-col bg-gray-50/50"} suppressHydrationWarning>
        <I18nProvider locale={locale} resources={resources}>
          <SiteSettingsProvider>
            <Header />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <div id="modal-root"></div>
          </SiteSettingsProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
