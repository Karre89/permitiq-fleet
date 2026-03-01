'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCheck, Shield, ClipboardCheck } from 'lucide-react';

const sections = [
  {
    name: 'Driver Qualifications (DQF)',
    description: 'Track CDLs, medical cards, MVRs, drug tests, and employment records for every driver',
    href: '/dashboard/compliance/dqf',
    icon: UserCheck,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    name: 'Insurance Policies',
    description: 'Track liability, cargo, and physical damage policies with expiration alerts',
    href: '/dashboard/compliance/insurance',
    icon: Shield,
    color: 'from-green-500 to-emerald-500',
  },
  {
    name: 'Vehicle Inspections',
    description: 'Schedule annual DOT inspections and track results, defects, and corrections',
    href: '/dashboard/compliance/inspections',
    icon: ClipboardCheck,
    color: 'from-orange-500 to-red-500',
  },
];

export default function CompliancePage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Compliance Tracking</h1>
        <p className="text-muted-foreground mt-1">
          Driver qualifications, insurance policies, and vehicle inspections
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sections.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.href} href={s.href}>
              <Card className="shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer group h-full">
                <CardHeader>
                  <div className={`p-3 bg-gradient-to-br ${s.color} rounded-xl group-hover:scale-110 transition-transform w-fit`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle className="group-hover:text-blue-600 transition-colors mt-3">
                    {s.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{s.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
