'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { TRANSLATION_PROVIDERS, type TranslationProvider } from '@/lib/bible/translations';
import {
  Users,
  Zap,
  Activity,
  Radio,
  Server,
  Brain,
  ShieldCheck,
  BarChart3,
  Settings2,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AdminStats {
  userCount: number;
  userCountFormatted: string;
  userGrowth: string;
  aiCalls: string;
  aiTrend: string;
  uptime: string;
  activeNow: number;
}

interface HealthIndicator {
  label: string;
  status: 'operational' | 'degraded' | 'down';
  detail: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface AiDay {
  day: string;
  calls: number;
  label: string;
}

interface RecentUser {
  email: string;
  joined: string;
  plan: 'Free' | 'Pro';
  status: 'Active' | 'Inactive' | 'Suspended';
}

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const mockStats: AdminStats = {
  userCount: 1247,
  userCountFormatted: '1,247',
  userGrowth: '+12/wk',
  aiCalls: '12.4K',
  aiTrend: '-3% avg',
  uptime: '99.9%',
  activeNow: 342,
};

const healthIndicators: HealthIndicator[] = [
  { label: 'API', status: 'operational', detail: 'All endpoints responding', icon: Server },
  { label: 'Database', status: 'degraded', detail: 'Not connected — using demo data', icon: Activity },
  { label: 'AI Service', status: 'operational', detail: 'Demo seed provider active', icon: Brain },
  { label: 'Auth', status: 'operational', detail: 'Supabase Auth operational', icon: ShieldCheck },
];

const aiDays: AiDay[] = [
  { day: 'Mon', calls: 1200, label: '1.2K' },
  { day: 'Tue', calls: 1500, label: '1.5K' },
  { day: 'Wed', calls: 1400, label: '1.4K' },
  { day: 'Thu', calls: 1800, label: '1.8K' },
  { day: 'Fri', calls: 900, label: '0.9K' },
  { day: 'Sat', calls: 600, label: '0.6K' },
  { day: 'Sun', calls: 1100, label: '1.1K' },
];

const recentUsers: RecentUser[] = [
  { email: 'sarah.johnson@example.com', joined: 'Jul 22, 2026', plan: 'Pro', status: 'Active' },
  { email: 'michael.chen@example.com', joined: 'Jul 21, 2026', plan: 'Free', status: 'Active' },
  { email: 'rachel.williams@example.com', joined: 'Jul 20, 2026', plan: 'Free', status: 'Active' },
  { email: 'david.kim@example.com', joined: 'Jul 19, 2026', plan: 'Pro', status: 'Active' },
  { email: 'emma.thompson@example.com', joined: 'Jul 18, 2026', plan: 'Free', status: 'Inactive' },
  { email: 'james.rodriguez@example.com', joined: 'Jul 17, 2026', plan: 'Free', status: 'Suspended' },
];

// ---------------------------------------------------------------------------
// Status dot colors
// ---------------------------------------------------------------------------

function statusColor(status: HealthIndicator['status']): string {
  switch (status) {
    case 'operational':
      return 'bg-success';
    case 'degraded':
      return 'bg-warning';
    case 'down':
      return 'bg-destructive';
  }
}

function statusTextColor(status: HealthIndicator['status']): string {
  switch (status) {
    case 'operational':
      return 'text-success';
    case 'degraded':
      return 'text-warning';
    case 'down':
      return 'text-destructive';
  }
}

function userStatusColor(status: RecentUser['status']): string {
  switch (status) {
    case 'Active':
      return 'bg-success/10 text-success';
    case 'Inactive':
      return 'bg-muted text-muted-foreground';
    case 'Suspended':
      return 'bg-destructive/10 text-destructive';
  }
}

function sourceBadge(source: TranslationProvider['source']): string {
  switch (source) {
    case 'local':
      return 'bg-success/10 text-success';
    case 'database':
      return 'bg-warning/10 text-warning';
    case 'api':
      return 'bg-accent/10 text-accent';
  }
}

// ---------------------------------------------------------------------------
// Stat Card
// ---------------------------------------------------------------------------

function StatCard({
  icon: Icon,
  label,
  value,
  badge,
  badgeColor = 'text-success bg-success/10',
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string | number;
  badge?: string;
  badgeColor?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {label}
          </p>
          <p className="mt-1 font-sans text-3xl font-semibold tracking-tight text-text-verse">
            {value}
          </p>
          {badge && (
            <span
              className={cn(
                'mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                badgeColor
              )}
            >
              {badge}
            </span>
          )}
        </div>
        <div className="rounded-lg bg-surface-alt p-2">
          <Icon className="h-5 w-5 text-secondary" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section Header
// ---------------------------------------------------------------------------

function SectionHeader({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
}) {
  return (
    <h2 className="mb-4 flex items-center gap-2 font-sans text-lg font-semibold text-text-heading">
      <Icon className="h-5 w-5 text-secondary" strokeWidth={1.5} />
      {title}
    </h2>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function AdminDashboard() {
  const stats = mockStats;
  const maxAiCalls = Math.max(...aiDays.map((d) => d.calls));

  return (
    <div className="mx-auto max-w-page space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-text-heading">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage users, translations, AI, and system health.
        </p>
      </div>

      {/* ── Stat Cards ───────────────────────────────────────────────────── */}
      <section aria-label="Key metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Users}
            label="Total Users"
            value={stats.userCountFormatted}
            badge={stats.userGrowth}
            badgeColor="text-success bg-success/10"
          />
          <StatCard
            icon={Zap}
            label="AI Calls (7d)"
            value={stats.aiCalls}
            badge={stats.aiTrend}
            badgeColor="text-warning bg-warning/10"
          />
          <StatCard
            icon={Radio}
            label="Uptime (30d)"
            value={stats.uptime}
          />
          <StatCard
            icon={Activity}
            label="Active Now"
            value={stats.activeNow}
          />
        </div>
      </section>

      {/* ── System Health ────────────────────────────────────────────────── */}
      <section aria-label="System health">
        <SectionHeader icon={Activity} title="System Health" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {healthIndicators.map((indicator) => {
            const Icon = indicator.icon;
            return (
              <div
                key={indicator.label}
                className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm"
              >
                <span
                  className={cn(
                    'mt-0.5 h-2.5 w-2.5 flex-shrink-0 rounded-full',
                    statusColor(indicator.status)
                  )}
                  role="status"
                  aria-label={`${indicator.label}: ${indicator.status}`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    <p className="font-sans text-sm font-medium text-text-verse">
                      {indicator.label}
                    </p>
                  </div>
                  <p className={cn('mt-1 text-xs', statusTextColor(indicator.status))}>
                    {indicator.status === 'operational'
                      ? 'Operational'
                      : indicator.status === 'degraded'
                        ? 'Degraded'
                        : 'Down'}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {indicator.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Translation Configuration ────────────────────────────────────── */}
      <section aria-label="Translation configuration">
        <SectionHeader icon={Settings2} title="Translation Configuration" />
        <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-alt">
                <tr>
                  <th className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Translation
                  </th>
                  <th className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </th>
                  <th className="hidden px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                    Source
                  </th>
                  <th className="hidden px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:table-cell">
                    Notes
                  </th>
                  <th className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {TRANSLATION_PROVIDERS.map((provider) => (
                  <tr key={provider.id} className="hover:bg-surface-alt/50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-text-verse">
                          {provider.abbreviation}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {provider.name}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {provider.isAvailable ? (
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-success" />
                          <span className="text-xs font-medium text-success">Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-muted-foreground" />
                          <span className="text-xs font-medium text-muted-foreground">
                            Inactive
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize',
                          sourceBadge(provider.source)
                        )}
                      >
                        {provider.source}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <p className="text-xs text-muted-foreground max-w-[220px] truncate">
                        {!provider.isAvailable && provider.requiresApiKey
                          ? `Requires ${provider.name === 'Complete Jewish Bible' ? 'Messianic Jewish Publishers' : 'NavPress'} API key`
                          : !provider.isAvailable && provider.source === 'database'
                            ? 'Requires database connection'
                            : provider.description}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {/* Toggle switch (disabled for demo) */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={provider.isAvailable}
                        disabled
                        className={cn(
                          'relative inline-flex h-6 w-11 flex-shrink-0 cursor-not-allowed rounded-full border-2 border-transparent transition-colors',
                          provider.isAvailable ? 'bg-success' : 'bg-muted'
                        )}
                        aria-label={`Toggle ${provider.abbreviation}`}
                      >
                        <span
                          className={cn(
                            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition',
                            provider.isAvailable ? 'translate-x-5' : 'translate-x-0'
                          )}
                        />
                      </button>
                      {!provider.isAvailable && provider.requiresApiKey && (
                        <span className="ml-2 inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-2xs font-medium text-muted-foreground">
                          Configure
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── AI Usage ─────────────────────────────────────────────────────── */}
      <section aria-label="AI usage statistics">
        <SectionHeader icon={Brain} title="AI Usage" />
        <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
          {/* Bar chart */}
          <div className="mb-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Daily AI Calls (Last 7 Days)
            </p>
            <div className="flex items-end justify-between gap-2 h-32" role="img" aria-label="Bar chart of AI calls per day">
              {aiDays.map((day) => {
                const heightPct = Math.max((day.calls / maxAiCalls) * 100, 8);
                return (
                  <div key={day.day} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-2xs font-medium text-muted-foreground">
                      {day.label}
                    </span>
                    <div className="relative w-full flex justify-center">
                      <div
                        className="w-full max-w-[40px] rounded-t-md bg-secondary/40 hover:bg-secondary/60 transition-colors"
                        style={{ height: `${heightPct}%` }}
                        title={`${day.day}: ${day.label} calls`}
                      />
                    </div>
                    <span className="text-2xs text-muted-foreground">{day.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total Tokens', value: '1.8M', detail: 'Across 12.4K requests' },
              { label: 'Avg. Response Time', value: '1.2s', detail: 'p95: 2.8s' },
              { label: 'Error Rate', value: '0.4%', detail: '48 errors of 12.4K' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-border bg-surface-alt p-3">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="mt-1 font-mono text-xl font-semibold text-text-verse">
                  {stat.value}
                </p>
                <p className="text-2xs text-muted-foreground">{stat.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Recent Users ─────────────────────────────────────────────────── */}
      <section aria-label="Recent users">
        <SectionHeader icon={Users} title="Recent Users" />
        <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-alt">
                <tr>
                  <th className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    User
                  </th>
                  <th className="hidden px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                    Joined
                  </th>
                  <th className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Plan
                  </th>
                  <th className="px-4 py-3 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentUsers.map((user) => (
                  <tr key={user.email} className="hover:bg-surface-alt/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-text-verse truncate max-w-[200px]">
                        {user.email}
                      </p>
                    </td>
                    <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                      {user.joined}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                          user.plan === 'Pro'
                            ? 'bg-secondary/10 text-secondary'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {user.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                          userStatusColor(user.status)
                        )}
                      >
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Demo Notice ──────────────────────────────────────────────────── */}
      <div className="rounded-lg border border-border bg-surface-alt p-4">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <BarChart3 className="h-4 w-4 text-secondary" strokeWidth={1.5} />
          Admin dashboard is in demo mode. Connect Supabase for live data, feature-flag toggling,
          and real-time analytics.
        </p>
      </div>
    </div>
  );
}
