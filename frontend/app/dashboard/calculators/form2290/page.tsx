'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { calculateForm2290, type Form2290Result, type Form2290Vehicle } from '@/lib/calculators/form2290-calculator';
import { AlertTriangle, Plus, Trash2, DollarSign, FileText, Loader2, Scale, CheckCircle2, XCircle } from 'lucide-react';

const MONTHS = [
  { value: 7, label: 'July' }, { value: 8, label: 'August' }, { value: 9, label: 'September' },
  { value: 10, label: 'October' }, { value: 11, label: 'November' }, { value: 12, label: 'December' },
  { value: 1, label: 'January' }, { value: 2, label: 'February' }, { value: 3, label: 'March' },
  { value: 4, label: 'April' }, { value: 5, label: 'May' }, { value: 6, label: 'June' },
];

export default function Form2290Page() {
  const { toast } = useToast();
  const [result, setResult] = useState<Form2290Result | null>(null);
  const [vehicles, setVehicles] = useState<Form2290Vehicle[]>([
    { description: 'Truck 1', taxableGrossWeight: 80000, firstUsedMonth: 7, isSuspended: false, isLogging: false },
  ]);

  const addVehicle = () => {
    setVehicles([...vehicles, {
      description: `Truck ${vehicles.length + 1}`,
      taxableGrossWeight: 80000,
      firstUsedMonth: 7,
      isSuspended: false,
      isLogging: false,
    }]);
  };

  const removeVehicle = (idx: number) => {
    if (vehicles.length <= 1) return;
    setVehicles(vehicles.filter((_, i) => i !== idx));
  };

  const updateVehicle = (idx: number, field: keyof Form2290Vehicle, value: any) => {
    const updated = [...vehicles];
    (updated[idx] as any)[field] = value;
    setVehicles(updated);
  };

  const onCalculate = () => {
    const res = calculateForm2290({ vehicles });
    setResult(res);
  };

  // Quick-add multiple vehicles
  const addBulk = (count: number) => {
    const newVehicles: Form2290Vehicle[] = [];
    for (let i = 0; i < count; i++) {
      newVehicles.push({
        description: `Truck ${vehicles.length + i + 1}`,
        taxableGrossWeight: 80000,
        firstUsedMonth: 7,
        isSuspended: false,
        isLogging: false,
      });
    }
    setVehicles([...vehicles, ...newVehicles]);
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Form 2290 Tax Calculator</h1>
        <p className="text-muted-foreground mt-1">
          Calculate Heavy Highway Vehicle Use Tax (IRS Form 2290)
        </p>
      </div>

      <Card className="p-4 mb-6 border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Form 2290 is due annually by August 31 for vehicles first used in July.
            Vehicles used less than 5,000 miles (7,500 for agricultural) must still file but tax is suspended.
            Applies to vehicles with taxable gross weight of 55,000 lbs or more.
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Vehicle List */}
        <div className="lg:col-span-2">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Vehicles ({vehicles.length})</h2>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={addVehicle} className="h-7 text-xs">
                  <Plus className="h-3 w-3 mr-1" /> Add
                </Button>
                <Button variant="outline" size="sm" onClick={() => addBulk(5)} className="h-7 text-xs">
                  +5
                </Button>
                <Button variant="outline" size="sm" onClick={() => addBulk(10)} className="h-7 text-xs">
                  +10
                </Button>
              </div>
            </div>

            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {vehicles.map((v, idx) => (
                <div key={idx} className="p-3 border rounded-lg bg-slate-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <Input
                      value={v.description}
                      onChange={e => updateVehicle(idx, 'description', e.target.value)}
                      className="h-7 text-xs font-semibold w-40"
                    />
                    <Button variant="ghost" size="sm" onClick={() => removeVehicle(idx)} className="h-7 w-7 p-0 text-red-500">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[10px]">GVW (lbs)</Label>
                      <Input
                        type="number"
                        value={v.taxableGrossWeight}
                        onChange={e => updateVehicle(idx, 'taxableGrossWeight', Number(e.target.value))}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px]">First Used</Label>
                      <select
                        value={v.firstUsedMonth}
                        onChange={e => updateVehicle(idx, 'firstUsedMonth', Number(e.target.value))}
                        className="w-full h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {MONTHS.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={v.isSuspended}
                      onChange={e => updateVehicle(idx, 'isSuspended', e.target.checked)}
                      className="rounded h-3 w-3"
                    />
                    <span className="text-xs text-slate-600">Suspended (under 5,000 miles)</span>
                  </label>
                </div>
              ))}
            </div>

            <Button onClick={onCalculate} className="w-full h-10 mt-4">
              Calculate 2290 Tax
            </Button>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-3">
          {result ? (
            <div className="space-y-4">
              <Card className="p-5 border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-bold">Total 2290 Tax</h2>
                  <Badge className="bg-blue-600">{result.taxYear}</Badge>
                </div>
                <p className="text-4xl font-bold">${result.totalTax.toLocaleString()}</p>
                <p className="text-sm text-slate-600 mt-1">
                  {result.vehicleCount} vehicle{result.vehicleCount !== 1 ? 's' : ''} ·
                  {result.suspendedCount > 0 && ` ${result.suspendedCount} suspended ·`}
                  {' '}Due {result.dueDate}
                </p>
              </Card>

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-3">
                <Card className="p-3 text-center">
                  <p className="text-lg font-bold">{result.vehicleCount}</p>
                  <p className="text-[10px] text-slate-500">Total Vehicles</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-lg font-bold">{result.vehicleCount - result.suspendedCount}</p>
                  <p className="text-[10px] text-slate-500">Taxable</p>
                </Card>
                <Card className="p-3 text-center">
                  <p className="text-lg font-bold">{result.suspendedCount}</p>
                  <p className="text-[10px] text-slate-500">Suspended</p>
                </Card>
              </div>

              {/* Per-vehicle breakdown */}
              <Card className="overflow-hidden">
                <div className="p-4 border-b bg-slate-50">
                  <h3 className="font-semibold text-sm">Vehicle Breakdown</h3>
                </div>
                <div className="divide-y">
                  {result.vehicleResults.map((vr, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {vr.suspended ? (
                          <Badge variant="outline" className="text-[10px] border-slate-300">SUSPENDED</Badge>
                        ) : vr.annualTax === 0 ? (
                          <Badge variant="outline" className="text-[10px] border-green-300 text-green-700">EXEMPT</Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] border-blue-300 text-blue-700">TAXABLE</Badge>
                        )}
                        <div>
                          <p className="text-sm font-medium">{vr.description}</p>
                          <p className="text-xs text-slate-500">
                            {vr.weightCategory}
                            {vr.prorated && ` · ${vr.months} months (prorated)`}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold">
                        {vr.suspended ? '$0' : `$${vr.proratedTax.toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {result.warnings.length > 0 && (
                <Card className="p-4 border-amber-200 bg-amber-50/50">
                  {result.warnings.map((w, i) => (
                    <p key={i} className="text-xs text-amber-800 flex items-start gap-2">
                      <AlertTriangle className="h-3 w-3 flex-shrink-0 mt-0.5" /> {w}
                    </p>
                  ))}
                </Card>
              )}
            </div>
          ) : (
            <Card className="p-16 text-center">
              <Scale className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Add Your Vehicles</h3>
              <p className="text-muted-foreground text-sm">
                Enter each vehicle&apos;s gross weight and first-used month to calculate your total 2290 tax liability.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
