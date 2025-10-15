"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface SuccessConfettiProps {
  show: boolean;
  message?: string;
  onComplete?: () => void;
}

export function SuccessConfetti({ show, message = "Success!", onComplete }: SuccessConfettiProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Confetti particles */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full animate-confetti"
            style={{
              left: `${50 + (Math.random() - 0.5) * 20}%`,
              top: "50%",
              backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][i % 5],
              animationDelay: `${Math.random() * 0.3}s`,
              animationDuration: `${1 + Math.random() * 0.5}s`,
            }}
          />
        ))}
      </div>

      {/* Success message */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl p-8 max-w-md mx-4 animate-success-bounce border-2 border-green-500">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4 animate-success-check">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">
            {message}
          </h3>
          <p className="text-slate-600">
            Great work staying compliant!
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(500px) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes success-bounce {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        @keyframes success-check {
          0% {
            transform: scale(0) rotate(-45deg);
          }
          50% {
            transform: scale(1.2) rotate(5deg);
          }
          100% {
            transform: scale(1) rotate(0deg);
          }
        }

        .animate-confetti {
          animation: confetti forwards;
        }

        .animate-success-bounce {
          animation: success-bounce 0.6s ease-in-out;
        }

        .animate-success-check {
          animation: success-check 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
      `}</style>
    </div>
  );
}
