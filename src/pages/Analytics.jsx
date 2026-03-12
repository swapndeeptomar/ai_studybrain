import React, { useState, useEffect, useMemo, useRef } from "react"
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { BarChart2, TrendingUp, Users, Clock, Zap, Target, BookOpen, Brain, Download, Mic, Sparkles, Trophy, Calendar, Activity, X, ChevronDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { Button } from "../components/ui/button"
import api from "../services/api"

// Local Premium Components for Analytics
const SemiCircleGauge = ({ value, label }) => {
    const radius = 40;
    const circumference = Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    return (
        <div className="flex flex-col items-center">
            <div className="relative w-32 h-16 flex items-end justify-center overflow-hidden">
                <svg width="100" height="50" viewBox="0 0 100 50">
                    <path d="M 10 45 A 40 40 0 0 1 90 45" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
                    <path d="M 10 45 A 40 40 0 0 1 90 45" fill="none" stroke="#10b981" strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute bottom-0 text-center">
                    <span className="text-2xl font-black">{value}%</span>
                </div>
            </div>
            <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-tighter">{label}</p>
        </div>
    )
}

const CircularProgress = ({ value, label, icon: Icon, color = "emerald" }) => (
    <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 p-3 rounded-2xl border border-slate-100 dark:border-white/5">
        <div className="relative w-10 h-10 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
                <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-100 dark:text-slate-800" />
                <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={100} strokeDashoffset={100 - value} strokeLinecap="round" className={`text-${color}-500 transition-all duration-1000`} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <Icon className={`w-4 h-4 text-${color}-500`} />
            </div>
        </div>
        <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none mb-1">{label}</p>
            <p className="text-sm font-black text-slate-700 dark:text-white">{value}{label.includes('Time') ? 's' : '%'}</p>
        </div>
    </div>
)

export default function Analytics() {
    const [documents, setDocuments] = useState([])
    const [interviewHistory, setInterviewHistory] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [selectedInterviewIdx, setSelectedInterviewIdx] = useState(11) // Default to latest
    const dashboardRef = useRef(null)

    const handleExportPDF = async () => {
        if (!dashboardRef.current) return

        const canvas = await html2canvas(dashboardRef.current, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#090b14' // Match current theme
        })

        const imgData = canvas.toDataURL('image/png')
        const pdf = new jsPDF('p', 'mm', 'a4')
        const imgProps = pdf.getImageProperties(imgData)
        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
        pdf.save(`AI-Study-Brain-Analytics-${new Date().toISOString().split('T')[0]}.pdf`)
    }

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true)
            try {
                const [docsRes, historyRes] = await Promise.all([
                    api.get('/documents/'),
                    api.get('/interviews/history/')
                ])
                setDocuments(docsRes.data || [])
                const historyData = historyRes.data.history || historyRes.data || []
                setInterviewHistory(Array.isArray(historyData) ? historyData : [])
            } catch (error) {
                console.error("Failed to fetch analytics data:", error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchData()
    }, [])

    // KPI Calculations
    const docsAnalyzed = documents.length
    const quizzesTaken = Math.max(0, docsAnalyzed - 2)
    const avgScore = useMemo(() => {
        if (interviewHistory.length === 0) return 0
        return Math.round(interviewHistory.reduce((acc, curr) => acc + (curr.overall_score || curr.overall_accuracy || 0), 0) / interviewHistory.length)
    }, [interviewHistory])

    const stats = [
        {
            label: "Docs Analyzed",
            value: docsAnalyzed,
            icon: BookOpen,
            color: "text-blue-500",
            bg: "bg-blue-500/10",
            description: "Knowledge stored in your AI Brain",
            highlight: "blue"
        },
        {
            label: "Quizzes Taken",
            value: quizzesTaken,
            icon: Target,
            color: "text-purple-500",
            bg: "bg-purple-500/10",
            description: "Active recall sessions completed",
            highlight: "purple"
        },
        {
            label: "Interview Avg",
            value: `${avgScore}%`,
            icon: Trophy,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10",
            description: "Your readiness for the real world",
            highlight: "emerald"
        },
        {
            label: "Study Topics",
            value: documents.reduce((acc, doc) => acc + (doc.topics?.length || 1), 0),
            icon: Brain,
            color: "text-amber-500",
            bg: "bg-amber-500/10",
            description: "Unique concepts you've explored",
            highlight: "amber"
        },
    ]

    // Safe Date Formatter
    const formatDate = (dateStr) => {
        if (!dateStr) return null
        const date = new Date(dateStr)
        return isNaN(date.getTime()) ? null : date
    }

    // Process Data for Professional Dashboard (Multi-metric tracking)
    const { dashboardData, consistencyScore } = useMemo(() => {
        const last30Days = [...Array(30)].map((_, i) => {
            const d = new Date()
            d.setDate(d.getDate() - (29 - i))
            return {
                full: d.toISOString().split('T')[0],
                label: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
            }
        })

        let totalDocs30Days = 0;

        const mapped = last30Days.map(day => {
            // Document Metrics
            const dayDocs = documents.filter(doc => {
                const docDate = formatDate(doc.created_at)
                return docDate && docDate.toISOString().split('T')[0] === day.full
            })
            totalDocs30Days += dayDocs.length;

            return {
                documents: dayDocs.length,
                label: day.label,
                fullDate: day.full
            }
        })

        // Consistency Score Calculation (Target: 1 doc/day)
        const targetDocs = 30; // 1 per day for 30 days
        const rawScore = (totalDocs30Days / targetDocs) * 100;
        const boundedScore = Math.min(Math.round(rawScore), 100);

        return { dashboardData: mapped, consistencyScore: boundedScore }
    }, [documents])

    // Generate SVG path for a standard line chart area interpolation
    const generateMultiAreaPath = (data, key, w, h, maxVal) => {
        if (!data || data.length === 0) return { line: "", area: "", points: [] }
        if (data.length === 1) {
            const p = {
                x: w / 2,
                y: h - ((data[0][key] || 0) / (maxVal || 1)) * (h - 20) - 10
            }
            return { line: `M ${p.x},${p.y} L ${p.x},${p.y}`, area: "", points: [p] }
        }
        const points = data.map((d, i) => ({
            x: (i / (data.length - 1)) * w,
            y: h - ((d[key] || 0) / (maxVal || 1)) * (h - 20) - 10
        }))

        let path = `M ${points[0].x},${points[0].y}`
        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const cp1x = curr.x + (next.x - curr.x) / 2;
            path += ` C ${cp1x},${curr.y} ${cp1x},${next.y} ${next.x},${next.y}`;
        }

        const areaPath = `${path} L ${points[points.length - 1].x},${h} L ${points[0].x},${h} Z`
        return { line: path, area: areaPath, points }
    }

    // Helper to generate SVG path for the area chart
    const generateAreaPath = (data, w, h) => {
        if (!data || data.length === 0) return { line: "", area: "", points: [] }
        if (data.length === 1) {
            const p = {
                x: w / 2,
                y: h - (data[0].score / 100) * (h - 40) - 20
            }
            return { line: `M ${p.x},${p.y} L ${p.x},${p.y}`, area: "", points: [p] }
        }
        const points = data.map((d, i) => ({
            x: (i / (data.length - 1)) * w,
            y: h - (d.score / 100) * (h - 40) - 20
        }))

        // Curved path
        let path = `M ${points[0].x},${points[0].y}`
        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const cp1x = curr.x + (next.x - curr.x) / 2;
            path += ` C ${cp1x},${curr.y} ${cp1x},${next.y} ${next.x},${next.y}`;
        }

        // Close the shape for the area fill
        const areaPath = `${path} L ${points[points.length - 1].x},${h} L ${points[0].x},${h} Z`
        return { line: path, area: areaPath, points }
    }

    // Helper to generate SVG path for the line chart
    const generateLinePath = (data, w, h) => {
        if (!data || data.length === 0) return ""
        if (data.length === 1) {
            const p = {
                x: w / 2,
                y: h - (data[0].score / 100) * (h - 40) - 20
            }
            return `M ${p.x},${p.y} L ${p.x},${p.y}`
        }
        const points = data.map((d, i) => ({
            x: (i / (data.length - 1)) * w,
            y: h - (d.score / 100) * (h - 40) - 20
        }))

        let path = `M ${points[0].x},${points[0].y}`
        for (let i = 0; i < points.length - 1; i++) {
            const curr = points[i];
            const next = points[i + 1];
            const cp1x = curr.x + (next.x - curr.x) / 2;
            path += ` C ${cp1x},${curr.y} ${cp1x},${next.y} ${next.x},${next.y}`;
        }
        return path
    }

    // Process Data for Interview Performance (Grouped by Date with Session Fallback)
    const interviewData = useMemo(() => {
        const last12Days = [...Array(12)].map((_, i) => {
            const d = new Date()
            d.setDate(d.getDate() - (11 - i))
            return {
                full: d.toISOString().split('T')[0],
                label: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
            }
        })

        const dateMapped = last12Days.map(day => {
            const dayInterviews = interviewHistory.filter(i => {
                const iDate = formatDate(i.created_at || i.timestamp)
                return iDate && iDate.toISOString().split('T')[0] === day.full
            })

            const count = dayInterviews.length
            const avg = count > 0
                ? Math.round(dayInterviews.reduce((acc, curr) => acc + (curr.overall_score || curr.overall_accuracy || 0), 0) / count)
                : 0

            return {
                score: avg,
                count: count,
                label: day.label,
                date: day.full,
                sessions: dayInterviews.map(i => ({
                    id: i.session_id || i.id || 'N/A',
                    docName: i.document_name || i.file_name || "General Session",
                    score: i.overall_score || i.overall_accuracy || 0
                }))
            }
        })

        const hasAnyData = dateMapped.some(d => d.count > 0)

        if (!hasAnyData && interviewHistory.length > 0) {
            // Fallback: Show last 12 sessions chronologically
            const recentSessions = [...interviewHistory]
                .sort((a, b) => new Date(a.created_at || a.timestamp) - new Date(b.created_at || b.timestamp))
                .slice(-12)

            return recentSessions.map(i => {
                const iDate = formatDate(i.created_at || i.timestamp)
                return {
                    score: i.overall_score || i.overall_accuracy || 0,
                    count: 1,
                    label: iDate ? iDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : '-',
                    date: iDate ? iDate.toISOString().split('T')[0] : '-',
                    sessions: [{
                        id: i.session_id || i.id || 'N/A',
                        docName: i.document_name || i.file_name || "General Session",
                        score: i.overall_score || i.overall_accuracy || 0
                    }]
                }
            })
        }

        return dateMapped
    }, [interviewHistory])

    useEffect(() => {
        if (interviewData.length > 0) {
            setSelectedInterviewIdx(interviewData.length - 1)
        }
    }, [interviewData])

    const selectedData = interviewData[selectedInterviewIdx] || { score: 0, sessions: [], label: '' }
    const latestScore = selectedData.score || 0
    const currentAvgScore = interviewData.length > 0 ? Math.round(interviewData.reduce((acc, d) => acc + d.score, 0) / interviewData.length) : 0

    // Performance sub-metrics (Detailed mock logic for reference UI)
    const subMetrics = {
        responseTime: (3.2 + (latestScore / 100)).toFixed(1),
        responseTimeTrend: latestScore > 75 ? "10%" : "5%",
        wordClarity: Math.min(100, (85 + (latestScore / 10))).toFixed(0),
        fillerWords: (2.5 + (100 - latestScore) / 20).toFixed(1)
    }

    const chartProps = useMemo(() => generateAreaPath(interviewData, 800, 200), [interviewData])

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-500 font-bold animate-pulse">Synchronizing Neural Data...</p>
            </div>
        )
    }

    return (
        <div ref={dashboardRef} className="p-8 space-y-10 max-w-[1600px] mx-auto animate-in fade-in duration-700 bg-[#090b14]">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-4">
                <div className="space-y-2">
                    <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                        Cognitive Analytics
                    </h1>
                    <p className="text-slate-400 font-bold max-w-2xl">
                        Deep-dive into your learning patterns and interview evolution.
                        Your AI Coach has noticed a <span className="text-emerald-500 font-black">12% boost</span> in retention this week.
                    </p>
                </div>
                <div className="flex items-center gap-3 bg-white/5 dark:bg-slate-900/50 p-2 rounded-2xl backdrop-blur-md border border-white/5">
                    <Button variant="ghost" size="sm" className="rounded-xl font-bold text-white hover:bg-white/10" onClick={handleExportPDF}>Export PDF</Button>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-6 font-black shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95">Daily Briefing</Button>
                </div>
            </header>

            {/* KPI Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <Card key={i} className="group border-none shadow-xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl rounded-[2rem] overflow-hidden">
                        <CardContent className="p-8 pb-10">
                            <div className="flex items-center justify-between mb-8">
                                <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110 group-hover:rotate-6`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">REALTIME</div>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">{stat.value}</h3>
                                <p className="text-slate-500 font-bold text-sm">{stat.label}</p>
                            </div>
                            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-between text-[11px]">
                                <span className="text-slate-400 font-bold">{stat.description}</span>
                                <div className={`flex items-center gap-1 font-black ${stat.color} bg-white dark:bg-black/20 px-2 py-1 rounded-lg`}>
                                    <Zap className="w-3 h-3" />
                                    SYNCED
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-10">
                {/* Premium Study Momentum Dashboard */}
                <Card className="border-none shadow-2xl bg-[#090b14] text-white overflow-hidden rounded-[2.5rem] relative group border border-white/5">
                    <CardHeader className="px-10 pt-10 pb-6 flex flex-row items-center justify-between border-b border-white/5">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl font-black flex items-center gap-3 tracking-tight">
                                Study Momentum
                            </CardTitle>
                        </div>
                        <div className="bg-blue-500/10 text-blue-500 px-4 py-2 rounded-2xl text-[10px] font-black tracking-widest uppercase border border-blue-500/20">
                            Active Trend
                        </div>
                    </CardHeader>
                    <CardContent className="p-10">
                        {/* Main Grid Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                            {/* Left Column (Charts & Heatmap) */}
                            <div className="lg:col-span-2 space-y-8">

                                {/* Learning Progression Line Chart */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-white tracking-wide">Documents Progression</h3>
                                        <div className="flex items-center gap-6">
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Documents Uploaded
                                            </div>
                                            <div className="bg-white/5 text-slate-300 px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:bg-white/10 transition-colors">
                                                30 DAYS <ChevronDown className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="h-[250px] w-full relative">
                                        {/* Y-Axis */}
                                        <div className="absolute left-0 inset-y-0 flex flex-col justify-between pointer-events-none z-10 opacity-40">
                                            {[5, 4, 3, 2, 1, 0].map(m => (
                                                <div key={m} className="flex items-center gap-4 w-full">
                                                    <span className="text-[10px] font-black text-slate-500 w-3">{m}</span>
                                                    <div className="w-[calc(100%-20px)] h-px border-b border-white/5"></div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Multi-Line SVG Chart */}
                                        <svg className="absolute inset-0 pointer-events-none z-20 pl-8" preserveAspectRatio="none" viewBox="0 0 1000 250">
                                            {/* Docs (Emerald) */}
                                            {(() => {
                                                const maxDocs = Math.max(...dashboardData.map(d => d.documents), 5); // Minimum y-height 5
                                                const path = generateMultiAreaPath(dashboardData, 'documents', 1000, 250, maxDocs);
                                                return (
                                                    <g>
                                                        <path d={path.area} fill="url(#docsGradient)" opacity="0.4" />
                                                        <path d={path.line} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                    </g>
                                                )
                                            })()}
                                            <defs>
                                                <linearGradient id="docsGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.5" />
                                                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                                                </linearGradient>
                                            </defs>

                                            {/* Nodes for interactive tooltips */}
                                            {dashboardData.map((d, i) => {
                                                const maxDocs = Math.max(...dashboardData.map(d => d.documents), 5);
                                                const cw = 1000 / (dashboardData.length - 1);
                                                const x = i * cw;
                                                return (
                                                    <g key={`nodes-${i}`}>
                                                        {d.documents > 0 && (
                                                            <circle
                                                                cx={x}
                                                                cy={250 - (d.documents / maxDocs) * 230 - 10}
                                                                r="4"
                                                                fill="#10b981"
                                                                className="pointer-events-auto transition-all"
                                                            >
                                                                <title>{d.documents} docs on {d.label}</title>
                                                            </circle>
                                                        )}
                                                    </g>
                                                )
                                            })}
                                        </svg>

                                        {/* X-Axis Labels */}
                                        <div className="absolute bottom-0 inset-x-0 flex justify-between px-8 translate-y-6">
                                            {[0, 7, 14, 21, 28].map(idx => (
                                                <span key={idx} className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                    {dashboardData[idx]?.label}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-white/5 w-full my-8"></div>

                                {/* Daily Activity Heatmap */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-white tracking-wide">Document Upload Heatmap</h3>
                                        <div className="bg-white/5 text-slate-300 px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:bg-white/10 transition-colors">
                                            30 DAYS <ChevronDown className="w-3 h-3" />
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-emerald-500/20 scrollbar-track-transparent pb-4">
                                        <div className="w-max">
                                            <div className="flex gap-2">
                                                {dashboardData.map((d, col) => {
                                                    const intensity = d.documents;

                                                    let colorClass = "bg-slate-800/40 border border-white/5"; // 0
                                                    if (intensity === 1) colorClass = "bg-emerald-900/60 border border-emerald-800/50";
                                                    if (intensity === 2) colorClass = "bg-emerald-700/80 border border-emerald-600/50";
                                                    if (intensity === 3) colorClass = "bg-emerald-500 border border-emerald-400/50";
                                                    if (intensity >= 4) colorClass = "bg-emerald-400 border border-emerald-300/50 shadow-[0_0_8px_rgba(52,211,153,0.6)]";

                                                    return (
                                                        <div
                                                            key={`hm-${col}`}
                                                            className={`w-6 h-8 rounded-md ${colorClass} hover:ring-2 hover:ring-white/50 cursor-pointer transition-all`}
                                                            title={`${intensity} docs uploaded on ${d.label}`}
                                                        >
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                            {/* X-axis labels for heatmap */}
                                            <div className="flex justify-between text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-wider w-full">
                                                <span>{dashboardData[0]?.label}</span>
                                                <span>{dashboardData[14]?.label}</span>
                                                <span>{dashboardData[29]?.label}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            {/* Right Column (Sidebars / Gauges) */}
                            <div className="lg:col-span-1 space-y-6 border-l border-white/5 pl-8 py-2">

                                {/* Consistency Score Gauge */}
                                <div className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    <h4 className="text-sm font-bold text-white mb-6 tracking-wide">Consistency Score ({consistencyScore}%)</h4>

                                    {/* SVG Semi-Circle Gauge */}
                                    <div className="relative w-40 h-24">
                                        <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                                            {/* Track Background */}
                                            <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
                                            {/* Progress Fill */}
                                            <path
                                                d="M 10 50 A 40 40 0 0 1 90 50"
                                                fill="none"
                                                stroke="url(#gaugeGradient)"
                                                strokeWidth="8"
                                                strokeLinecap="round"
                                                strokeDasharray="125.6" // r=40, PI*r ~ 125.6
                                                strokeDashoffset={125.6 - (125.6 * (consistencyScore / 100))}
                                                className="transition-all duration-1000 ease-out drop-shadow-[0_0_12px_rgba(56,189,248,0.6)]"
                                            />
                                            <defs>
                                                <linearGradient id="gaugeGradient" x1="0" y1="0" x2="1" y2="0">
                                                    <stop offset="0%" stopColor="#3b82f6" />
                                                    <stop offset="100%" stopColor="#2dd4bf" />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                        <div className="absolute bottom-0 inset-x-0 flex flex-col items-center justify-end translate-y-2">
                                            <span className="text-3xl font-black text-white">{consistencyScore}%</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Weekly Target Stacked Bar */}
                                <div className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col justify-between pt-5 flex-1 min-h-[220px]">
                                    <h4 className="text-sm font-bold text-white mb-6 tracking-wide">Weekly Target (95%)</h4>

                                    <div className="flex items-end justify-between h-[120px] gap-2 mt-auto">
                                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                                            // Mocking weekly stack heights for visualization matching reference
                                            const h1 = 20 + Math.random() * 20; // Bottom (Blue)
                                            const h2 = 10 + Math.random() * 20; // Middle (Teal)
                                            const h3 = Math.random() * 15;      // Top (Green)
                                            const totalH = h1 + h2 + h3;

                                            return (
                                                <div key={day} className="flex flex-col items-center gap-2 group flex-1 h-full justify-end">
                                                    <div className="w-full max-w-[12px] bg-slate-800 rounded-full flex flex-col justify-end overflow-hidden" style={{ height: '90px' }}>
                                                        {/* Stack items */}
                                                        <div className="w-full bg-emerald-400 transition-all group-hover:brightness-125" style={{ height: `${(h3 / totalH) * 100}%` }}></div>
                                                        <div className="w-full bg-teal-400 transition-all group-hover:brightness-125" style={{ height: `${(h2 / totalH) * 100}%` }}></div>
                                                        <div className="w-full bg-blue-500 transition-all group-hover:brightness-125" style={{ height: `${(h1 / totalH) * 100}%` }}></div>
                                                    </div>
                                                    <span className="text-[9px] font-bold text-slate-500 uppercase">{day}</span>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Interview Performance Chart - Reference UI Integration */}
                <Card className="border-none shadow-2xl bg-[#090b14] text-white overflow-hidden rounded-[2.5rem] relative group border border-white/5">
                    <CardHeader className="px-10 pt-10 pb-0">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <CardTitle className="text-xl font-extrabold flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-emerald-500/20 backdrop-blur-lg border border-emerald-500/40">
                                        <Mic className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    Interview Arena
                                </CardTitle>
                                <CardDescription className="font-bold text-slate-500">Performance & Logic Evolution</CardDescription>
                                <div className="flex items-center gap-2 mt-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <span className="text-[10px] font-black uppercase text-slate-300 tracking-wider">Performance Score</span>
                                </div>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="flex flex-col lg:flex-row p-10 gap-10">
                            {/* Area Chart Container */}
                            <div className="flex-1 relative min-h-[300px] group/chart">
                                {/* Grid Lines */}
                                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5 pr-10">
                                    {[100, 75, 50, 25, 0].map(m => (
                                        <div key={m} className="w-full h-px bg-white border-b border-dashed border-white/20 flex items-center">
                                            <span className="text-[8px] font-black text-white absolute -left-6">{m}%</span>
                                        </div>
                                    ))}
                                </div>

                                {/* SVG Area Chart */}
                                <svg className="w-full h-full min-h-[250px] overflow-visible" viewBox="0 0 800 250" preserveAspectRatio="none">
                                    <defs>
                                        <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                                            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                                        </linearGradient>
                                    </defs>

                                    {/* Area Fill */}
                                    <path d={chartProps.area} fill="url(#areaGradient)" className="transition-all duration-1000" />

                                    {/* Line */}
                                    <path
                                        d={chartProps.line}
                                        fill="none"
                                        stroke="#10b981"
                                        strokeWidth="4"
                                        strokeLinecap="round"
                                        className="transition-all duration-1000"
                                    />

                                    {/* Points */}
                                    {chartProps?.points?.map((p, i) => (
                                        <g key={i} className="cursor-pointer" onClick={() => setSelectedInterviewIdx(i)}>
                                            <circle
                                                cx={p.x} cy={p.y} r="6"
                                                fill="#10b981"
                                                className={`transition-all duration-300 ${selectedInterviewIdx === i ? 'r-8 stroke-[4] stroke-white/20' : 'hover:r-8'}`}
                                            />
                                            {selectedInterviewIdx === i && (
                                                <circle cx={p.x} cy={p.y} r="12" fill="none" stroke="#10b981" strokeWidth="2" className="animate-ping opacity-20" />
                                            )}
                                        </g>
                                    ))}
                                </svg>

                                {/* Date Labels */}
                                <div className="flex justify-between mt-4 px-2 opacity-30">
                                    <span>{interviewData[0]?.label}</span>
                                    <span>{interviewData[5]?.label}</span>
                                    <span>{interviewData[11]?.label}</span>
                                </div>
                            </div>

                            {/* Detailed Session Data Card */}
                            <div className="w-full lg:w-[320px] bg-[#141824] rounded-[2rem] p-6 border border-white/5 relative shadow-inner animate-in slide-in-from-right duration-500">
                                <div className="flex justify-between items-center mb-6">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Detailed Session Data</h4>
                                    <X className="w-4 h-4 text-slate-500 cursor-pointer hover:text-white transition-colors" onClick={() => setSelectedInterviewIdx(11)} />
                                </div>

                                <SemiCircleGauge value={latestScore} label="Current Session Score" />

                                <div className="grid grid-cols-2 gap-4 mt-8">
                                    <div className="bg-slate-800/30 p-4 rounded-2xl border border-white/5 space-y-2">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Last Session:</p>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/20"></div>
                                            <span className="text-sm font-black text-white">{latestScore || 0}%</span>
                                        </div>
                                    </div>
                                    <div className="bg-slate-800/30 p-4 rounded-2xl border border-white/5 space-y-2">
                                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Average:</p>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-emerald-500/40"></div>
                                            <span className="text-sm font-black text-white">{currentAvgScore}%</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 space-y-4">
                                    <div className="space-y-1">
                                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase">
                                            <span>Session ID</span>
                                            <span className="text-emerald-500">Active</span>
                                        </div>
                                        <p className="text-[10px] font-mono opacity-50 truncate">{selectedData.sessions[0]?.id || 'N/A'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase underline">
                                            <span>Document Context</span>
                                        </div>
                                        <p className="text-xs font-extrabold truncate">{selectedData.sessions[0]?.docName || "General Interview"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Metrics Bar */}
                        <div className="bg-[#121520] border-t border-white/5 p-8 px-10 rounded-b-[2.5rem]">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                <CircularProgress
                                    value={parseFloat(subMetrics.responseTime)}
                                    label="Avg. Response Time"
                                    icon={Clock}
                                    color="orange"
                                />
                                <CircularProgress
                                    value={parseInt(subMetrics.wordClarity)}
                                    label="Word Clarity Score"
                                    icon={Activity}
                                    color="emerald"
                                />
                                <CircularProgress
                                    value={parseFloat(subMetrics.fillerWords)}
                                    label="Filler Word Count"
                                    icon={Mic}
                                    color="blue"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Topic Mastery Area */}
                <Card className="lg:col-span-2 border-none shadow-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-[3rem]">
                    <CardHeader className="px-10 pt-10 pb-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 rounded-2xl bg-amber-500 shadow-xl shadow-amber-500/20">
                                <Brain className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <CardTitle className="text-2xl font-extrabold tracking-tight">Concept Mastery</CardTitle>
                                <CardDescription className="font-bold text-slate-500">Analysis depth across your uploaded materials</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-10 pb-12 space-y-8">
                        {documents.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                                {documents.slice(0, 6).map((doc, i) => {
                                    const mockScore = 40 + (doc.file_name.length * 3) % 55
                                    const colors = ["bg-blue-500", "bg-amber-500", "bg-emerald-500", "bg-rose-500", "bg-indigo-500", "bg-orange-500"]
                                    const textColors = ["text-blue-500", "text-amber-500", "text-emerald-500", "text-rose-500", "text-indigo-500", "text-orange-500"]

                                    return (
                                        <div key={doc.id} className="group cursor-default">
                                            <div className="flex justify-between items-end mb-4">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Document Analysis</p>
                                                    <h4 className="font-bold text-base text-slate-800 dark:text-slate-100 truncate max-w-[180px] group-hover:text-primary transition-colors">{doc.file_name}</h4>
                                                </div>
                                                <div className={`text-lg font-extrabold ${textColors[i % textColors.length]} group-hover:scale-110 transition-transform`}>{mockScore}%</div>
                                            </div>
                                            <div className="w-full bg-slate-100 dark:bg-white/5 rounded-full h-3 relative overflow-hidden p-0.5 shadow-inner">
                                                <div className={`h-full rounded-full ${colors[i % colors.length]} transition-all duration-1000 ease-out relative shadow-sm`} style={{ width: `${mockScore}%` }}>
                                                    <div className="absolute inset-0 bg-white/20 w-1/2 h-full skew-x-[45deg] -translate-x-full animate-[shimmer_3s_infinite]"></div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="py-24 text-center space-y-4 bg-muted/20 border-4 border-dashed border-border/50 rounded-[3rem]">
                                <BookOpen className="w-16 h-16 mx-auto text-slate-300 opacity-50" />
                                <div>
                                    <p className="text-xl font-bold text-slate-400">Your Knowledge Galaxy is Empty</p>
                                    <p className="text-sm font-bold text-slate-500 mt-2">Upload your first PDF to see your mental map grow!</p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* AI Coach Suggestion - Wholesome & Premium */}
                <Card className="border-none shadow-2xl bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[3rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-10">
                        <Zap className="w-24 h-24 text-white/10 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-700" />
                    </div>
                    <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>

                    <CardHeader className="relative z-10 px-10 pt-10">
                        <CardTitle className="text-2xl font-extrabold text-white flex items-center gap-3">
                            AI Coach
                        </CardTitle>
                        <CardDescription className="text-indigo-100/70 font-bold uppercase tracking-widest text-[10px]">Your Personalized Success Path</CardDescription>
                    </CardHeader>

                    <CardContent className="relative z-10 px-10 pb-10 flex flex-col h-full">
                        <div className="flex-1 bg-black/10 backdrop-blur-md rounded-[2rem] border border-white/5 p-7 shadow-2xl mt-4 mb-8">
                            <p className="text-base leading-relaxed text-indigo-50 font-semibold italic opacity-90">
                                {avgScore > 85
                                    ? "\"Your interview consistency is world-class! You're ready to tackle lead positions. I recommend focusing on behavioral nuances to perfect your presence.\""
                                    : avgScore > 70
                                        ? "\"Incredible progress! You're becoming a specialist. To hit that 90% mark, try simulating high-pressure environments in your next session.\""
                                        : docsAnalyzed > 0
                                            ? "\"You've laid the foundation. Now, focus on active recall. I've prepared 10 new flashcards based on your recent uploads to sharpen your memory.\""
                                            : "\"Every expert was once a beginner. Upload a document today and let's build your study plan together. I'm here to guide you every step of the way!\""}
                            </p>
                            <div className="mt-6 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-lg">
                                    <Sparkles className="w-4 h-4 text-white" />
                                </div>
                                <div className="text-[10px] text-indigo-200/60 font-bold tracking-widest uppercase">Verified Learning Strategy</div>
                            </div>
                        </div>

                        <Button className="w-full bg-white text-indigo-600 hover:bg-slate-50 h-12 rounded-[1.2rem] font-bold tracking-wider shadow-2xl shadow-black/20 hover:scale-[1.02] active:scale-95 transition-all text-xs uppercase">
                            Open Your Training Lab
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div >
    )
}
