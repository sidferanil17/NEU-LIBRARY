
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Sparkles, LogOut } from "lucide-react";
import { Student } from "@/lib/students-data";
import { generatePersonalizedWelcomeMessage } from "@/ai/flows/personalized-welcome-message-flow";
import { useAuth } from "@/firebase";

interface SuccessViewProps {
  student: Student;
  purpose: string;
  onReset: () => void;
}

export function SuccessView({ student, purpose, onReset }: SuccessViewProps) {
  const [aiMessage, setAiMessage] = useState<string>("");
  const [isLoadingAi, setIsLoadingAi] = useState(true);
  const auth = useAuth();

  useEffect(() => {
    async function getWelcome() {
      try {
        const result = await generatePersonalizedWelcomeMessage({ college: student.college });
        setAiMessage(result.message);
      } catch (error) {
        setAiMessage("Happy studying! Make the most of your library time today.");
      } finally {
        setIsLoadingAi(false);
      }
    }
    getWelcome();
  }, [student.college]);

  const handleFinish = async () => {
    if (auth) {
      try {
        // Automatically sign out to prepare the terminal for the next student
        await auth.signOut();
      } catch (error) {
        // Silently handle sign-out errors to ensure the UI still resets
      }
    }
    onReset();
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-8 animate-fade-in scale-95 md:scale-100">
      <Card className="border-none shadow-2xl overflow-hidden bg-white/95 backdrop-blur-md rounded-[4rem] p-12 relative">
        <div className="h-3 bg-[#0a2669] w-full absolute top-0 left-0" />
        <CardHeader className="text-center pt-8">
          <div className="mx-auto bg-green-50 w-28 h-28 rounded-full flex items-center justify-center mb-8 border-4 border-white shadow-2xl">
            <CheckCircle className="text-green-600 w-16 h-16" />
          </div>
          <CardTitle className="text-4xl font-headline font-black text-[#0a2669] mb-4">Tap-in Confirmed!</CardTitle>
          <div className="mt-4 inline-block px-10 py-3 bg-slate-100 rounded-full text-xs font-black text-slate-600 uppercase tracking-[0.3em] shadow-sm">
            {purpose}
          </div>
        </CardHeader>
        <CardContent className="space-y-10 pb-6">
          <div className="bg-[#0a2669]/5 rounded-[3rem] p-10 relative border-2 border-white shadow-sm flex flex-col items-center">
            <div className="absolute -top-5 -left-5 bg-[#0a2669] text-white p-4 rounded-full shadow-2xl">
              <Sparkles className="w-6 h-6" />
            </div>
            {isLoadingAi ? (
              <div className="space-y-4 py-4 w-full flex flex-col items-center">
                <div className="h-4 bg-[#0a2669]/10 rounded-full w-full animate-pulse" />
                <div className="h-4 bg-[#0a2669]/10 rounded-full w-4/5 animate-pulse" />
              </div>
            ) : (
              <p className="text-xl italic text-[#0a2669] leading-relaxed font-body font-bold text-center max-w-[400px]">
                "{aiMessage}"
              </p>
            )}
            <div className="mt-8 flex items-center gap-4 w-full">
              <div className="h-px bg-[#0a2669]/20 flex-1" />
              <p className="text-[10px] text-primary font-black uppercase tracking-[0.4em] whitespace-nowrap">
                AI Institutional Insight
              </p>
              <div className="h-px bg-[#0a2669]/20 flex-1" />
            </div>
          </div>

          <div className="flex flex-col items-center justify-center space-y-10">
            <div className="text-center">
              <p className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mb-3">Session Start</p>
              <p className="text-5xl font-black text-slate-800 font-headline tracking-tight">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            
            <Button 
              variant="outline" 
              onClick={handleFinish} 
              className="h-20 px-14 text-lg font-black border-2 rounded-full hover:bg-destructive hover:text-white hover:border-destructive transition-all group uppercase tracking-widest shadow-xl"
            >
              <LogOut className="mr-4 w-6 h-6 group-hover:-translate-x-2 transition-transform" />
              Finish
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <p className="text-center text-[10px] text-white/70 font-black tracking-[0.5em] uppercase">
        EduTap Gateway Institutional System • NEU Library
      </p>
    </div>
  );
}
