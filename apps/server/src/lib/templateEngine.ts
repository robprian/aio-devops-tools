import Handlebars from 'handlebars';
import fs from 'fs';
import path from 'path';

// Register Handlebars helpers
Handlebars.registerHelper('eq', (a: unknown, b: unknown) => a === b);
Handlebars.registerHelper('or', (a: unknown, b: unknown) => a || b);

const TEMPLATES_DIR = path.resolve(__dirname, '../../../../templates');

// Cache compiled templates
const templateCache = new Map<string, HandlebarsTemplateDelegate>();

export function renderTemplate(templatePath: string, data: Record<string, unknown>): string {
  const fullPath = path.join(TEMPLATES_DIR, templatePath);

  if (!templateCache.has(fullPath)) {
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Template not found: ${templatePath}`);
    }
    const source = fs.readFileSync(fullPath, 'utf-8');
    templateCache.set(fullPath, Handlebars.compile(source));
  }

  const template = templateCache.get(fullPath)!;
  return template({ ...data, generatedAt: new Date().toISOString() });
}
