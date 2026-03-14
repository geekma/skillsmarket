import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import os from 'os';
import AdmZip from 'adm-zip';
import prisma from '@/lib/prisma';
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

// 已移除遗留的递归 getGithubFiles 函数，改用更高效的 Zipball 方案。

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;
    const skillsBaseDir = process.env.SKILLS_SOURCE_DIR || path.join(process.cwd(), 'skills');
    const skillDir = path.resolve(skillsBaseDir.replace('~', os.homedir()), slug);

    try {
        const zip = new AdmZip();

        if (fs.existsSync(skillDir)) {
            zip.addLocalFolder(skillDir);
        } else {
            // Fallback to GitHub
            const skill = await prisma.skill.findUnique({ where: { slug } });
            if (!skill || !skill.githubUrl) {
                return NextResponse.json({ error: 'Skill not found and no source URL available' }, { status: 404 });
            }

            // Parse GitHub URL
            const finalUrl = skill.downloadUrl || skill.githubUrl;
            if (finalUrl?.includes('example.com') || finalUrl?.includes('github.com/example')) {
                return NextResponse.json({ 
                    error: `The source for "${skill.name}" is currently set to a placeholder URL (Example.com). Please update the skill's GitHub URL in the admin panel.` 
                }, { status: 400 });
            }

            const url = new URL(finalUrl!);
            const parts = url.pathname.split('/').filter(Boolean);
            const owner = parts[0];
            const repo = parts[1];
            
            let ref: string | undefined = undefined;
            let subPath = '';

            if (parts.length > 3 && (parts[2] === 'tree' || parts[2] === 'blob')) {
                ref = parts[3];
                subPath = parts.slice(4).join('/');
            } else {
                subPath = url.searchParams.get('path') || '';
                ref = url.searchParams.get('ref') || undefined;
            }

            if (!owner || !repo) {
                return NextResponse.json({ error: 'Invalid GitHub URL' }, { status: 400 });
            }

            const filesFound: { path: string; content: Buffer }[] = [];
            
            // 使用 Zipball 下载整个仓库
            let zipballData: any;
            try {
                const response = await octokit.repos.downloadZipballArchive({
                    owner,
                    repo,
                    ref: ref || 'main',
                });
                zipballData = response.data;
                console.log(`Successfully downloaded zipball for ${owner}/${repo}. Status: ${response.status}, Data type: ${typeof zipballData}`);
            } catch (err: any) {
                // 如果 main 失败且未指定 ref，尝试 master
                if (!ref && err.status === 404) {
                    try {
                        const fallbackResponse = await octokit.repos.downloadZipballArchive({
                            owner,
                            repo,
                            ref: 'master',
                        });
                        zipballData = fallbackResponse.data;
                        console.log(`Successfully downloaded fallback zipball for ${owner}/${repo}. Status: ${fallbackResponse.status}`);
                    } catch (fallbackErr: any) {
                        return NextResponse.json({ 
                            error: `Failed to download repository. Could not find branch 'main' or 'master'. Or the repository is private.` 
                        }, { status: 404 });
                    }
                } else {
                    return NextResponse.json({ 
                        error: `GitHub API error: ${err.message}. Please check if the repository exists and is public.` 
                    }, { status: err.status || 500 });
                }
            }

            if (!zipballData) {
                return NextResponse.json({ error: 'GitHub returned empty zipball data' }, { status: 500 });
            }

            const githubZip = new AdmZip(Buffer.from(zipballData as any));
            const zipEntries = githubZip.getEntries();
            
            // GitHub Zipball 的根目录通常是 "owner-repo-hash/"
            const rootDir = zipEntries[0].entryName.split('/')[0];
            const targetPrefix = `${rootDir}/${subPath}${subPath.endsWith('/') ? '' : '/'}`;

            zipEntries.forEach(entry => {
                if (entry.entryName.startsWith(targetPrefix) && !entry.isDirectory) {
                    const relativePath = entry.entryName.substring(targetPrefix.length);
                    filesFound.push({
                        path: relativePath,
                        content: entry.getData()
                    });
                }
            });

            if (filesFound.length === 0) {
                // 如果在 main 分支没找到，且没指定 ref，尝试 master
                if (!ref) {
                    return NextResponse.json({ error: `No files found in ${subPath}. Try configuring accurate branch or check path.` }, { status: 404 });
                }
                return NextResponse.json({ error: 'No files found for this skill' }, { status: 404 });
            }

            for (const file of filesFound) {
                zip.addFile(file.path, file.content);
            }
        }

        const buffer = zip.toBuffer();

        return new NextResponse(new Uint8Array(buffer), {
            status: 200,
            headers: {
                'Content-Type': 'application/zip',
                'Content-Disposition': `attachment; filename="${slug}.zip"`,
            },
        });
    } catch (error: any) {
        console.error('Error creating zip:', error);
        return NextResponse.json({ error: `Failed to create download package: ${error.message}` }, { status: 500 });
    }
}
