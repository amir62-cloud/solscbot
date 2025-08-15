/**
 * 📚 API Documentation Generator
 * تولید خودکار مستندات API با پشتیبانی از JSDoc و TypeDoc
 */
export interface DocConfig {
    projectName: string;
    version: string;
    description: string;
    author: string;
    outputDir: string;
    includePrivate: boolean;
    theme: 'default' | 'minimal' | 'dark';
    formats: ('html' | 'markdown' | 'json')[];
}
export interface APIEndpoint {
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    description: string;
    parameters: Parameter[];
    responses: Response[];
    examples: Example[];
}
export interface Parameter {
    name: string;
    type: string;
    required: boolean;
    description: string;
    default?: any;
}
export interface Response {
    status: number;
    description: string;
    schema?: any;
}
export interface Example {
    title: string;
    request: any;
    response: any;
}
export declare class DocumentationGenerator {
    private config;
    private endpoints;
    private types;
    constructor(config?: Partial<DocConfig>);
    /**
     * 📖 Generate complete documentation
     */
    generateDocumentation(): Promise<void>;
    /**
     * 🔍 Scan TypeScript files for documentation
     */
    private scanTypeScriptFiles;
    /**
     * 📄 Parse individual TypeScript file
     */
    private parseFile;
    /**
     * 🌐 Generate HTML documentation
     */
    private generateHTML;
    /**
     * 📝 Generate Markdown documentation
     */
    private generateMarkdown;
    /**
     * 📊 Generate JSON documentation
     */
    private generateJSON;
    /**
     * 📘 Generate TypeDoc documentation
     */
    private generateTypeDoc;
    /**
     * 🔧 Helper methods
     */
    private getAllTSFiles;
    private extractJSDocForFunction;
    private extractJSDocForClass;
    private extractJSDocForInterface;
    private processFunctionDoc;
    private processClassDoc;
    private processInterfaceDoc;
    private extractDescription;
    private extractParameters;
    private generateEndpointsHTML;
    private generateTypesHTML;
}
export declare const documentationGenerator: DocumentationGenerator;
