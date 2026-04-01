import { renderTemplate } from '../lib/templateEngine';
import type { VpsInput } from '../lib/validator';

export function generateVps(input: VpsInput): Record<string, string> {
  return {
    'vps-bootstrap.sh': renderTemplate('bash/vps-bootstrap.sh.hbs', input),
  };
}
