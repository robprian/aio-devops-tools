import Link from 'next/link';

const MODULES = [
  {
    href: '/deploy',
    icon: '🚀',
    title: 'Auto Deploy',
    desc: 'Generate deploy scripts for Node, Python, PHP with NGINX config and PM2/Systemd.',
    tags: ['Bash', 'Ansible', 'NGINX'],
    color: 'from-indigo-600/20 to-indigo-800/5 border-indigo-700/40 hover:border-indigo-500/60',
    iconBg: 'bg-indigo-600/20',
  },
  {
    href: '/server-setup',
    icon: '⚙️',
    title: 'Server Setup',
    desc: 'One-click server provisioning: Docker, NGINX, UFW, Fail2Ban, SSL, SSH hardening.',
    tags: ['Bash', 'Ansible', 'UFW'],
    color: 'from-cyan-600/20 to-cyan-800/5 border-cyan-700/40 hover:border-cyan-500/60',
    iconBg: 'bg-cyan-600/20',
  },
  {
    href: '/cicd',
    icon: '🔄',
    title: 'CI/CD Pipeline',
    desc: 'Generate GitHub Actions workflows with SSH or Docker deployment and rollback.',
    tags: ['GitHub Actions', 'SSH', 'Docker'],
    color: 'from-emerald-600/20 to-emerald-800/5 border-emerald-700/40 hover:border-emerald-500/60',
    iconBg: 'bg-emerald-600/20',
  },
  {
    href: '/docker',
    icon: '🐳',
    title: 'Docker Generator',
    desc: 'Dockerfile + docker-compose with Redis, PostgreSQL, NGINX, Prometheus stacks.',
    tags: ['Dockerfile', 'Compose', 'Redis'],
    color: 'from-blue-600/20 to-blue-800/5 border-blue-700/40 hover:border-blue-500/60',
    iconBg: 'bg-blue-600/20',
  },
  {
    href: '/monitoring',
    icon: '📊',
    title: 'Monitoring Stack',
    desc: 'Auto-configure Prometheus + Grafana + Node Exporter for full server observability.',
    tags: ['Prometheus', 'Grafana', 'Alerting'],
    color: 'from-orange-600/20 to-orange-800/5 border-orange-700/40 hover:border-orange-500/60',
    iconBg: 'bg-orange-600/20',
  },
  {
    href: '/security',
    icon: '🔐',
    title: 'Security Hardening',
    desc: 'Disable root, enforce SSH keys, configure Fail2Ban, kernel hardening and audit.',
    tags: ['SSH', 'Fail2Ban', 'Audit'],
    color: 'from-red-600/20 to-red-800/5 border-red-700/40 hover:border-red-500/60',
    iconBg: 'bg-red-600/20',
  },
  {
    href: '/vps',
    icon: '☁️',
    title: 'VPS Quick Setup',
    desc: 'Bootstrap scripts for DigitalOcean, AWS EC2, Hetzner — ready to run in seconds.',
    tags: ['DigitalOcean', 'AWS', 'Hetzner'],
    color: 'from-purple-600/20 to-purple-800/5 border-purple-700/40 hover:border-purple-500/60',
    iconBg: 'bg-purple-600/20',
  },
];

const STATS = [
  { label: 'Script Templates', value: '20+', icon: '📜' },
  { label: 'Supported Distros', value: 'Debian · Ubuntu · CentOS', icon: '🐧' },
  { label: 'Output Formats', value: 'Bash · Ansible · YAML · HCL', icon: '⚙️' },
  { label: 'Zero Dependencies', value: 'Runs on any VPS', icon: '✅' },
];

export default function DashboardPage() {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Hero */}
      <div className="mb-10 animate-fade-in-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-2xl shadow-xl shadow-indigo-900/50">
            ⚡
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">
              AIO <span className="gradient-text">DevOps Toolkit</span>
            </h1>
            <p className="text-gray-400 text-sm">Production-ready script generator for System Engineers</p>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {STATS.map((s) => (
            <div key={s.label} className="card py-4 px-5 flex items-center gap-3">
              <span className="text-lg">{s.icon}</span>
              <div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-sm font-semibold text-white">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Module grid */}
      <div>
        <h2 className="text-lg font-semibold text-gray-300 mb-4">Choose a Module</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {MODULES.map((m, i) => (
            <Link
              key={m.href}
              href={m.href}
              className={`
                card group cursor-pointer animate-fade-in-up
                bg-gradient-to-br ${m.color} border
                hover:-translate-y-1 transition-all duration-300
              `}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className={`w-11 h-11 rounded-xl ${m.iconBg} flex items-center justify-center text-xl shrink-0`}>
                  {m.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white group-hover:text-indigo-300 transition-colors">
                    {m.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">{m.desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {m.tags.map(tag => (
                      <span key={tag} className="badge-indigo">{tag}</span>
                    ))}
                  </div>
                </div>
                <span className="text-gray-600 group-hover:text-gray-400 transition-colors text-lg">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick tip */}
      <div className="mt-8 card-glass border border-indigo-800/30 bg-indigo-950/20">
        <div className="flex items-start gap-3">
          <span className="text-xl">💡</span>
          <div>
            <p className="text-sm font-semibold text-indigo-300">Quick Start</p>
            <p className="text-xs text-gray-400 mt-1">
              Select a module → fill in your configuration → click <strong className="text-white">Generate</strong> →
              copy or download your production-ready scripts. All scripts are idempotent and safe to re-run.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
