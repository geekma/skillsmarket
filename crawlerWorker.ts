// crawlerWorker.ts
import { Octokit } from "@octokit/rest";
import cron from "node-cron";
import { CrawlerAgent } from "./src/lib/agents";

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

/**
 * 抓取单个仓库的流程
 */
async function processRepository(owner: string, repo: string, repoUrl: string) {
    try {
        console.log(`[Crawler] 开始分析仓库: ${owner}/${repo}`);

        // 1. 提取 (Extraction) - 获取 README
        const { data: readmeData } = await octokit.repos.getReadme({ owner, repo });
        const readmeContent = Buffer.from(readmeData.content, "base64").toString("utf-8");

        // 1.1 获取目录结构 (可选但推荐)
        let repoStructure = '';
        try {
            const { data: tree } = await octokit.repos.getContent({ owner, repo, path: '' });
            if (Array.isArray(tree)) {
                repoStructure = tree.map(f => `${f.type === 'dir' ? '[DIR]' : '[FILE]'} ${f.path}`).join('\n');
            }
        } catch (e) {
            // ignore
        }

        // 2. 转化 (Transformation) - 调用 CrawlerAgent
        const crawlerAgent = new CrawlerAgent();
        const repoInfo = { description: '' }; // Simple placeholder since we don't have full repo info here easily
        
        const extractedJson = await crawlerAgent.run({
            mode: 'mcp',
            url: repoUrl,
            repoInfo,
            repoStructure,
            readmeContent
        });

        // The agent returns { items: [...] } for 'mcp' mode
        const item = extractedJson.items?.[0] || extractedJson;
        console.log(`[Crawler] Agent 提取成功: ${item.title}`);

        // 3. 加载 (Load) - 存入数据库待审批表 (伪代码)
        /*
        await prisma.crawlerJob.create({
          data: {
            repoUrl: repoUrl,
            status: 'PENDING',
            extractedData: item
          }
        });
        */
        console.log(`[Crawler] 数据已进入待审批队列。\n`);

    } catch (error: any) {
        console.error(`[Crawler Error] 分析 ${owner}/${repo} 失败:`, error.message);
    }
}

/**
 * 发现流程 (Discovery): 搜索 GitHub 上最新的 MCP 仓库
 */
async function discoverMcpRepos() {
    console.log("[Crawler] 开始发现新 MCP 仓库...");
    try {
        const { data } = await octokit.search.repos({
            q: "topic:mcp-server OR topic:modelcontextprotocol",
            sort: "updated",
            order: "desc",
            per_page: 10, // 每次扫描前 10 个最新活跃的
        });

        for (const item of data.items) {
            // 在这里可以先查询数据库，对比 item.pushed_at 或 lastCommitSha
            // 如果已存在且没更新，则跳过
            if (!item.owner) continue;
            await processRepository(item.owner.login, item.name, item.html_url);
        }
    } catch (error) {
        console.error("[Crawler Error] 发现流程失败:", error);
    }
}

// 设置定时任务：每 4 小时执行一次发现与抓取
cron.schedule("0 */4 * * *", () => {
    discoverMcpRepos();
});

// 手动触发一次测试
// discoverMcpRepos();