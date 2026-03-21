
"use client";

import { useState, use } from "react";
import Image from "next/image";
import { InstitutionalLogin } from "@/components/edu-tap/institutional-login";
import { PurposeSelection } from "@/components/edu-tap/purpose-selection";
import { SuccessView } from "@/components/edu-tap/success-view";
import { AdminDashboard } from "@/components/edu-tap/admin-dashboard";
import { Toaster } from "@/components/ui/toaster";
import { Student } from "@/lib/students-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

// Firebase
import { useFirestore, useDoc } from "@/firebase";
import { doc, collection, setDoc } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

type Step = "login" | "purpose" | "success" | "admin";

export default function EduTapGateway(props: {
  params: Promise<any>;
  searchParams: Promise<any>;
}) {
  const params = use(props.params);
  const searchParams = use(props.searchParams);

  const [step, setStep] = useState<Step>("login");
  const [student, setStudent] = useState<Student | null>(null);
  const [purpose, setPurpose] = useState<string | null>(null);
  const [visitId, setVisitId] = useState<string | null>(null);

  const campusBg = PlaceHolderImages.find(img => img.id === "neu-campus-bg");

  // Firestore for Real-time Library Status
  const db = useFirestore();
  const statusDocRef = db ? doc(db, "settings", "library") : null;
  const { data: librarySettings } = useDoc(statusDocRef);
  const isBlocked = librarySettings?.libraryStatus === "Blocked";

  const handleLoginSuccess = (data: { email: string; name: string; college: string; yearLevel: string }) => {
    const studentData: Student = {
      id: "STU-" + Math.random().toString(36).substring(7).toUpperCase(),
      name: data.name,
      college: data.college,
      yearLevel: data.yearLevel,
      email: data.email
    };
    
    setStudent(studentData);
    setStep("purpose");

    // Persistent Sync: Create record in Cloud Firestore immediately
    if (db) {
      const visitRef = doc(collection(db, "visits"));
      setVisitId(visitRef.id);

      const visitData = {
        studentId: studentData.id,
        studentName: studentData.name,
        college: studentData.college,
        yearLevel: studentData.yearLevel,
        purpose: "Pending Selection",
        timestamp: new Date(),
      };

      setDoc(visitRef, visitData)
        .catch(async () => {
          const permissionError = new FirestorePermissionError({
            path: visitRef.path,
            operation: "create",
            requestResourceData: visitData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  };

  const handleAdminLogin = () => {
    setStep("admin");
  };

  const handlePurposeSelected = (selectedPurpose: string) => {
    setPurpose(selectedPurpose);
    setStep("success");
  };

  const handleReset = () => {
    setStep("login");
    setStudent(null);
    setPurpose(null);
    setVisitId(null);
  };

  return (
    <main className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-8 md:p-12 relative overflow-hidden transition-all duration-500">
      {/* Immersive Background */}
      {campusBg && (
        <div className="fixed inset-0 -z-20">
          <Image
            src={campusBg.imageUrl}
            alt={campusBg.description}
            fill
            className="object-cover"
            priority
            data-ai-hint={campusBg.imageHint}
          />
          <div className="absolute inset-0 bg-[#0a2669]/20 backdrop-blur-[1px]" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0a2669]/40 via-transparent to-black/20" />
        </div>
      )}

      <div className={cn(
        "w-full z-10 transition-all duration-500 flex",
        step === "login" ? "justify-start max-w-7xl mx-auto" : "justify-center"
      )}>
        {step === "login" && (
          <InstitutionalLogin 
            onLoginSuccess={handleLoginSuccess} 
            onAdminLogin={handleAdminLogin}
            isBlocked={isBlocked}
          />
        )}

        {step === "purpose" && student && (
          <PurposeSelection 
            student={student} 
            visitId={visitId}
            onPurposeSelected={handlePurposeSelected} 
          />
        )}

        {step === "success" && student && purpose && (
          <SuccessView 
            student={student} 
            purpose={purpose} 
            onReset={handleReset} 
          />
        )}

        {step === "admin" && (
          <AdminDashboard onLogout={handleReset} />
        )}
      </div>

      <Toaster />
    </main>
  );
}
