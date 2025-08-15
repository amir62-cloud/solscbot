"use strict";
/**
 * 📚 API Documentation Generator
 * تولید خودکار مستندات API با پشتیبانی از JSDoc و TypeDoc
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.documentationGenerator = exports.DocumentationGenerator = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
const child_process_1 = require("child_process");
const util_1 = require("util");
const execAsync = (0, util_1.promisify)(child_process_1.exec);
class DocumentationGenerator {
    constructor(config = {}) {
        this.endpoints = [];
        this.types = new Map();
        this.config = {
            projectName: 'PumpFun Sniper Bot',
            version: '1.0.0',
            description: 'High-performance Solana trading bot for PumpFun tokens',
            author: 'PumpFun Team',
            outputDir: './docs',
            includePrivate: false,
            theme: 'default',
            formats: ['html', 'markdown'],
            ...config
        };
    }
    /**
     * 📖 Generate complete documentation
     */
    async generateDocumentation() {
        console.log('📚 Generating API Documentation...');
        try {
            // Ensure output directory exists
            if (!(0, fs_1.existsSync)(this.config.outputDir)) {
                (0, fs_1.mkdirSync)(this.config.outputDir, { recursive: true });
            }
            // Scan TypeScript files for JSDoc comments
            await this.scanTypeScriptFiles();
            // Generate documentation in requested formats
            for (const format of this.config.formats) {
                switch (format) {
                    case 'html':
                        await this.generateHTML();
                        break;
                    case 'markdown':
                        await this.generateMarkdown();
                        break;
                    case 'json':
                        await this.generateJSON();
                        break;
                }
            }
            // Generate TypeDoc documentation
            await this.generateTypeDoc();
            console.log('✅ Documentation generated successfully!');
            console.log(`📂 Output directory: ${this.config.outputDir}`);
        }
        catch (error) {
            console.error('❌ Documentation generation failed:', error);
            throw error;
        }
    }
    /**
     * 🔍 Scan TypeScript files for documentation
     */
    async scanTypeScriptFiles() {
        const srcDir = './src';
        const files = await this.getAllTSFiles(srcDir);
        for (const file of files) {
            await this.parseFile(file);
        }
        console.log(`📄 Scanned ${files.length} TypeScript files`);
    }
    /**
     * 📄 Parse individual TypeScript file
     */
    async parseFile(filePath) {
        try {
            const content = (0, fs_1.readFileSync)(filePath, 'utf-8');
            // Extract JSDoc comments and function signatures
            const jsdocRegex = /\/\*\*[\s\S]*?\*\//g;
            const functionRegex = /(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\([^)]*\)(?:\s*:\s*[^{]+)?/g;
            const classRegex = /(?:export\s+)?class\s+(\w+)(?:\s+extends\s+\w+)?(?:\s+implements\s+[\w,\s]+)?/g;
            const interfaceRegex = /(?:export\s+)?interface\s+(\w+)(?:\s+extends\s+[\w,\s]+)?/g;
            let match;
            // Extract functions
            while ((match = functionRegex.exec(content)) !== null) {
                const functionName = match[1];
                const functionDoc = this.extractJSDocForFunction(content, match.index);
                if (functionDoc) {
                    this.processFunctionDoc(functionName, functionDoc, filePath);
                }
            }
            // Extract classes
            while ((match = classRegex.exec(content)) !== null) {
                const className = match[1];
                const classDoc = this.extractJSDocForClass(content, match.index);
                if (classDoc) {
                    this.processClassDoc(className, classDoc, filePath);
                }
            }
            // Extract interfaces
            while ((match = interfaceRegex.exec(content)) !== null) {
                const interfaceName = match[1];
                const interfaceDoc = this.extractJSDocForInterface(content, match.index);
                if (interfaceDoc) {
                    this.processInterfaceDoc(interfaceName, interfaceDoc, filePath);
                }
            }
        }
        catch (error) {
            console.warn(`⚠️ Failed to parse ${filePath}:`, error);
        }
    }
    /**
     * 🌐 Generate HTML documentation
     */
    async generateHTML() {
        const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.config.projectName} API Documentation</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; }
        .header { background: #1e293b; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .endpoint { background: #f8fafc; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #3b82f6; }
        .method { background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        .method.post { background: #f59e0b; }
        .method.put { background: #8b5cf6; }
        .method.delete { background: #ef4444; }
        .parameter { background: #e2e8f0; padding: 8px; margin: 4px 0; border-radius: 4px; }
        .required { color: #dc2626; }
        .example { background: #1e293b; color: #e2e8f0; padding: 15px; border-radius: 4px; overflow-x: auto; }
        pre { margin: 0; }
        code { font-family: 'Monaco', 'Menlo', monospace; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${this.config.projectName}</h1>
        <p>${this.config.description}</p>
        <p>Version: ${this.config.version} | Author: ${this.config.author}</p>
    </div>

    <h2>📚 API Endpoints</h2>
    ${this.generateEndpointsHTML()}

    <h2>🔧 Type Definitions</h2>
    ${this.generateTypesHTML()}

    <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b;">
        <p>Generated automatically by DocumentationGenerator</p>
    </footer>
</body>
</html>`;
        (0, fs_1.writeFileSync)((0, path_1.join)(this.config.outputDir, 'index.html'), htmlTemplate);
        console.log('📄 HTML documentation generated');
    }
    /**
     * 📝 Generate Markdown documentation
     */
    async generateMarkdown() {
        let markdown = `# ${this.config.projectName}\n\n`;
        markdown += `${this.config.description}\n\n`;
        markdown += `**Version:** ${this.config.version}  \n`;
        markdown += `**Author:** ${this.config.author}\n\n`;
        markdown += `## 📚 API Endpoints\n\n`;
        for (const endpoint of this.endpoints) {
            markdown += `### ${endpoint.method} ${endpoint.path}\n\n`;
            markdown += `${endpoint.description}\n\n`;
            if (endpoint.parameters.length > 0) {
                markdown += `#### Parameters\n\n`;
                markdown += `| Name | Type | Required | Description | Default |\n`;
                markdown += `|------|------|----------|-------------|---------|\n`;
                for (const param of endpoint.parameters) {
                    const required = param.required ? '✅' : '❌';
                    const defaultVal = param.default !== undefined ? param.default : '-';
                    markdown += `| ${param.name} | ${param.type} | ${required} | ${param.description} | ${defaultVal} |\n`;
                }
                markdown += `\n`;
            }
            if (endpoint.responses.length > 0) {
                markdown += `#### Responses\n\n`;
                for (const response of endpoint.responses) {
                    markdown += `**${response.status}:** ${response.description}\n\n`;
                }
            }
            if (endpoint.examples.length > 0) {
                markdown += `#### Examples\n\n`;
                for (const example of endpoint.examples) {
                    markdown += `**${example.title}**\n\n`;
                    markdown += `Request:\n\`\`\`json\n${JSON.stringify(example.request, null, 2)}\n\`\`\`\n\n`;
                    markdown += `Response:\n\`\`\`json\n${JSON.stringify(example.response, null, 2)}\n\`\`\`\n\n`;
                }
            }
            markdown += `---\n\n`;
        }
        markdown += `## 🔧 Type Definitions\n\n`;
        for (const [name, type] of this.types) {
            markdown += `### ${name}\n\n`;
            markdown += `${type.description || 'No description available'}\n\n`;
            markdown += `\`\`\`typescript\n${type.definition}\n\`\`\`\n\n`;
        }
        (0, fs_1.writeFileSync)((0, path_1.join)(this.config.outputDir, 'README.md'), markdown);
        console.log('📄 Markdown documentation generated');
    }
    /**
     * 📊 Generate JSON documentation
     */
    async generateJSON() {
        const jsonDoc = {
            info: {
                title: this.config.projectName,
                version: this.config.version,
                description: this.config.description,
                author: this.config.author
            },
            endpoints: this.endpoints,
            types: Object.fromEntries(this.types),
            generated: new Date().toISOString()
        };
        (0, fs_1.writeFileSync)((0, path_1.join)(this.config.outputDir, 'api-documentation.json'), JSON.stringify(jsonDoc, null, 2));
        console.log('📄 JSON documentation generated');
    }
    /**
     * 📘 Generate TypeDoc documentation
     */
    async generateTypeDoc() {
        try {
            const typeDocCommand = `npx typedoc --out ${this.config.outputDir}/typedoc src --theme ${this.config.theme}`;
            await execAsync(typeDocCommand);
            console.log('📄 TypeDoc documentation generated');
        }
        catch (error) {
            console.warn('⚠️ TypeDoc generation failed. Install with: npm install -g typedoc');
        }
    }
    /**
     * 🔧 Helper methods
     */
    async getAllTSFiles(dir) {
        const fs = require('fs').promises;
        const path = require('path');
        const files = [];
        try {
            const entries = await fs.readdir(dir, { withFileTypes: true });
            for (const entry of entries) {
                const fullPath = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                    files.push(...await this.getAllTSFiles(fullPath));
                }
                else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
                    files.push(fullPath);
                }
            }
        }
        catch (error) {
            console.warn(`⚠️ Could not read directory ${dir}:`, error);
        }
        return files;
    }
    extractJSDocForFunction(content, functionIndex) {
        const beforeFunction = content.substring(0, functionIndex);
        const lines = beforeFunction.split('\n');
        let jsdocEnd = -1;
        for (let i = lines.length - 1; i >= 0; i--) {
            if (lines[i].trim() === '' || lines[i].trim().startsWith('//'))
                continue;
            if (lines[i].includes('*/')) {
                jsdocEnd = i;
                break;
            }
            break;
        }
        if (jsdocEnd === -1)
            return null;
        let jsdocStart = -1;
        for (let i = jsdocEnd; i >= 0; i--) {
            if (lines[i].includes('/**')) {
                jsdocStart = i;
                break;
            }
        }
        if (jsdocStart === -1)
            return null;
        return lines.slice(jsdocStart, jsdocEnd + 1).join('\n');
    }
    extractJSDocForClass(content, classIndex) {
        return this.extractJSDocForFunction(content, classIndex);
    }
    extractJSDocForInterface(content, interfaceIndex) {
        return this.extractJSDocForFunction(content, interfaceIndex);
    }
    processFunctionDoc(name, doc, filePath) {
        // Process JSDoc for API endpoints (simplified)
        if (doc.includes('@api') || doc.includes('@endpoint')) {
            const endpoint = {
                path: `/api/${name}`,
                method: 'POST',
                description: this.extractDescription(doc),
                parameters: this.extractParameters(doc),
                responses: [],
                examples: []
            };
            this.endpoints.push(endpoint);
        }
    }
    processClassDoc(name, doc, filePath) {
        const type = {
            name,
            type: 'class',
            description: this.extractDescription(doc),
            definition: `class ${name}`,
            filePath
        };
        this.types.set(name, type);
    }
    processInterfaceDoc(name, doc, filePath) {
        const type = {
            name,
            type: 'interface',
            description: this.extractDescription(doc),
            definition: `interface ${name}`,
            filePath
        };
        this.types.set(name, type);
    }
    extractDescription(jsdoc) {
        const lines = jsdoc.split('\n');
        const descLines = [];
        for (const line of lines) {
            const trimmed = line.trim().replace(/^\*\s?/, '');
            if (trimmed.startsWith('@'))
                break;
            if (trimmed && !trimmed.startsWith('/**') && !trimmed.startsWith('*/')) {
                descLines.push(trimmed);
            }
        }
        return descLines.join(' ').trim();
    }
    extractParameters(jsdoc) {
        const params = [];
        const lines = jsdoc.split('\n');
        for (const line of lines) {
            const trimmed = line.trim().replace(/^\*\s?/, '');
            const paramMatch = trimmed.match(/@param\s+\{([^}]+)\}\s+(\w+)\s+(.+)/);
            if (paramMatch) {
                params.push({
                    name: paramMatch[2],
                    type: paramMatch[1],
                    required: !paramMatch[1].includes('?'),
                    description: paramMatch[3]
                });
            }
        }
        return params;
    }
    generateEndpointsHTML() {
        return this.endpoints.map(endpoint => `
            <div class="endpoint">
                <h3><span class="method ${endpoint.method.toLowerCase()}">${endpoint.method}</span> ${endpoint.path}</h3>
                <p>${endpoint.description}</p>
                
                ${endpoint.parameters.length > 0 ? `
                    <h4>Parameters</h4>
                    ${endpoint.parameters.map(param => `
                        <div class="parameter">
                            <strong>${param.name}</strong> 
                            <em>(${param.type})</em>
                            ${param.required ? '<span class="required">*</span>' : ''}
                            - ${param.description}
                        </div>
                    `).join('')}
                ` : ''}
            </div>
        `).join('');
    }
    generateTypesHTML() {
        let html = '';
        for (const [name, type] of this.types) {
            html += `
                <div class="endpoint">
                    <h3>${name} <em>(${type.type})</em></h3>
                    <p>${type.description || 'No description available'}</p>
                    <div class="example">
                        <pre><code>${type.definition}</code></pre>
                    </div>
                </div>
            `;
        }
        return html;
    }
}
exports.DocumentationGenerator = DocumentationGenerator;
// Export for use
exports.documentationGenerator = new DocumentationGenerator();
//# sourceMappingURL=documentation-generator.js.map