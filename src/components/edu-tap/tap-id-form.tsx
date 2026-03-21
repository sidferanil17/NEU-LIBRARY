
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RfidIcon } from "@/components/icons/rfid-icon";
import { getStudentByTapId, Student } from "@/lib/students-data";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight } from "lucide-react";

interface TapIdFormProps {
  onTapSuccess: (student: Student) => void;
}

export function TapIdForm({ onTapSuccess }: TapIdFormProps) {
  const [tapId, setTapId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  const handleTap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tapId.trim()) return;

    setIsSearching(true);
    // Simulate RFID lookup latency
    setTimeout(() => {
      const student = getStudentByTapId(tapId);
      if (student) {
        onTapSuccess(student);
      } else {
        toast({
          title: "Student Not Found",
          description: "This Student ID is not registered in the NEU system. Please use IDs like 2021-0001.",
          variant: "destructive",
        });
      }
      setIsSearching(false);
    }, 1000);
  };

  return (
    <Card className="w-full max-w-md ml-auto mr-0 animate-fade-in shadow-xl border-none bg-white/95 backdrop-blur-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 bg-primary/5 p-4 rounded-full w-24 h-24 flex items-center justify-center animate-pulse">
          <RfidIcon className="w-16 h-16 text-primary" />
        </div>
        <CardTitle className="font-headline text-2xl text-primary">Tap Your ID</CardTitle>
        <CardDescription>Simulate terminal tap by entering your Student Number</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleTap} className="space-y-6">
          <div className="space-y-2">
            <Input
              type="text"
              placeholder="e.g., 2021-0001"
              value={tapId}
              onChange={(e) => setTapId(e.target.value)}
              className="h-14 text-center text-xl font-headline tracking-widest border-2 focus-visible:ring-primary"
              autoFocus
            />
            <p className="text-xs text-center text-muted-foreground">
              Format: YYYY-NNNN
            </p>
          </div>
          <Button 
            type="submit" 
            className="w-full h-12 text-lg font-headline transition-all hover:scale-[1.02]" 
            disabled={isSearching || !tapId}
          >
            {isSearching ? (
              <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Tap Terminal <ArrowRight className="ml-2 w-5 h-5" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
