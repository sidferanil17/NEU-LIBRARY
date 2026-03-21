
"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { AlertCircle, GraduationCap, School, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Firebase Auth
import { useAuth } from "@/firebase";
import { signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";

interface InstitutionalLoginProps {
  onLoginSuccess: (data: { email: string; name: string; college: string; yearLevel: string }) => void;
  onAdminLogin: () => void;
  isBlocked?: boolean;
}

const COLLEGES = [
  "Integrated School (IS)",
  "College of Accountancy (COA)",
  "College of Agriculture (CAG)",
  "College of Arts and Sciences (CAS)",
  "College of Business Administration (CBA)",
  "College of Communication (COC)",
  "College of Informatics and Computing Studies (CICS)",
  "College of Criminology (CCR)",
  "College of Education (CED)",
  "College of Engineering and Architecture (CEA)",
  "College of Medical Technology (CMT)",
  "College of Midwifery (CMW)",
  "College of Music (COM)",
  "College of Nursing (CON)",
  "College of Physical Therapy (CPT)",
  "College of Respiratory Therapy (CRT)",
  "School of International Relations (SOIR)"
];

const YEAR_LEVELS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

// Authorized Admin Emails
const AUTHORIZED_ADMINS = [
  "jcesperanza@neu.edu.ph",
  "sidmarvin.feranil@neu.edu.ph"
];

export function InstitutionalLogin({ onLoginSuccess, onAdminLogin, isBlocked = false }: InstitutionalLoginProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [college, setCollege] = useState("");
  const [yearLevel, setYearLevel] = useState("");
  const { toast } = useToast();
  const auth = useAuth();

  const logo = PlaceHolderImages.find(img => img.id === "neu-logo");

  const handleGoogleLogin = async () => {
    if (isBlocked) return;
    
    if (!college || !yearLevel) {
      toast({
        title: "Selection Required",
        description: "Please select your college and year level first.",
        variant: "destructive",
      });
      return;
    }

    if (!auth) return;

    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ hd: "neu.edu.ph" });

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user.email?.endsWith("@neu.edu.ph")) {
        onLoginSuccess({ 
          email: user.email, 
          name: user.displayName || "Institutional User",
          college, 
          yearLevel 
        });
      } else {
        toast({
          title: "Invalid Account",
          description: "Access is restricted to @neu.edu.ph institutional accounts.",
          variant: "destructive",
        });
        await signOut(auth);
      }
    } catch (error: any) {
      toast({
        title: "Authentication Failed",
        description: error.message || "Could not sign in with Google.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminAuth = async () => {
    if (!auth) return;

    setIsAdminLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ hd: "neu.edu.ph" });

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (user.email && AUTHORIZED_ADMINS.includes(user.email)) {
        onAdminLogin();
      } else {
        toast({
          title: "Access Denied",
          description: "This account is not authorized to access the Admin Panel.",
          variant: "destructive",
        });
        await signOut(auth);
      }
    } catch (error: any) {
      toast({
        title: "Admin Auth Failed",
        description: error.message || "Could not verify admin credentials.",
        variant: "destructive",
      });
    } finally {
      setIsAdminLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl bg-white/95 backdrop-blur-xl rounded-[4rem] shadow-2xl overflow-hidden animate-fade-in border border-white/40 flex flex-col md:flex-row min-h-[600px]">
      {/* Left Side: Branding */}
      <div className="md:w-[40%] bg-[#0a2669] p-12 flex flex-col items-center justify-center text-center text-white space-y-8">
        <div className="w-32 h-32 relative bg-white rounded-full p-4 shadow-2xl overflow-hidden">
          {logo && (
            <Image 
              src={logo.imageUrl} 
              alt="NEU Logo" 
              fill
              className="object-contain p-3"
              priority
            />
          )}
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-black font-headline leading-tight tracking-tight uppercase">
            New Era University
          </h1>
          <div className="h-2 w-20 bg-white/30 mx-auto rounded-full" />
          <p className="text-lg font-bold uppercase tracking-[0.3em] opacity-80">
            Library Gateway
          </p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 p-12 md:p-20 bg-white flex flex-col justify-center">
        <div className="mb-12 text-center md:text-left">
          <h2 className="text-4xl font-black text-slate-800 font-headline mb-4 tracking-tight">Institutional Access</h2>
          <p className="text-lg text-muted-foreground font-medium">Verify your profile to enter the portal</p>
        </div>

        {isBlocked && (
          <div className="mb-10 p-6 bg-red-50 border border-red-100 rounded-full px-10 flex items-center gap-4 shadow-sm animate-in slide-in-from-top-4 duration-500">
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
            <p className="text-sm font-bold text-red-700 uppercase tracking-widest">
              The library is currently at capacity.
            </p>
          </div>
        )}

        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6">
            <Select value={college} onValueChange={setCollege} disabled={isBlocked}>
              <SelectTrigger className="h-16 bg-slate-50 border-2 border-slate-100 rounded-full text-lg font-medium px-10 transition-all">
                <div className="flex items-center gap-4">
                  <School className="w-6 h-6 text-muted-foreground" />
                  <SelectValue placeholder="Select Department / College" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-[2.5rem] shadow-2xl border-slate-100 p-2">
                {COLLEGES.map((c) => (
                  <SelectItem key={c} value={c} className="py-4 rounded-full font-medium my-1 mx-2 text-base">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={yearLevel} onValueChange={setYearLevel} disabled={isBlocked}>
              <SelectTrigger className="h-16 bg-slate-50 border-2 border-slate-100 rounded-full text-lg font-medium px-10 transition-all">
                <div className="flex items-center gap-4">
                  <GraduationCap className="w-6 h-6 text-muted-foreground" />
                  <SelectValue placeholder="Select Year Level" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-[2.5rem] shadow-2xl border-slate-100 p-2">
                {YEAR_LEVELS.map((y) => (
                  <SelectItem key={y} value={y} className="py-4 rounded-full font-medium my-1 mx-2 text-base">
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={handleGoogleLogin} 
            className={cn(
              "w-full h-20 rounded-full text-lg font-bold shadow-xl transition-all border-2 border-slate-100 flex items-center justify-center gap-5",
              isBlocked 
                ? "bg-slate-50 cursor-not-allowed text-slate-400" 
                : "bg-white text-slate-700 hover:bg-slate-50 hover:scale-[1.01] active:scale-[0.98] hover:border-slate-200"
            )}
            disabled={isLoading || isBlocked}
          >
            {isLoading ? (
              <div className="h-7 w-7 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-8 h-8" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Sign in with Google</span>
              </>
            )}
          </Button>
        </div>

        <div className="mt-16 pt-10 border-t border-slate-50 text-center flex items-center justify-center gap-10">
          <p className="text-xs text-muted-foreground uppercase tracking-[0.3em] font-black">
            NEU Library <span className="text-primary">v1.2.0</span>
          </p>
          <div className="w-2 h-2 bg-slate-300 rounded-full" />
          <button 
            onClick={handleAdminAuth} 
            disabled={isAdminLoading}
            className="flex items-center gap-2 text-[#0a2669] text-sm font-black uppercase tracking-[0.2em] hover:underline transition-all disabled:opacity-50"
          >
            {isAdminLoading ? (
              <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            Admin Panel
          </button>
        </div>
      </div>
    </div>
  );
}
