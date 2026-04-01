import { z } from 'zod';

// ── Deploy ──────────────────────────────────────────────────
export const DeploySchema = z.object({
  appType: z.enum(['node', 'python', 'php']),
  domain: z.string().min(3).regex(/^[a-zA-Z0-9.-]+$/, 'Invalid domain'),
  port: z.coerce.number().int().min(1).max(65535),
  repoUrl: z.string().url('Invalid repository URL'),
  appUser: z.string().default('deploy'),
  outputFormat: z.enum(['bash', 'ansible']).default('bash'),
  ansibleHosts: z.string().default('webservers'),
});

// ── Server Setup ────────────────────────────────────────────
export const ServerSetupSchema = z.object({
  installDocker: z.boolean().default(false),
  installNginx: z.boolean().default(false),
  setupFirewall: z.boolean().default(false),
  setupFail2Ban: z.boolean().default(false),
  setupSSL: z.boolean().default(false),
  setupUser: z.boolean().default(false),
  newUsername: z.string().default('deploy'),
  sshPort: z.coerce.number().int().min(1).max(65535).default(22),
  outputFormat: z.enum(['bash', 'ansible']).default('bash'),
  ansibleHosts: z.string().default('webservers'),
});

// ── CI/CD ───────────────────────────────────────────────────
export const CicdSchema = z.object({
  appType: z.enum(['node', 'python', 'php']),
  deployMethod: z.enum(['ssh', 'docker']),
  branch: z.string().default('main'),
  serverHost: z.string().min(1),
  appDir: z.string().default('/var/www/app'),
  appName: z.string().min(1),
  deployUser: z.string().default('deploy'),
  enableTests: z.boolean().default(true),
  enableRollback: z.boolean().default(false),
  hasBuildStep: z.boolean().default(false),
  isMainBranch: z.boolean().default(true),
  registry: z.string().default('ghcr.io'),
  imageName: z.string().default('myorg/myapp'),
});

// ── Docker ──────────────────────────────────────────────────
export const DockerSchema = z.object({
  appType: z.enum(['node', 'python', 'php']),
  appName: z.string().min(1),
  port: z.coerce.number().int().min(1).max(65535).default(3000),
  nodeVersion: z.string().default('20'),
  pythonVersion: z.string().default('3.11'),
  phpVersion: z.string().default('8.2'),
  entrypoint: z.string().default('server.js'),
  hasBuildStep: z.boolean().default(false),
  useNginx: z.boolean().default(false),
  usePostgres: z.boolean().default(false),
  useRedis: z.boolean().default(false),
  usePrometheus: z.boolean().default(false),
  postgresVersion: z.string().default('16'),
  redisVersion: z.string().default('7'),
  dbName: z.string().default('appdb'),
  dbUser: z.string().default('appuser'),
  dbPassword: z.string().default('changeme'),
  redisPassword: z.string().default('changeme'),
  grafanaPort: z.coerce.number().default(3000),
  grafanaPassword: z.string().default('admin'),
  outputType: z.enum(['dockerfile', 'compose', 'both']).default('both'),
});

// ── Monitoring ──────────────────────────────────────────────
export const MonitoringSchema = z.object({
  appName: z.string().min(1),
  appPort: z.coerce.number().default(3000),
  targets: z.array(z.string()).default(['localhost']),
  enableNodeExporter: z.boolean().default(true),
  grafanaPort: z.coerce.number().default(3001),
  grafanaPassword: z.string().default('admin'),
});

// ── Security ────────────────────────────────────────────────
export const SecuritySchema = z.object({
  disableRoot: z.boolean().default(true),
  sshKeyOnly: z.boolean().default(true),
  setupFail2Ban: z.boolean().default(true),
  runAudit: z.boolean().default(false),
  sshPort: z.coerce.number().int().default(22),
  banTime: z.coerce.number().default(3600),
  maxRetry: z.coerce.number().default(5),
  outputFormat: z.enum(['bash', 'ansible']).default('bash'),
});

// ── VPS Bootstrap ───────────────────────────────────────────
export const VpsSchema = z.object({
  provider: z.enum(['digitalocean', 'aws-ec2', 'vultr', 'linode', 'hetzner']),
  hostname: z.string().default('my-vps'),
  username: z.string().default('deploy'),
  timezone: z.string().default('UTC'),
  sshPublicKey: z.string().optional(),
});

export type DeployInput = z.infer<typeof DeploySchema>;
export type ServerSetupInput = z.infer<typeof ServerSetupSchema>;
export type CicdInput = z.infer<typeof CicdSchema>;
export type DockerInput = z.infer<typeof DockerSchema>;
export type MonitoringInput = z.infer<typeof MonitoringSchema>;
export type SecurityInput = z.infer<typeof SecuritySchema>;
export type VpsInput = z.infer<typeof VpsSchema>;
