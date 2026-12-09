'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { calculateUcr, currentUcrRegistrationYear, getUcrBrackets, type UcrResult } from '@/lib/calculators/ucr-calculator';
import { AlertTriangle, DollarSign, Truck, Loader2, Info, TrendingDown } from 'lucide-react';

export default function UcrCalculatorPage() {
  const { toast } = useToast();
  const [result, setResult] = useState<UcrResult | null>(null);
  const [fleetSize, setFleetSize] = useState(5);
  const [carrierType, setCarrierType] = useState<'motor_carrier' | 'broker' | 'freight_forwarder' | 'leasing_company'>('motor_carrier');

  const registrationYear = currentUcrRegistrationYear();
  const brackets = getUcrBrackets(registrationYear);

  const onCalculate = () => {
    const res = calculateUcr({ fleetSize, carrierType, registrationYear });
    setResult(res);
  };

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">UCR Fee Calculator</h1>
        <p className="text-muted-foreground mt-1">
          Calculate your annual Unified Carrier Registration fee
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-lg font-bold mb-4">Company Details</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-sm">Carrier Type</Label>
                <select
                  value={carrierType}
                  onChange={e => setCarrierType(e.target.value as any)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm mt-1"
                >
                  <option value="motor_carrier">Motor Carrier</option>
                  <option value="broker">Broker</option>
                  <option value="freight_forwarder">Freight Forwarder</option>
                  <option value="leasing_company">Leasing Company</option>
                </select>
              </div>
              <div>
                <Label className="text-sm">Fleet Size (total vehicles)</Label>
                <Input
                  type="number"
                  value={fleetSize}
                  onChange={e => setFleetSize(Number(e.target.value))}
                  min={0}
                  className="mt-1"
                />
              </div>
              <Button onClick={onCalculate} className="w-full h-10">
                Calculate UCR Fee
              </Button>
            </div>
          </Card>

          {/* Bracket Reference */}
          <Card className="p-5">
            <h3 className="font-semibold text-sm mb-3">{registrationYear} UCR Fee Brackets</h3>
            <div className="space-y-2">
              {brackets.map((b, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between p-2 rounded text-sm ${
                    result && fleetSize >= b.min && fleetSize <= b.max
                      ? 'bg-blue-50 border border-blue-200 font-semibold'
                      : 'bg-slate-50'
                  }`}
                >
                  <span>{b.label}</span>
                  <span className="font-mono">${b.fee.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Results */}
        <div>
          {result ? (
            <div className="space-y-4">
              <Card className="p-5 border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-xl font-bold">Your UCR Fee</h2>
                  <Badge className="bg-green-600">{result.bracket}</Badge>
                </div>
                <p className="text-4xl font-bold mb-1">${result.fee.toLocaleString()}</p>
                <p className="text-sm text-slate-600">
                  Due by {result.dueDate} · {result.carrierType}
                </p>
              </Card>

              {result.savings && (
                <Card className="p-4 border-blue-200 bg-blue-50/50">
                  <div className="flex items-start gap-2">
                    <TrendingDown className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-blue-900">Savings Opportunity</p>
                      <p className="text-xs text-blue-800">{result.savings}</p>
                    </div>
                  </div>
                </Card>
              )}

              <Card className="p-4">
                <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                  <Info className="h-4 w-4 text-slate-400" /> UCR Quick Facts
                </h3>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li>UCR registration is required for ALL interstate motor carriers, brokers, freight forwarders, and leasing companies</li>
                  <li>Registration opens October 1 for the following year</li>
                  <li>Failure to register can result in fines up to $16,000 per violation</li>
                  <li>Fleet size = all commercial motor vehicles operated during the registration year</li>
                  <li>Brokers/freight forwarders pay the base rate (${brackets[0].fee}) regardless of fleet size</li>
                </ul>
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
              <Truck className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Enter Fleet Details</h3>
              <p className="text-muted-foreground text-sm">
                Select your carrier type and enter your fleet size to see your UCR fee.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
