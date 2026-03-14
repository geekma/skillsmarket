import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import os from 'os';
import AdmZip from 'adm-zip';
import prisma from '@/lib/prisma';
import { Octokit } from '@octokit/rest';

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

function getAllFiles(dirPath: string, arrayOfFiles: { path: string; content: string }[] = [], baseDir: string = dirPath) {
    const files = fs.readdirSync(dirPath);

    files.forEach((file) => {
        const fullPath = path.join(dirPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
            getAllFiles(fullPath, arrayOfFiles, baseDir);
        } else {
            const relativePath = path.relative(baseDir, fullPath);
            // Skip binary files for direct install if needed, but for skills mostly text/markdown/js
            const content = fs.readFileSync(fullPath, 'base64');
            arrayOfFiles.push({ path: relativePath, content });
        }
    });

    return arrayOfFiles;
}

// 已移除遗留的递归 getGithubFiles 函数，改用更高效的 Zipball 方案。

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;
    const skillsBaseDir = process.env.SKILLS_SOURCE_DIR || path.join(process.cwd(), 'skills');
    const skillDir = path.resolve(skillsBaseDir.replace('~', os.homedir()), slug);

    try {
        if (fs.existsSync(skillDir)) {
            const files = getAllFiles(skillDir);
            return NextResponse.json({ files });
        } else {
            // Fallback to GitHub
            const skill = await prisma.skill.findUnique({ where: { slug } });
            if (!skill || !skill.githubUrl) {
                return NextResponse.json({ error: 'Skill not found and no source URL available' }, { status: 404 });
            }

            // Parse GitHub URL
            // Format: https://github.com/owner/repo/tree/branch/subpath
            const url = new URL(skill.downloadUrl || skill.githubUrl);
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

            const filesFound: { path: string; content: string }[] = [];
            
            // 使用 Zipball 下载整个仓库 (匿名访问最稳妥的方式，只需 1 次 API 调用)
            const zipball = await octokit.repos.downloadZipballArchive({
                owner,
                repo,
                ref: ref || 'main',
            });

            const githubZip = new AdmZip(Buffer.from(zipball.data as ArrayBuffer));
            const zipEntries = githubZip.getEntries();
            
            // GitHub Zipball 的根目录通常是 "owner-repo-hash/"
            const rootDir = zipEntries[0].entryName.split('/')[0];
            const targetPrefix = `${rootDir}/${subPath}${subPath.endsWith('/') ? '' : '/'}`;

            zipEntries.forEach(entry => {
                if (entry.entryName.startsWith(targetPrefix) && !entry.isDirectory) {
                    const relativePath = entry.entryName.substring(targetPrefix.length);
                    filesFound.push({
                        path: relativePath,
                        content: entry.getData().toString('base64')
                    });
                }
            });

            if (filesFound.length === 0) {
                // 如果在 main 分支没找到，且没指定 ref，尝试 master
                if (!ref) {
                    return NextResponse.json({ error: `No files found in ${subPath} on branch main. Try specifying branch or check path.` }, { status: 404 });
                }
                return NextResponse.json({ error: 'No files found for this skill' }, { status: 404 });
            }

            return NextResponse.json({ files: filesFound });
        }
    } catch (error: any) {
        console.error('Error listing files:', error);
        return NextResponse.json({ error: `Failed to list skill files: ${error.message}` }, { status: 500 });
    }
}
