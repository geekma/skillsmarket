const fs = require('fs');
const path = require('path');

const traverse = (dir) => {
    fs.readdirSync(dir).forEach(file => {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            traverse(fullPath);
        } else if (fullPath.endsWith('route.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let changed = false;

            // Replace { params }: { params: { id: string } } with { params }: { params: Promise<{ id: string }> }
            if (content.includes('{ params }: { params: { id: string } }')) {
                content = content.replace(/\{ params \}: \{ params: \{ id: string \} \}/g, '{ params }: { params: Promise<{ id: string }> }');
                changed = true;
            }

            // Replace params.id with (await params).id
            if (content.includes('params.id')) {
                content = content.replace(/params\.id/g, '(await params).id');
                changed = true;
            }

            if (changed) {
                fs.writeFileSync(fullPath, content);
                console.log('Fixed:', fullPath);
            }
        }
    });
};

traverse('./src/app/api/admin');
