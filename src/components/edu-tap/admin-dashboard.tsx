
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  LogOut, 
  Activity, 
  TrendingUp,
  PieChart as PieChartIcon,
  FileText,
  Database,
  Users,
  Clock,
  Loader2,
  ShieldCheck
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format, subDays, startOfDay } from "date-fns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useToast } from "@/hooks/use-toast";

// Firebase
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, Timestamp } from "firebase/firestore";

interface AdminDashboardProps {
  onLogout: () => void;
}

const NEU_GREEN = "#1B6E3F";
const AMBER_ACCENT = "#D97706";
const SLATE_GRAY = "#64748b";
const CHART_COLORS = [
  NEU_GREEN, AMBER_ACCENT, "#2d8c54", "#3fa969", "#51c77e", "#63e493", 
  "#b45309", "#92400e", "#78350f", "#451a03", "#1e293b", "#334155"
];

type TimeFilter = "Today" | "Week" | "Month" | "All";

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const db = useFirestore();
  const { toast } = useToast();
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("All");
  
  // Real-time Persistent Logs: Pulling from Cloud Firestore 'visits'
  const visitsQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "visits"), orderBy("timestamp", "desc"));
  }, [db]);
  
  const { data: rawVisits, loading } = useCollection(visitsQuery);

  // Advanced Filtering Logic
  const filteredVisits = useMemo(() => {
    if (!rawVisits) return [];
    if (timeFilter === "All") return rawVisits;

    const now = new Date();
    let startDate: Date;

    switch (timeFilter) {
      case "Today": startDate = startOfDay(now); break;
      case "Week": startDate = subDays(now, 7); break;
      case "Month": startDate = subDays(now, 30); break;
      default: return rawVisits;
    }

    return rawVisits.filter(v => {
      const vDate = v.timestamp instanceof Timestamp ? v.timestamp.toDate() : (v.timestamp ? new Date(v.timestamp) : new Date());
      return vDate >= startDate;
    });
  }, [rawVisits, timeFilter]);

  // Institutional Intelligence Engine
  const analytics = useMemo(() => {
    const defaultData = {
      peakHours: Array.from({ length: 24 }, (_, i) => ({ hour: `${i}:00`, count: 0 })),
      colleges: [] as { name: string; value: number }[],
      totalEntries: 0,
      dominantCollege: "No Entries",
      peakTime: "N/A",
      lifetimeTotal: rawVisits?.length || 0,
    };

    if (!filteredVisits || filteredVisits.length === 0) return defaultData;

    const totalEntries = filteredVisits.length;
    
    const hours = Array.from({ length: 24 }, (_, i) => ({ hour: `${i}:00`, count: 0 }));
    filteredVisits.forEach(v => {
      const date = v.timestamp instanceof Timestamp ? v.timestamp.toDate() : (v.timestamp ? new Date(v.timestamp) : new Date());
      hours[date.getHours()].count++;
    });
    const peakHourIndex = hours.reduce((max, h, i) => h.count > hours[max].count ? i : max, 0);

    const collegeMap: Record<string, number> = {};
    filteredVisits.forEach(v => {
      if (v.college) collegeMap[v.college] = (collegeMap[v.college] || 0) + 1;
    });

    const colleges = Object.entries(collegeMap).map(([name, value]) => ({ name, value }));

    return {
      peakHours: hours,
      colleges: colleges.sort((a, b) => b.value - a.value),
      totalEntries,
      dominantCollege: colleges.length > 0 ? colleges[0].name : "N/A",
      peakTime: `${peakHourIndex}:00`,
      lifetimeTotal: rawVisits?.length || 0,
    };
  }, [filteredVisits, rawVisits]);

  const generatePDFReport = () => {
    if (!filteredVisits || filteredVisits.length === 0) {
      toast({
        title: "No Data to Export",
        description: `There are no visitor records found for the "${timeFilter}" filter.`,
        variant: "destructive",
      });
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const timestamp = format(new Date(), "yyyy-MM-dd HH:mm");

    // 1. Professional Header
    doc.setFontSize(22);
    doc.setTextColor(27, 110, 63); // NEU Green
    doc.text("NEW ERA UNIVERSITY", pageWidth / 2, 20, { align: "center" });
    
    doc.setFontSize(14);
    doc.setTextColor(100, 116, 139); // Slate
    doc.text("Library Department - Institutional Report", pageWidth / 2, 28, { align: "center" });
    
    doc.setFontSize(10);
    doc.text(`Report Period: ${timeFilter}`, pageWidth / 2, 35, { align: "center" });
    doc.text(`Generated on: ${timestamp}`, pageWidth / 2, 40, { align: "center" });

    // 2. Analytics Summary Section
    doc.setDrawColor(251, 191, 36); // Amber border
    doc.setLineWidth(0.5);
    doc.line(20, 45, pageWidth - 20, 45);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Institutional Summary", 20, 55);
    
    doc.setFontSize(10);
    doc.text(`Total Visitors for this period: ${analytics.totalEntries}`, 25, 65);
    doc.text(`Most Active College: ${analytics.dominantCollege}`, 25, 72);
    doc.text(`Peak Visit Hour: ${analytics.peakTime}`, 25, 79);
    doc.text(`Total Lifetime Records: ${analytics.lifetimeTotal}`, 25, 86);

    // 3. Detailed Visitor Table
    const tableData = filteredVisits.map(visit => {
      const vDate = visit.timestamp instanceof Timestamp ? visit.timestamp.toDate() : (visit.timestamp ? new Date(visit.timestamp) : new Date());
      return [
        visit.studentId,
        visit.studentName,
        visit.college,
        visit.purpose === "Pending Selection" ? "In Progress" : visit.purpose,
        format(vDate, "MMM dd, yyyy HH:mm")
      ];
    });

    autoTable(doc, {
      startY: 95,
      head: [['ID Number', 'Student Name', 'College / Dept', 'Purpose', 'Timestamp']],
      body: tableData,
      headStyles: { fillColor: [27, 110, 63], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [252, 251, 235] },
      styles: { fontSize: 8, cellPadding: 3 },
      margin: { top: 95 },
    });

    // Save PDF
    doc.save(`NEU_Library_Report_${timeFilter}_${format(new Date(), "yyyyMMdd")}.pdf`);
    
    toast({
      title: "Report Exported",
      description: "The institutional PDF report has been generated successfully.",
    });
  };

  return (
    <div className="w-full min-h-screen bg-amber-50 text-slate-900 p-6 md:p-12 font-body selection:bg-[#1B6E3F]/10">
      <div className="max-w-7xl mx-auto space-y-10 animate-fade-in">
        
        {/* Institutional Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-amber-200 shadow-xl">
          <div className="flex items-center gap-6">
            <div className="bg-white p-2 rounded-2xl shadow-lg w-16 h-16 relative overflow-hidden flex items-center justify-center">
              <Image 
                src="https://upload.wikimedia.org/wikipedia/en/thumb/c/c6/New_Era_University.svg/960px-New_Era_University.svg.png"
                alt="NEU Logo"
                fill
                className="object-contain p-1"
                priority
              />
            </div>
            <div>
              <h1 className="text-4xl font-headline font-black text-slate-900 tracking-tight">Analytic Suite</h1>
              <p className="text-amber-600 font-bold uppercase tracking-[0.3em] text-[10px] mt-1">Institutional Intelligence v2.0</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex bg-amber-100/50 p-1.5 rounded-full border border-amber-200">
              {(["Today", "Week", "Month", "All"] as TimeFilter[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setTimeFilter(filter)}
                  className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                    timeFilter === filter ? "bg-[#1B6E3F] text-white shadow-md" : "text-amber-700 hover:text-slate-900"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <Button 
              onClick={generatePDFReport}
              className="h-12 px-6 gap-2 bg-amber-100 border border-amber-200 rounded-full hover:bg-[#1B6E3F] hover:text-white transition-all font-black text-[10px] uppercase tracking-widest text-amber-900"
            >
              <FileText className="w-4 h-4" /> Export PDF Report
            </Button>
            <Button 
              variant="outline" 
              onClick={onLogout} 
              className="h-12 px-6 gap-2 border-amber-200 bg-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all text-amber-700"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        </div>

        {/* Intelligence Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white border border-amber-200 rounded-[2rem] p-6 hover:border-[#1B6E3F]/50 shadow-sm transition-all">
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Lifetime Records</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-5xl font-black font-headline text-slate-900">{analytics.lifetimeTotal}</div>
              <div className="mt-4 flex items-center gap-2 text-[#1B6E3F] font-bold text-[10px] uppercase tracking-widest">
                <Database className="w-3 h-3" /> Securely Synced
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-amber-200 rounded-[2rem] p-6 hover:border-[#1B6E3F]/50 shadow-sm transition-all">
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Active {timeFilter}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-5xl font-black font-headline text-slate-900">{analytics.totalEntries}</div>
              <div className="mt-4 flex items-center gap-2 text-amber-600 font-bold text-[10px] uppercase tracking-widest">
                <Users className="w-3 h-3" /> Filtered Logs
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-amber-200 rounded-[2rem] p-6 hover:border-[#1B6E3F]/50 shadow-sm transition-all">
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Most Active Area</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-xl font-black font-headline text-slate-900 leading-tight truncate">{analytics.dominantCollege}</div>
              <p className="text-[10px] text-amber-600 font-bold mt-2 uppercase tracking-widest">Institutional Lead</p>
            </CardContent>
          </Card>

          <Card className="bg-white border border-amber-200 rounded-[2rem] p-6 hover:border-[#1B6E3F]/50 shadow-sm transition-all">
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-[10px] font-black text-amber-500 uppercase tracking-[0.4em]">Peak Visit Time</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-5xl font-black font-headline text-slate-900">{analytics.peakTime}</div>
              <p className="text-[10px] text-amber-600 font-bold mt-4 uppercase tracking-widest">High Activity Hub</p>
            </CardContent>
          </Card>
        </div>

        {/* Data Visualization Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 bg-white border border-amber-200 rounded-[3rem] p-8 shadow-sm">
            <CardHeader className="pb-10 p-0">
              <CardTitle className="text-2xl font-headline font-black text-slate-900 flex items-center gap-3">
                <Activity className="text-[#1B6E3F]" /> Peak Activity Trends
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[350px] p-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.peakHours}>
                  <defs>
                    <linearGradient id="neuGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1B6E3F" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1B6E3F" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(217, 119, 6, 0.1)" />
                  <XAxis dataKey="hour" stroke={SLATE_GRAY} fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                  <YAxis stroke={SLATE_GRAY} fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #fde68a', borderRadius: '1rem' }} />
                  <Area type="monotone" dataKey="count" stroke="#1B6E3F" strokeWidth={4} fill="url(#neuGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-white border border-amber-200 rounded-[3rem] p-8 shadow-sm">
            <CardHeader className="pb-10 p-0">
              <CardTitle className="text-xl font-headline font-black text-slate-900 flex items-center gap-3">
                <PieChartIcon className="text-[#1B6E3F]" /> Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[350px] w-full p-0 relative flex items-center justify-center">
              <div className="absolute flex flex-col items-center justify-center text-center z-10">
                <span className="text-5xl font-black font-headline text-slate-900">{analytics.totalEntries}</span>
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest mt-2">Total Logs</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.colleges}
                    innerRadius={100}
                    outerRadius={130}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {analytics.colleges.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Real-time Activity Log Table */}
        <Card className="bg-white border border-amber-200 rounded-[3rem] p-8 mb-20 shadow-sm">
          <CardHeader className="pb-8 p-0">
            <CardTitle className="text-2xl font-headline font-black text-slate-900 flex items-center gap-3">
              <FileText className="text-[#1B6E3F]" /> Detailed Visitor Activity
            </CardTitle>
            <p className="text-amber-600 text-sm font-medium">Real-time persistent log of institutional entries</p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="border-amber-100">
                  <TableRow className="border-amber-100 hover:bg-transparent">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-amber-400 py-6">ID Number</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-amber-400">Institutional Name</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-amber-400">College / Dept</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-amber-400">Purpose</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-amber-400 text-right pr-6">Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-20 text-center">
                        <div className="flex flex-col items-center gap-4">
                          <Loader2 className="w-8 h-8 text-[#1B6E3F] animate-spin" />
                          <span className="text-[10px] font-black text-amber-400 uppercase tracking-[0.3em]">Synchronizing Records...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filteredVisits.length > 0 ? (
                    filteredVisits.map((visit) => {
                      const vDate = visit.timestamp instanceof Timestamp ? visit.timestamp.toDate() : (visit.timestamp ? new Date(visit.timestamp) : new Date());
                      return (
                        <TableRow key={visit.id} className="border-amber-50 hover:bg-amber-50 transition-colors">
                          <TableCell className="py-5 font-bold text-amber-700 text-xs">{visit.studentId}</TableCell>
                          <TableCell className="font-black text-slate-900 text-xs">{visit.studentName}</TableCell>
                          <TableCell className="font-bold text-amber-600 text-xs">{visit.college}</TableCell>
                          <TableCell>
                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                              visit.purpose === "Pending Selection" 
                                ? "bg-amber-100 text-amber-500 border border-amber-200" 
                                : "bg-[#1B6E3F]/10 text-[#1B6E3F] border border-[#1B6E3F]/20"
                            }`}>
                              {visit.purpose === "Pending Selection" ? "In Progress" : visit.purpose}
                            </span>
                          </TableCell>
                          <TableCell className="text-right pr-6 font-bold text-amber-400 text-xs">
                            {format(vDate, "HH:mm | MMM dd")}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-20 text-amber-400 font-bold uppercase tracking-[0.3em] text-[10px]">
                        No institutional logs found for this selection
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
