import { renderTemplate } from '../lib/templateEngine';
import type { SecurityInput } from '../lib/validator';

export function generateSecurity(input: SecurityInput): Record<string, string> {
  const output: Record<string, string> = {};

  output['security-hardening.sh'] = renderTemplate('bash/security-hardening.sh.hbs', input);

  if (input.outputFormat === 'ansible') {
    output['security.yml'] = renderTemplate('ansible/security.yml.hbs', input);
  }

  return output;
}
