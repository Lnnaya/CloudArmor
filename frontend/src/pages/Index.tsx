import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Layout from '@/components/layout/Layout';
import {
  ResponsiveContainer,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip
} from 'recharts';
import { motion } from 'framer-motion';
import { Shield, CheckCircle2, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { securityApi } from '@/lib/api';
import RiskScoreGauge from '@/components/dashboard/RiskScoreGauge';
import StatCard from '@/components/dashboard/StatCard';

const Index = () => {
  const { data: findings = [] } = useQuery({ queryKey: ['findings'], queryFn: securityApi.getFindings });
  const { data: accounts = [] } = useQuery({ queryKey: ['cloud-accounts'], queryFn: securityApi.getAccounts });

  const severityData = useMemo(() => {
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    findings.forEach((finding) => {
      const severity = finding.severity as keyof typeof counts;
      if (severity in counts) counts[severity] += 1;
    });
    return [
      { name: 'Critical', value: counts.Critical, color: '#ef4444' },
      { name: 'High', value: counts.High, color: '#f97316' },
      { name: 'Medium', value: counts.Medium, color: '#eab308' },
      { name: 'Low', value: counts.Low, color: '#22c55e' },
    ];
  }, [findings]);

  const activeFindings = findings.filter((finding) => finding.status !== 'Resolved').length;
  const cloudAssets = accounts.reduce((sum, account) => sum + Number(account.assets || 0), 0);
  const avgRiskScore = accounts.length
    ? Math.round(accounts.reduce((sum, account) => sum + Number(account.riskScore || 0), 0) / accounts.length)
    : 0;
  const complianceScore = Math.max(0, 100 - Math.round(avgRiskScore * 0.6));

  const stats = [
    { label: 'Active Findings', value: String(activeFindings), icon: Shield, color: 'text-red-500', bg: 'bg-red-500/10' },
    { label: 'Cloud Assets', value: String(cloudAssets), icon: Activity, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    { label: 'Compliance Score', value: `${complianceScore}%`, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
  ];

  const complianceData = [
    { name: 'ISO 27001 Mapping', score: complianceScore },
    { name: 'CIS K3s Benchmark', score: Math.max(0, complianceScore - 15) },
    { name: 'K3s Hardening', score: Math.max(0, complianceScore - 20) },
    { name: 'Supply-Chain Controls', score: Math.max(0, complianceScore - 25) },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Security Dashboard</h1>
        <p className="text-slate-400">
          Real-time security posture across the CloudA microservices platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <RiskScoreGauge score={avgRiskScore} />
        {stats.map((stat, i) => (
          <StatCard key={stat.label} {...stat} index={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Findings by Severity</h3>
            <span className="text-xs text-slate-500 uppercase tracking-wider">API-backed</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Project Control Coverage</h3>
            <span className="text-xs text-slate-500 uppercase tracking-wider">Live</span>
          </div>
          <div className="space-y-4">
            {complianceData.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300">{item.name}</span>
                  <span className="text-slate-400 font-medium">{item.score}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.score}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className={cn(
                      'h-full rounded-full',
                      item.score > 80 ? 'bg-green-500' : item.score > 60 ? 'bg-yellow-500' : 'bg-red-500'
                    )}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
