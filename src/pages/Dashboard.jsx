import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import api from "../services/api"
import {
    BookOpen,
    CheckCircle2,
    TrendingUp,
    UploadCloud,
    FileText,
    MoreVertical,
    MessageSquare,
    Layers,
    BarChart2,
    UserCircle2,
    Search,
    AlertCircle
} from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { Link } from "react-router-dom"
import PdfViewerModal from "../components/ui/PdfViewerModal"

export default function Dashboard() {
    const { user } = useAuth()

    const [recentPDFs, setRecentPDFs] = useState([])
    const [interviewHistory, setInterviewHistory] = useState([])
    const [isLoadingDocs, setIsLoadingDocs] = useState(true)
    const [isLoadingHistory, setIsLoadingHistory] = useState(true)

    // Topic Generation Modal State
    const [isTopicModalOpen, setIsTopicModalOpen] = useState(false)
    const [topicName, setTopicName] = useState("")
    const [isGeneratingTopic, setIsGeneratingTopic] = useState(false)
    const [generationProgress, setGenerationProgress] = useState(0)
    const [isGenerationComplete, setIsGenerationComplete] = useState(false)

    // PDF Viewer State
    const [viewerConfig, setViewerConfig] = useState({ isOpen: false, url: '', name: '' })

    const handleOpenViewer = (url, name) => {
        setViewerConfig({ isOpen: true, url, name })
    }

    const handleCloseViewer = () => {
        setViewerConfig({ ...viewerConfig, isOpen: false })
    }

    const fetchDocuments = async () => {
        setIsLoadingDocs(true)
        try {
            const response = await api.get('/documents/')
            setRecentPDFs(response.data)
            if (Array.isArray(response.data)) {
                localStorage.setItem('recent_documents', JSON.stringify(response.data.slice(0, 10)))
            }
        } catch (error) {
            console.error("Failed to fetch documents:", error)
        } finally {
            setIsLoadingDocs(false)
        }
    }

    const fetchInterviewHistory = async () => {
        setIsLoadingHistory(true)
        try {
            const response = await api.get('/interviews/history/')
            const historyData = response.data.history || response.data || []
            setInterviewHistory(Array.isArray(historyData) ? historyData : [])
        } catch (err) {
            console.error("Failed to fetch interview history:", err)
        } finally {
            setIsLoadingHistory(false)
        }
    }

    const handleGenerateTopic = async () => {
        if (!topicName.trim() || isGeneratingTopic) return;
        setIsGeneratingTopic(true);
        setGenerationProgress(10);
        setIsGenerationComplete(false);
        try {
            const progressInterval = setInterval(() => {
                setGenerationProgress(prev => Math.min(prev + (Math.random() * 15), 90));
            }, 800);

            await api.post('/documents/generate-topic/', { topic: topicName.trim() });

            clearInterval(progressInterval);
            setGenerationProgress(100);
            setIsGenerationComplete(true);

            setTimeout(async () => {
                await fetchDocuments();
                setIsTopicModalOpen(false);
                setTopicName("");
                setIsGeneratingTopic(false);
                setIsGenerationComplete(false);
                setGenerationProgress(0);
            }, 1500);

            return;
        } catch (error) {
            console.error("Failed to generate topic:", error);
            alert("Failed to generate topic. Please try again.");
            setIsGeneratingTopic(false);
        }
    }

    useEffect(() => {
        fetchDocuments()
        fetchInterviewHistory()
    }, [])

    // Derived Statistics
    const docsAnalyzed = recentPDFs.length
    const quizzesTaken = Math.max(0, docsAnalyzed - 2)
    const avgScore = interviewHistory.length > 0
        ? Math.round(interviewHistory.reduce((acc, curr) => acc + (curr.overall_score || curr.overall_accuracy || 0), 0) / interviewHistory.length)
        : 0;

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Good morning, {user?.username || 'Alex'}!</h1>
                    <p className="text-muted-foreground mt-2 text-sm md:text-base">
                        Do you have exams approaching this week ? Ready to study with AI Twin?
                    </p>
                </div>
                <div className="flex items-center gap-3 mt-4 md:mt-0 flex-wrap">
                    <Button
                        onClick={() => setIsTopicModalOpen(true)}
                        variant="outline"
                        className="h-11 px-6 rounded-full font-semibold shadow-sm hover:shadow-md transition-all text-sm group bg-background/50 backdrop-blur-sm border-primary/20 hover:border-primary/50"
                    >
                        <Search className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform text-primary" />
                        Search for Topic
                    </Button>
                    <Link to="/documents/upload">
                        <Button className="h-11 px-6 rounded-full font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all text-sm group">
                            <UploadCloud className="w-4 h-4 mr-2 group-hover:-translate-y-1 transition-transform" />
                            Quick Upload
                        </Button>
                    </Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6 flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Documents Analyzed</p>
                            <h3 className="text-3xl font-bold tracking-tight">
                                {isLoadingDocs ? "..." : docsAnalyzed}
                            </h3>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6 flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Quizzes Taken</p>
                            <h3 className="text-3xl font-bold tracking-tight">
                                {isLoadingDocs ? "..." : quizzesTaken}
                            </h3>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6 flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 shrink-0">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Interview Score Avg</p>
                            <h3 className="text-3xl font-bold tracking-tight text-green-500">
                                {isLoadingHistory ? "..." : `${avgScore}%`}
                            </h3>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Split Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent PDFs List */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold tracking-tight">Recent PDFs</h2>
                        <Link to="/documents" className="text-xs font-semibold text-primary hover:underline">
                            View All
                        </Link>
                    </div>

                    <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm overflow-hidden">
                        <div className="divide-y divide-border/50 min-h-[150px]">
                            {isLoadingDocs ? (
                                <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center">
                                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
                                    <p className="text-sm font-medium">Loading documents...</p>
                                </div>
                            ) : recentPDFs.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground">
                                    <FileText className="w-8 h-8 mx-auto mb-3 opacity-20" />
                                    <p className="text-sm font-medium">No documents uploaded yet.</p>
                                    <p className="text-xs mt-1">Click "Quick Upload" to get started.</p>
                                </div>
                            ) : (
                                recentPDFs.map((pdf) => (
                                    <div key={pdf.id} className="p-5 flex items-center gap-4 hover:bg-muted/30 transition-colors group cursor-pointer" onClick={() => handleOpenViewer(pdf.file_url, pdf.file_name)}>
                                        <div className="w-12 h-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-sm truncate mb-1 text-foreground group-hover:text-primary transition-colors">
                                                {pdf.file_name}
                                            </h4>
                                            <div className="flex items-center gap-3">
                                                <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden max-w-[200px]">
                                                    <div
                                                        className={`h-full bg-blue-500 rounded-full`}
                                                        style={{ width: `100%` }}
                                                    />
                                                </div>
                                                <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                                                    Uploaded {new Date(pdf.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="shrink-0 text-muted-foreground hover:text-foreground h-8 w-8 rounded-full"
                                            onClick={(e) => {
                                                e.stopPropagation(); // Prevent parent row click
                                                handleOpenViewer(pdf.file_url, pdf.file_name);
                                            }}
                                        >
                                            <MoreVertical className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold tracking-tight">Quick Actions</h2>

                    <div className="space-y-4">
                        {/* Upload Limit Card */}
                        <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm overflow-hidden relative group">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-bold text-base">Monthly Upload Limit</h3>
                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                        <UploadCloud className="w-4 h-4" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground font-medium">
                                            {user?.monthly_upload_count || 0} of {user?.upload_limit || 2} Used
                                        </span>
                                        <span className="font-bold">
                                            {Math.round(((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) * 100)}%
                                        </span>
                                    </div>
                                    <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ease-out ${((user?.monthly_upload_count || 0) >= (user?.upload_limit || 2))
                                                    ? 'bg-destructive'
                                                    : (((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) >= 0.8)
                                                        ? 'bg-orange-500'
                                                        : 'bg-primary'
                                                }`}
                                            style={{ width: `${Math.min(((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) * 100, 100)}%` }}
                                        />
                                    </div>
                                    {((user?.monthly_upload_count || 0) >= (user?.upload_limit || 2)) && (
                                        <p className="text-xs text-destructive font-medium mt-2 flex items-center gap-1.5 animate-in slide-in-from-top-1">
                                            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Monthly limit reached. Upgrade for more.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Primary Action Card */}
                        <Link to="/interviews" className="block">
                            <Card className="border-transparent shadow-md bg-blue-600 hover:bg-blue-700 transition-colors cursor-pointer text-white overflow-hidden relative group">
                                {/* Decorative abstract shapes */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/3 group-hover:scale-110 transition-transform duration-500"></div>
                                <div className="absolute bottom-0 right-10 w-16 h-16 bg-white opacity-10 rounded-full translate-y-1/2 group-hover:scale-150 transition-transform duration-500 delay-75"></div>

                                <CardContent className="p-6 relative z-10">
                                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-4 backdrop-blur-sm">
                                        <UserCircle2 className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="font-bold text-lg mb-1">Start AI Interview</h3>
                                    <p className="text-blue-100 text-sm leading-relaxed">
                                        Practice with our real-time AI interviewer.
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>

                        {/* Secondary Action 1 */}
                        <Link to="/flashcards" className="block">
                            <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm hover:shadow-md hover:border-orange-500/30 transition-all cursor-pointer group">
                                <CardContent className="p-6">
                                    <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center mb-3 text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                                        <Layers className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-bold text-base mb-1">Generate Flashcards</h3>
                                    <p className="text-muted-foreground text-xs leading-relaxed">
                                        Convert your PDFs into study cards instantly.
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>

                        {/* Secondary Action 2 */}
                        <Link to="/analytics" className="block">
                            <Card className="border-border/50 shadow-sm bg-card/40 backdrop-blur-sm hover:shadow-md hover:border-emerald-500/30 transition-all cursor-pointer group">
                                <CardContent className="p-6">
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                        <BarChart2 className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-bold text-base mb-1">View Analytics Charts</h3>
                                    <p className="text-muted-foreground text-xs leading-relaxed">
                                        Deep dive into your learning performance.
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Generate Topic Modal */}
            {isTopicModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-background/80 animate-in fade-in duration-200"
                        onClick={() => !isGeneratingTopic && setIsTopicModalOpen(false)}
                    />

                    {/* Modal Content */}
                    <div className="bg-card relative z-10 w-full max-w-lg p-6 sm:p-8 rounded-3xl shadow-2xl border border-border/50 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
                        <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6 ring-8 ring-background">
                            <Search className="w-7 h-7" />
                        </div>

                        <h3 className="text-2xl font-bold tracking-tight mb-2 text-foreground">Explore a New Topic</h3>
                        <p className="text-sm text-muted-foreground mb-8 leading-relaxed max-w-sm">
                            Tell us what you want to learn. Our AI will instantly research, summarize, and generate study materials.
                        </p>

                        <div className="space-y-4 mb-8">
                            {!isGeneratingTopic && !isGenerationComplete ? (
                                <div className="relative">
                                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 block">Topic / Subject Name</label>
                                    <input
                                        type="text"
                                        className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all shadow-inner text-foreground placeholder:text-muted-foreground/40"
                                        placeholder="e.g. JavaScript Promises and Async/Await"
                                        value={topicName}
                                        onChange={e => setTopicName(e.target.value)}
                                        disabled={isGeneratingTopic}
                                        autoFocus
                                        onKeyDown={e => {
                                            if (e.key === 'Enter') handleGenerateTopic()
                                        }}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-6 py-4 animate-in fade-in zoom-in-95 duration-300">
                                    {isGenerationComplete ? (
                                        <div className="flex flex-col items-center justify-center text-center space-y-4">
                                            <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center -mb-2">
                                                <CheckCircle2 className="w-8 h-8" />
                                            </div>
                                            <h4 className="text-lg font-bold text-slate-200">Topic Generated Successfully!</h4>
                                            <p className="text-sm text-slate-400">Your AI-generated course materials are ready.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="flex justify-between text-sm text-slate-300 font-medium">
                                                <span>Researching & Compiling...</span>
                                                <span>{Math.round(generationProgress)}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary rounded-full transition-all duration-300 ease-out flex relative"
                                                    style={{ width: `${generationProgress}%` }}
                                                >
                                                    <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite] -skew-x-12"></div>
                                                </div>
                                            </div>
                                            <p className="text-xs text-slate-500 text-center animate-pulse">This might take a moment. Please wait.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
                            <Button
                                variant="ghost"
                                onClick={() => setIsTopicModalOpen(false)}
                                disabled={isGeneratingTopic || isGenerationComplete}
                                className="rounded-full px-6 font-semibold hidden sm:flex"
                            >
                                Cancel
                            </Button>
                            {!isGenerationComplete && (
                                <Button
                                    onClick={handleGenerateTopic}
                                    disabled={!topicName.trim() || isGeneratingTopic || isGenerationComplete}
                                    className="rounded-full px-6 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-semibold relative overflow-hidden h-12 w-full sm:w-auto text-sm"
                                >
                                    {isGeneratingTopic ? (
                                        <span className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Generating...
                                        </span>
                                    ) : (
                                        "Generate & Study"
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* PDF Viewer Modal */}
            <PdfViewerModal
                isOpen={viewerConfig.isOpen}
                onClose={handleCloseViewer}
                pdfUrl={viewerConfig.url}
                pdfName={viewerConfig.name}
            />
        </div>
    )
}
