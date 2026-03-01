'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Shield, Plus, Loader2, DollarSign, Phone, Mail } from 'lucide-react';

const POLICY_TYPES = [
  { value: 'liability', label: 'Liability (BIPD)' },
  { value: 'cargo', label: 'Cargo' },
  { value: 'physical_damage', label: 'Physical Damage' },
  { value: 'bobtail', label: 'Bobtail' },
  { value: 'non_trucking_liability', label: 'Non-Trucking Liability' },
  { value: 'umbrella', label: 'Umbrella/Excess' },
  { value: 'workers_comp', label: "Workers' Comp" },
  { value: 'other', label: 'Other' },
];

interface InsurancePolicy {
  id: string;
  policy_type: string;
  policy_number: string;
  carrier_name: string;
  agent_name: string | null;
  agent_phone: string | null;
  agent_email: string | null;
  coverage_amount: number | null;
  premium_amount: number | null;
  effective_date: string;
  expiration_date: string;
  status: string;
  notes: string | null;
}

export default function InsurancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    policy_type: 'liability',
    policy_number: '',
    carrier_name: '',
    agent_name: '',
    agent_phone: '',
    agent_email: '',
    coverage_amount: '',
    premium_amount: '',
    effective_date: '',
    expiration_date: '',
    notes: '',
  });

  useEffect(() => {
    if (!user?.company_id) return;
    const load = async () => {
      const { data } = await supabase
        .from('insurance_policies')
        .select('*')
        .eq('company_id', user.company_id)
        .order('expiration_date', { ascending: true });
      setPolicies(data || []);
      setLoading(false);
    };
    load();
  }, [user?.company_id]);

  const handleAdd = async () => {
    if (!form.policy_number || !form.carrier_name || !form.effective_date || !form.expiration_date) {
      toast({ title: 'Policy number, carrier, and dates are required', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.from('insurance_policies').insert({
      company_id: user!.company_id,
      policy_type: form.policy_type,
      policy_number: form.policy_number,
      carrier_name: form.carrier_name,
      agent_name: form.agent_name || null,
      agent_phone: form.agent_phone || null,
      agent_email: form.agent_email || null,
      coverage_amount: form.coverage_amount ? Number(form.coverage_amount) : null,
      premium_amount: form.premium_amount ? Number(form.premium_amount) : null,
      effective_date: form.effective_date,
      expiration_date: form.expiration_date,
      status: 'active',
      notes: form.notes || null,
    });
    if (error) {
      toast({ title: 'Failed to add policy', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Insurance policy added' });
    setShowForm(false);
    setForm({ policy_type: 'liability', policy_number: '', carrier_name: '', agent_name: '', agent_phone: '', agent_email: '', coverage_amount: '', premium_amount: '', effective_date: '', expiration_date: '', notes: '' });
    const { data } = await supabase.from('insurance_policies').select('*').eq('company_id', user!.company_id).order('expiration_date', { ascending: true });
    setPolicies(data || []);
  };

  const getStatusBadge = (policy: InsurancePolicy) => {
    const days = Math.ceil((new Date(policy.expiration_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days < 0) return <Badge variant="destructive">Expired</Badge>;
    if (days <= 30) return <Badge className="bg-amber-500">Expires in {days}d</Badge>;
    if (days <= 90) return <Badge className="bg-yellow-500">Expires in {days}d</Badge>;
    return <Badge className="bg-green-600">Active</Badge>;
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return '--';
    return `$${amount.toLocaleString()}`;
  };

  const expiredCount = policies.filter(p => new Date(p.expiration_date) < new Date()).length;
  const expiringCount = policies.filter(p => {
    const days = Math.ceil((new Date(p.expiration_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days >= 0 && days <= 30;
  }).length;
  const totalPremium = policies.reduce((sum, p) => sum + (p.premium_amount || 0), 0);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Insurance Policies</h1>
          <p className="text-muted-foreground mt-1">Track liability, cargo, and physical damage policies</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> Add Policy
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold">{policies.length}</p>
          <p className="text-xs text-slate-500">Total Policies</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold">{formatCurrency(totalPremium)}</p>
          <p className="text-xs text-slate-500">Total Premium</p>
        </Card>
        <Card className="p-3 text-center border-amber-200">
          <p className="text-2xl font-bold text-amber-600">{expiringCount}</p>
          <p className="text-xs text-slate-500">Expiring Soon</p>
        </Card>
        <Card className="p-3 text-center border-red-200">
          <p className="text-2xl font-bold text-red-600">{expiredCount}</p>
          <p className="text-xs text-slate-500">Expired</p>
        </Card>
      </div>

      {/* Add Form */}
      {showForm && (
        <Card className="p-5 mb-6 border-green-200">
          <h3 className="font-semibold mb-3">New Insurance Policy</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Policy Type</Label>
              <select value={form.policy_type} onChange={e => setForm({ ...form, policy_type: e.target.value })} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                {POLICY_TYPES.map(pt => <option key={pt.value} value={pt.value}>{pt.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Policy Number</Label>
              <Input value={form.policy_number} onChange={e => setForm({ ...form, policy_number: e.target.value })} className="h-9" placeholder="POL-123456" />
            </div>
            <div>
              <Label className="text-xs">Insurance Carrier</Label>
              <Input value={form.carrier_name} onChange={e => setForm({ ...form, carrier_name: e.target.value })} className="h-9" placeholder="e.g. Progressive" />
            </div>
            <div>
              <Label className="text-xs">Agent Name</Label>
              <Input value={form.agent_name} onChange={e => setForm({ ...form, agent_name: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
            <div>
              <Label className="text-xs">Agent Phone</Label>
              <Input value={form.agent_phone} onChange={e => setForm({ ...form, agent_phone: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
            <div>
              <Label className="text-xs">Agent Email</Label>
              <Input value={form.agent_email} onChange={e => setForm({ ...form, agent_email: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
            <div>
              <Label className="text-xs">Coverage Amount ($)</Label>
              <Input type="number" value={form.coverage_amount} onChange={e => setForm({ ...form, coverage_amount: e.target.value })} className="h-9" placeholder="1000000" />
            </div>
            <div>
              <Label className="text-xs">Annual Premium ($)</Label>
              <Input type="number" value={form.premium_amount} onChange={e => setForm({ ...form, premium_amount: e.target.value })} className="h-9" placeholder="5000" />
            </div>
            <div>
              <Label className="text-xs">Effective Date</Label>
              <Input type="date" value={form.effective_date} onChange={e => setForm({ ...form, effective_date: e.target.value })} className="h-9" />
            </div>
            <div>
              <Label className="text-xs">Expiration Date</Label>
              <Input type="date" value={form.expiration_date} onChange={e => setForm({ ...form, expiration_date: e.target.value })} className="h-9" />
            </div>
            <div className="col-span-2">
              <Label className="text-xs">Notes</Label>
              <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
          </div>
          <Button onClick={handleAdd} className="mt-3">Save Policy</Button>
        </Card>
      )}

      {/* Policies List */}
      <Card className="overflow-hidden">
        <div className="divide-y">
          {policies.length === 0 ? (
            <div className="p-12 text-center">
              <Shield className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Insurance Policies</h3>
              <p className="text-sm text-muted-foreground">Add your fleet insurance policies to track coverage and expirations.</p>
            </div>
          ) : (
            policies.map(p => (
              <div key={p.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium">{p.carrier_name}</p>
                    <p className="text-xs text-slate-500">
                      {POLICY_TYPES.find(pt => pt.value === p.policy_type)?.label} · #{p.policy_number}
                      {p.coverage_amount && ` · Coverage: ${formatCurrency(p.coverage_amount)}`}
                      {` · Exp: ${new Date(p.expiration_date).toLocaleDateString()}`}
                    </p>
                    {(p.agent_name || p.agent_phone || p.agent_email) && (
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                        {p.agent_name && <span>{p.agent_name}</span>}
                        {p.agent_phone && <span className="flex items-center gap-0.5"><Phone className="h-2.5 w-2.5" />{p.agent_phone}</span>}
                        {p.agent_email && <span className="flex items-center gap-0.5"><Mail className="h-2.5 w-2.5" />{p.agent_email}</span>}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {p.premium_amount && (
                    <span className="text-xs text-slate-500 flex items-center gap-0.5">
                      <DollarSign className="h-3 w-3" />{p.premium_amount.toLocaleString()}/yr
                    </span>
                  )}
                  {getStatusBadge(p)}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
