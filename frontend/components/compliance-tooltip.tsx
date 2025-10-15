import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ComplianceTooltipProps {
  term: string;
  children?: React.ReactNode;
}

const complianceTerms: Record<string, { full: string; description: string }> = {
  IFTA: {
    full: "International Fuel Tax Agreement",
    description: "Quarterly tax filing based on miles traveled and fuel consumed across jurisdictions. Required for trucks over 26,000 lbs traveling interstate.",
  },
  IRP: {
    full: "International Registration Plan",
    description: "Annual registration for commercial vehicles operating across multiple states/provinces. Apportions registration fees based on distance traveled.",
  },
  UCR: {
    full: "Unified Carrier Registration",
    description: "Annual federal registration for commercial motor carriers, brokers, freight forwarders, and leasing companies operating in interstate commerce.",
  },
  USDOT: {
    full: "U.S. Department of Transportation Number",
    description: "Unique identifier issued by FMCSA to track safety information for commercial motor carriers and hazmat shippers.",
  },
  MC: {
    full: "Motor Carrier Number",
    description: "Operating authority number issued by FMCSA for interstate commerce. Required to legally transport goods across state lines.",
  },
  BOC3: {
    full: "Blanket of Coverage (Form BOC-3)",
    description: "Designates agents in each state to receive legal documents on behalf of your motor carrier. Required for interstate authority.",
  },
  SCAC: {
    full: "Standard Carrier Alpha Code",
    description: "2-4 letter code used to identify transportation companies in electronic data interchange (EDI) systems.",
  },
  FMCSA: {
    full: "Federal Motor Carrier Safety Administration",
    description: "Federal agency regulating commercial motor vehicle safety and compliance in the United States.",
  },
};

export function ComplianceTooltip({ term, children }: ComplianceTooltipProps) {
  const termData = complianceTerms[term.toUpperCase()];

  if (!termData) {
    return <span>{children || term}</span>;
  }

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center gap-1 cursor-help border-b border-dashed border-blue-400 text-blue-700 hover:border-blue-600 transition-colors">
            {children || term}
            <HelpCircle className="h-3 w-3 text-blue-500" />
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs" side="top">
          <div className="space-y-1">
            <p className="font-semibold text-sm">{termData.full}</p>
            <p className="text-xs text-muted-foreground">{termData.description}</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Shorthand for common use case
export function TermTooltip({ children }: { children: string }) {
  return <ComplianceTooltip term={children}>{children}</ComplianceTooltip>;
}
