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
import { UserCheck, Plus, AlertTriangle, CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';

const DOC_TYPES = [
  { value: 'employment_application', label: 'Employment Application' },
  { value: 'mvr', label: 'MVR (Motor Vehicle Record)' },
  { value: 'medical_certificate', label: 'Medical Certificate (DOT Physical)' },
  { value: 'road_test', label: 'Road Test Certificate' },
  { value: 'cdl_copy', label: 'CDL Copy' },
  { value: 'previous_employer_verification', label: 'Previous Employer Verification' },
  { value: 'drug_alcohol_test', label: 'Drug & Alcohol Test' },
  { value: 'annual_driving_review', label: 'Annual Driving Review' },
  { value: 'other', label: 'Other' },
];

interface DqfRecord {
  id: string;
  driver_id: string;
  document_type: string;
  title: string;
  status: string;
  issue_date: string | null;
  expiration_date: string | null;
  notes: string | null;
  drivers?: { name: string };
}

export default function DqfPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [records, setRecords] = useState<DqfRecord[]>([]);
  const [drivers, setDrivers] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    driver_id: '', document_type: 'cdl_copy', title: '', issue_date: '', expiration_date: '', notes: '',
  });

  useEffect(() => {
    if (!user?.company_id) return;
    const load = async () => {
      const [dqfRes, driverRes] = await Promise.all([
        supabase.from('driver_qualifications').select('*, drivers(name)').eq('company_id', user.company_id).order('expiration_date', { ascending: true }),
        supabase.from('drivers').select('id, name').eq('company_id', user.company_id).eq('status', 'active'),
      ]);
      setRecords(dqfRes.data || []);
      setDrivers(driverRes.data || []);
      setLoading(false);
    };
    load();
  }, [user?.company_id]);

  const handleAdd = async () => {
    if (!form.driver_id || !form.title) {
      toast({ title: 'Driver and title required', variant: 'destructive' });
      return;
    }
    const { error } = await supabase.from('driver_qualifications').insert({
      company_id: user!.company_id,
      driver_id: form.driver_id,
      document_type: form.document_type,
      title: form.title,
      status: 'current',
      issue_date: form.issue_date || null,
      expiration_date: form.expiration_date || null,
      notes: form.notes || null,
    });
    if (error) {
      toast({ title: 'Failed to add', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'DQF record added' });
    setShowForm(false);
    setForm({ driver_id: '', document_type: 'cdl_copy', title: '', issue_date: '', expiration_date: '', notes: '' });
    // Reload
    const { data } = await supabase.from('driver_qualifications').select('*, drivers(name)').eq('company_id', user!.company_id).order('expiration_date', { ascending: true });
    setRecords(data || []);
  };

  const getStatusBadge = (record: DqfRecord) => {
    if (!record.expiration_date) return <Badge variant="outline">No Expiry</Badge>;
    const days = Math.ceil((new Date(record.expiration_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days < 0) return <Badge variant="destructive">Expired</Badge>;
    if (days <= 30) return <Badge className="bg-amber-500">Expires in {days}d</Badge>;
    if (days <= 90) return <Badge className="bg-yellow-500">Expires in {days}d</Badge>;
    return <Badge className="bg-green-600">Current</Badge>;
  };

  const expiredCount = records.filter(r => r.expiration_date && new Date(r.expiration_date) < new Date()).length;
  const expiringCount = records.filter(r => {
    if (!r.expiration_date) return false;
    const days = Math.ceil((new Date(r.expiration_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days >= 0 && days <= 30;
  }).length;

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Driver Qualification Files</h1>
          <p className="text-muted-foreground mt-1">Track CDLs, medical cards, MVRs, and more per driver</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> Add Record
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold">{records.length}</p>
          <p className="text-xs text-slate-500">Total Records</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-bold">{drivers.length}</p>
          <p className="text-xs text-slate-500">Active Drivers</p>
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
        <Card className="p-5 mb-6 border-blue-200">
          <h3 className="font-semibold mb-3">New DQF Record</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Driver</Label>
              <select value={form.driver_id} onChange={e => setForm({ ...form, driver_id: e.target.value })} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                <option value="">Select driver...</option>
                {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Document Type</Label>
              <select value={form.document_type} onChange={e => setForm({ ...form, document_type: e.target.value })} className="w-full h-9 rounded-md border border-input bg-background px-2 text-sm">
                {DOC_TYPES.map(dt => <option key={dt.value} value={dt.value}>{dt.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Title</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="h-9" placeholder="e.g. CDL Class A" />
            </div>
            <div>
              <Label className="text-xs">Issue Date</Label>
              <Input type="date" value={form.issue_date} onChange={e => setForm({ ...form, issue_date: e.target.value })} className="h-9" />
            </div>
            <div>
              <Label className="text-xs">Expiration Date</Label>
              <Input type="date" value={form.expiration_date} onChange={e => setForm({ ...form, expiration_date: e.target.value })} className="h-9" />
            </div>
            <div>
              <Label className="text-xs">Notes</Label>
              <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="h-9" placeholder="Optional" />
            </div>
          </div>
          <Button onClick={handleAdd} className="mt-3">Save Record</Button>
        </Card>
      )}

      {/* Records Table */}
      <Card className="overflow-hidden">
        <div className="divide-y">
          {records.length === 0 ? (
            <div className="p-12 text-center">
              <UserCheck className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No DQF Records Yet</h3>
              <p className="text-sm text-muted-foreground">Add driver qualification documents to track compliance.</p>
            </div>
          ) : (
            records.map(r => (
              <div key={r.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium">{r.title}</p>
                    <p className="text-xs text-slate-500">
                      {r.drivers?.name || 'Unknown driver'} · {DOC_TYPES.find(d => d.value === r.document_type)?.label}
                      {r.expiration_date && ` · Exp: ${new Date(r.expiration_date).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
                {getStatusBadge(r)}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
