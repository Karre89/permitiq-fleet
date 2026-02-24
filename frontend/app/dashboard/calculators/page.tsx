"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, Fuel, Scale } from "lucide-react";

const calculators = [
  {
    name: "IFTA Calculator",
    description: "Calculate quarterly IFTA fuel tax returns across all 58 jurisdictions",
    href: "/dashboard/calculators/ifta",
    icon: Fuel,
    color: "from-blue-500 to-cyan-500",
  },
  {
    name: "Load & Axle Calculator",
    description: "Calculate permit requirements based on load dimensions and weight",
    href: "/dashboard/calculators/load-axle",
    icon: Scale,
    color: "from-purple-500 to-pink-500",
  },
];

export default function CalculatorsPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Calculators</h1>
        <p className="text-muted-foreground mt-1">
          Compliance tools to keep your fleet on the road
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {calculators.map((calc) => {
          const Icon = calc.icon;
          return (
            <Link key={calc.href} href={calc.href}>
              <Card className="shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer group h-full">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-3 bg-gradient-to-br ${calc.color} rounded-xl group-hover:scale-110 transition-transform`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="group-hover:text-blue-600 transition-colors">
                        {calc.name}
                      </CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">
                    {calc.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
