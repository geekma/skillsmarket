// ============================================================
// 共享 TypeScript 类型
// ============================================================

export interface CategoryType {
    id: string;
    name: string;
    nameZh: string;
    description: string | null;
    icon: string | null;
    order: number;
    translations?: string | null;
}

export interface McpServerType {
    id: string;
    name: string;
    slug: string;
    description: string;
    descriptionZh: string;
    summary: string | null;
    summaryZh: string | null;
    githubUrl: string | null;
    npmPackage: string | null;
    logoUrl: string | null;
    author: string | null;
    stars: number;
    securityLevel: 'GREEN' | 'YELLOW' | 'RED';
    securityNote: string | null;
    securityNoteZh: string | null;
    installMethod: string;
    parameters: string | null;
    noobInstallHelp: string | null;
    noobInstallHelpEn: string | null;
    geekInstallHelp: string | null;
    geekInstallHelpEn: string | null;
    isActive: boolean;
    isFeatured: boolean;
    translations?: string | null;
    categories: {
        category: CategoryType;
    }[];
    requiredEnvs: RequiredEnvType[];
    installTemplates: InstallTemplateType[];
}

export interface SkillType {
    id: string;
    name: string;
    slug: string;
    description: string;
    descriptionZh: string;
    summaryZh: string | null;
    githubUrl: string | null;
    downloadUrl: string | null;
    author: string | null;
    version: string | null;
    stars: number;
    downloads: number;
    securityLevel: string;
    translations?: string | null;
    categories: { category: { id?: string; name: string; nameZh: string; translations?: string | null } }[];
}

export interface RequiredEnvType {
    id: string;
    envKey: string;
    label: string;
    labelZh: string;
    placeholder: string | null;
    isSecret: boolean;
    isRequired: boolean;
    order: number;
    translations?: string | null;
}

export interface ClientApplicationType {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    configFormat: string;
    isActive: boolean;
    order: number;
    iconName: string | null;
    translations?: string | null;
    // 新增字段
    supportsMcp: boolean;
    supportsSkills: boolean;
    mcpConfigPaths: string | null;
    skillConfigPaths: string | null;
    mcpStepsZh: string | null;
    mcpStepsEn: string | null;
    skillStepsZh: string | null;
    skillStepsEn: string | null;
}

export interface InstallTemplateType {
    id: string;
    mcpServerId: string;
    clientApplicationId: string;
    templateCode: string;
    templateType: string;
    clientApplication: ClientApplicationType;
}

export interface WorkflowRecipeType {
    id: string;
    name: string;
    nameZh: string;
    description: string;
    descriptionZh: string;
    icon: string | null;
    isFeatured: boolean;
    items: {
        mcpServer?: Pick<McpServerType, 'id' | 'name' | 'slug' | 'summary' | 'description' | 'summaryZh' | 'securityLevel' | 'logoUrl'> | null;
        skill?: {
            id: string;
            name: string;
            slug: string;
            summaryZh: string | null;
            description: string;
            securityLevel: string;
        } | null;
        note: string | null;
        order: number;
    }[];
}
