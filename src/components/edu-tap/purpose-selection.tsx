
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, GraduationCap, Monitor, FileEdit, CheckCircle2, User, ShieldCheck } from "lucide-react";
import { Student } from "@/lib/students-data";
import { cn } from "@/lib/utils";
import { useFirestore } from "@/firebase";
import { collection, addDoc, updateDoc, doc } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

interface PurposeSelectionProps {
  student: Student;
  visitId: string | null;
  onPurposeSelected: (purpose: string) => void;
}

const PURPOSES = [
  { id: "reading", label: "Reading books", icon: Book, color: "text-blue-500", bg: "bg-blue-50" },
  { id: "thesis", label: "Research in thesis", icon: GraduationCap, color: "text-purple-500", bg: "bg-purple-50" },
  { id: "computer", label: "Use of computer", icon: Monitor, color: "text-green-500", bg: "bg-green-50" },
  { id: "assignments", label: "Doing assignments", icon: FileEdit, color: "text-orange-500", bg: "bg-orange-50" },
];

export function PurposeSelection({ student, visitId, onPurposeSelected }: PurposeSelectionProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const db = useFirestore();

  const handleSubmit = () => {
    if (!selected || !db) return;
    
    setIsSubmitting(true);
    const selectedPurpose = PURPOSES.find(p => p.id === selected)?.label || selected;

    const finalData = {
      purpose: selectedPurpose,
    };

    if (visitId) {
      // Update existing record immediately
      updateDoc(doc(db, "visits", visitId), finalData)
        .catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: `/visits/${visitId}`,
            operation: "update",
            requestResourceData: finalData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    } else {
      // Fallback if initial doc creation failed, using immediate date
      const visitData = {
        studentId: student.id,
        studentName: student.name,
        college: student.college,
        yearLevel: student.yearLevel,
        purpose: selectedPurpose,
        timestamp: new Date(),
      };
      addDoc(collection(db, "visits"), visitData)
        .catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: "/visits",
            operation: "create",
            requestResourceData: visitData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }

    // Immediate transition for "Mabilis" (fast) feeling
    setTimeout(() => {
      onPurposeSelected(selectedPurpose);
    }, 50);
  };

  return (
    <Card className="w-full max-w-3xl mx-auto animate-fade-in shadow-2xl border-none bg-white/95 backdrop-blur-xl rounded-[4rem] p-10 sm:p-14">
      <CardHeader className="text-center pb-10">
        <div className="flex flex-col items-center gap-6 mb-10">
          <div className="relative">
            <div className="w-28 h-28 bg-[#0a2669] rounded-full flex items-center justify-center border-4 border-white shadow-2xl overflow-hidden">
              <User className="w-14 h-14 text-white" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-green-500 text-white p-2.5 rounded-full border-2 border-white shadow-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-xs font-black text-primary uppercase tracking-[0.4em]">Verified Student Profile</p>
            <h3 className="text-4xl font-headline font-black text-[#0a2669] tracking-tight">{student.name}</h3>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <span className="px-6 py-2.5 bg-slate-100 rounded-full text-xs font-black text-slate-600 uppercase tracking-widest">{student.college}</span>
              <span className="px-6 py-2.5 bg-primary/10 text-primary rounded-full text-xs font-black uppercase tracking-widest">{student.yearLevel}</span>
            </div>
          </div>
        </div>
        <CardTitle className="text-3xl font-headline font-black text-slate-800 tracking-tight">What is your purpose today?</CardTitle>
        <CardDescription className="text-base font-medium mt-2">Select one activity to complete your institutional tap-in</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {PURPOSES.map((purpose) => {
            const Icon = purpose.icon;
            const isSelected = selected === purpose.id;
            return (
              <button
                key={purpose.id}
                onClick={() => setSelected(purpose.id)}
                className={cn(
                  "group relative flex items-center p-8 rounded-full border-2 transition-all text-left h-28",
                  isSelected 
                    ? "border-primary bg-primary/5 ring-8 ring-primary/5" 
                    : "border-slate-100 hover:border-primary/30 hover:bg-slate-50 shadow-sm"
                )}
              >
                <div className={cn(
                  "p-4 rounded-full mr-5 group-hover:scale-110 transition-transform shadow-md",
                  purpose.bg,
                  purpose.color
                )}>
                  <Icon className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <p className={cn(
                    "font-headline font-black text-lg leading-tight",
                    isSelected ? "text-primary" : "text-slate-700"
                  )}>
                    {purpose.label}
                  </p>
                </div>
                {isSelected && (
                  <CheckCircle2 className="w-7 h-7 text-primary animate-in zoom-in duration-300" />
                )}
              </button>
            );
          })}
        </div>
        
        <Button 
          onClick={handleSubmit} 
          disabled={!selected || isSubmitting}
          className="w-full h-24 text-2xl font-black font-headline bg-[#0a2669] hover:bg-[#071d50] hover:scale-[1.01] active:scale-[0.99] transition-all rounded-full shadow-2xl uppercase tracking-[0.2em]"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-4">
              <div className="h-8 w-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
              <span>Syncing Record...</span>
            </div>
          ) : (
            "Complete Entry"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
