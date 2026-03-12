import { useState, useCallback, useRef, useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import {
    UploadCloud,
    FileText,
    Loader2,
    CheckCircle2,
    Share2,
    Download,
    ZoomIn,
    ZoomOut,
    ChevronLeft,
    ChevronRight,
    Hand,
    MousePointer2,
    Sparkles,
    MoreVertical,
    AlertCircle
} from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import api from "../services/api"
import PdfViewerModal from "../components/ui/PdfViewerModal"

export default function Documents() {
    const { user, fetchUser } = useAuth()
    // Check if we came here directly to upload
    const location = useLocation()
    const navigate = useNavigate()
    const isUploadRoute = location.pathname.includes('/upload')

    const [dragActive, setDragActive] = useState(false)
    const [file, setFile] = useState(null)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [successMessage, setSuccessMessage] = useState(null)
    const [analyzedDoc, setAnalyzedDoc] = useState(null)
    const [error, setError] = useState(null)
    const [recentPDFs, setRecentPDFs] = useState([])
    const [isGenerating, setIsGenerating] = useState(false)
    const [showPostUploadAction, setShowPostUploadAction] = useState(false)
    const [uploadedDocumentId, setUploadedDocumentId] = useState(null)

    // PDF Viewer State
    const [viewerConfig, setViewerConfig] = useState({ isOpen: false, url: '', name: '' })

    const handleOpenViewer = (url, name) => {
        setViewerConfig({ isOpen: true, url, name })
    }

    const handleCloseViewer = () => {
        setViewerConfig({ ...viewerConfig, isOpen: false })
    }

    const inputRef = useRef(null)

    useEffect(() => {
        const fetchDocuments = async () => {
            try {
                const response = await api.get('/documents/')
                setRecentPDFs(response.data)

                if (Array.isArray(response.data)) {
                    localStorage.setItem('recent_documents', JSON.stringify(response.data.slice(0, 10)))
                }
            } catch (error) {
                console.error("Failed to fetch documents:", error)
                try {
                    const cachedDocs = JSON.parse(localStorage.getItem('recent_documents') || '[]')
                    setRecentPDFs(cachedDocs)
                } catch (parseError) {
                    setRecentPDFs([])
                }
            }
        }
        fetchDocuments()
    }, [])

    // Handlers for Drag & Drop
    const handleDrag = useCallback((e) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true)
        } else if (e.type === "dragleave") {
            setDragActive(false)
        }
    }, [])

    const handleDrop = useCallback((e) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const selectedFile = e.dataTransfer.files[0]
            if (selectedFile.type === "application/pdf") {
                handleFileSelection(selectedFile)
            } else {
                setError("Please upload a valid PDF file.")
            }
        }
    }, [])

    const handleChange = (e) => {
        e.preventDefault()
        if (e.target.files && e.target.files[0]) {
            handleFileSelection(e.target.files[0])
        }
    }

    const handleFileSelection = (selectedFile) => {
        if ((user?.monthly_upload_count || 0) >= (user?.upload_limit || 2)) {
            setError("Monthly limit reached. Upgrade for more.")
            return;
        }
        setFile(selectedFile)
        setError(null)
        uploadToBackend(selectedFile)
    }

    const uploadToBackend = async (selectedFile) => {
        setIsUploading(true)
        setUploadProgress(0)

        // Constant smooth progress simulation
        const progressInterval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 95) return 95;
                return prev + 1;
            })
        }, 100)

        const formData = new FormData()
        formData.append("file", selectedFile)

        try {
            const response = await api.post('/documents/upload/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            // Update local state and localStorage cache for immediate feedback
            const newDoc = response.data.document || response.data || {
                id: Date.now().toString(),
                file_name: selectedFile.name,
                created_at: new Date().toISOString()
            }

            setRecentPDFs(prev => [newDoc, ...prev])

            const existingDocs = JSON.parse(localStorage.getItem('recent_documents') || '[]')
            // Add to beginning of array
            localStorage.setItem('recent_documents', JSON.stringify([newDoc, ...existingDocs].slice(0, 10)))

            clearInterval(progressInterval)
            setUploadProgress(100)
            setSuccessMessage("Document uploaded successfully!")
            setUploadedDocumentId(newDoc.id)

            // Refresh user data (limits/credits) after successful upload
            fetchUser();

            // Wait a moment to show 100% progress before showing choices
            setTimeout(() => {
                setShowPostUploadAction(true)
            }, 800)

        } catch (err) {
            clearInterval(progressInterval)
            console.error("Upload error", err)
            setError(err.response?.data?.message || err.message || "Failed to upload document.")
            setIsUploading(false)
            setFile(null)
        }
    }

    const handleGenerateContent = async () => {
        if (!uploadedDocumentId) return

        setIsGenerating(true)
        setError(null)

        try {
            await api.post('/ai/generate/', {
                document_id: uploadedDocumentId,
                content_type: "summary"
            })

            // Refresh user data (limits/credits) after successful generation
            fetchUser();

            setSuccessMessage("AI Content Generated Successfully!")
            setTimeout(() => {
                navigate('/dashboard')
            }, 1500)
        } catch (err) {
            console.error("Generation error", err)
            setError(err.response?.data?.message || err.message || "Failed to generate AI content.")
            setIsGenerating(false)
        }
    }

    const handleUploadOnly = () => {
        navigate('/dashboard')
    }

    // --- Render Upload State ---
    if (!analyzedDoc) {
        return (
            <div className="h-full w-full flex flex-col p-7 animate-in fade-in py-2 duration-700 overflow-y-auto custom-scrollbar">
                <div className="max-w-5xl mx-auto w-full space-y-12">
                    {/* Header */}
                    <div className="space-y-3 text-center mb-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-2">
                            <Sparkles className="w-3 h-3" /> Digital Library
                        </div>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Knowledge Hub</h1>
                        <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
                            Upload your study materials to instantly activate your AI Twin. We supports PDF textbooks, research papers, and lecture notes.
                        </p>
                    </div>

                    {/* Upload Section */}
                    <div className="space-y-6">
                        {/* Upload Limit Progress Bar */}
                        <div className="max-w-xl mx-auto space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground font-medium">
                                    {user?.monthly_upload_count || 0} of {user?.upload_limit || 2} Uploads Used This Month
                                </span>
                                <span className="font-bold">
                                    {Math.round(((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) * 100)}%
                                </span>
                            </div>
                            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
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
                        </div>

                        <div className="relative group">
                            {/* Decorative background glow */}
                            <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-blue-500/20 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>

                            <Card className={`relative border-2 border-dashed transition-all duration-500 rounded-[2rem] overflow-hidden ${dragActive
                                ? 'border-primary bg-primary/5 scale-[0.99] shadow-inner'
                                : 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl hover:border-primary/40'
                                }`}>
                                <form id="form-file-upload" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}>
                                    <input ref={inputRef} type="file" id="input-file-upload" multiple={false} accept=".pdf" onChange={handleChange} className="hidden" />
                                    <label id="label-file-upload" htmlFor="input-file-upload" className="flex flex-col items-center justify-center min-h-[350px] cursor-pointer p-10 relative">

                                        {successMessage && !showPostUploadAction ? (
                                            <div className="flex flex-col items-center justify-center space-y-6 text-center animate-in zoom-in-95 duration-500">
                                                <div className="w-24 h-24 rounded-3xl bg-green-500/10 flex items-center justify-center text-green-500 shadow-xl shadow-green-500/10 rotate-3">
                                                    <CheckCircle2 className="w-12 h-12 -rotate-3" />
                                                </div>
                                                <div className="space-y-2">
                                                    <h3 className="font-black text-2xl text-slate-900 dark:text-white">{successMessage}</h3>
                                                    <p className="text-slate-500 font-medium">Processing your data...</p>
                                                </div>
                                            </div>
                                        ) : showPostUploadAction ? (
                                            <div className="flex flex-col items-center justify-center space-y-8 text-center animate-in fade-in zoom-in-95 duration-500 w-full max-w-md">
                                                <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary shadow-xl shadow-primary/10">
                                                    {isGenerating ? <Loader2 className="w-10 h-10 animate-spin" /> : <Sparkles className="w-10 h-10" />}
                                                </div>

                                                <div className="space-y-2">
                                                    <h3 className="font-black text-2xl text-slate-900 dark:text-white">
                                                        {isGenerating ? "Synthesizing Knowledge..." : "Document Ready!"}
                                                    </h3>
                                                    <p className="text-slate-500 font-medium">
                                                        {isGenerating
                                                            ? "Our AI is analyzing your document to generate summaries, notes, and flashcards."
                                                            : "Would you like to generate AI study materials now?"}
                                                    </p>
                                                </div>

                                                {!isGenerating && (
                                                    <div className="flex flex-col sm:flex-row gap-4 w-full pt-2">
                                                        <Button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleGenerateContent();
                                                            }}
                                                            className="flex-1 rounded-2xl h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-lg shadow-indigo-600/20 gap-2 border-0"
                                                        >
                                                            <Sparkles className="w-5 h-5 text-white" /> <span className="text-white">Generate Content</span>
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleUploadOnly();
                                                            }}
                                                            className="flex-1 rounded-2xl h-14 border-slate-200 dark:border-slate-800 font-black"
                                                        >
                                                            Upload Only
                                                        </Button>
                                                    </div>
                                                )}

                                                {isGenerating && (
                                                    <div className="w-full space-y-4">
                                                        <div className="flex gap-1 justify-center">
                                                            <div className="w-2 h-2 rounded-full bg-primary animate-bounce"></div>
                                                            <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.2s]"></div>
                                                            <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.4s]"></div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : isUploading ? (
                                            <div className="flex flex-col items-center justify-center space-y-8 w-full max-w-md animate-in fade-in duration-500">
                                                <div className="relative w-28 h-28 flex items-center justify-center">
                                                    <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
                                                    <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                                                        <circle
                                                            className="text-primary transition-all duration-500 ease-out"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                            strokeDasharray="301.59"
                                                            strokeDashoffset={301.59 - (301.59 * uploadProgress) / 100}
                                                            fill="transparent"
                                                            r="48"
                                                            cx="50"
                                                            cy="50"
                                                        />
                                                    </svg>
                                                    <FileText className="w-10 h-10 text-primary animate-pulse" />
                                                </div>

                                                <div className="text-center space-y-3 w-full">
                                                    <div className="flex justify-between items-end mb-1">
                                                        <h3 className="font-black text-xl text-slate-900 dark:text-white">Analyzing Document</h3>
                                                        <span className="text-primary font-black text-sm">{uploadProgress}%</span>
                                                    </div>
                                                    <p className="text-sm text-slate-500 font-medium">Converting PDF to Intelligent Knowledge...</p>
                                                    <div className="flex gap-1 justify-center mt-4">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"></div>
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.2s]"></div>
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.4s]"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : ((user?.monthly_upload_count || 0) >= (user?.upload_limit || 2)) ? (
                                            <div className="flex flex-col items-center justify-center space-y-6 text-center text-destructive">
                                                <div className="w-24 h-24 rounded-[2rem] bg-destructive/10 flex items-center justify-center">
                                                    <AlertCircle className="w-12 h-12" />
                                                </div>
                                                <div className="space-y-3">
                                                    <h3 className="font-black text-2xl">Monthly Limit Reached</h3>
                                                    <p className="font-medium max-w-xs mx-auto">
                                                        You have reached your limit of {user?.upload_limit || 2} documents this month. Upgrade your plan to unlock more uploads.
                                                    </p>
                                                </div>
                                                <Button
                                                    variant="destructive"
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        navigate('/settings') // Assuming upgrades are in settings
                                                    }}
                                                    className="mt-4 rounded-full px-8"
                                                >
                                                    View Subscription Plans
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center space-y-6 group/upload">
                                                <div className="w-24 h-24 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary group-hover/upload:scale-110 group-hover/upload:rotate-6 transition-all duration-500 shadow-lg shadow-primary/5 border border-primary/10">
                                                    <UploadCloud className="w-12 h-12" />
                                                </div>
                                                <div className="space-y-3 text-center">
                                                    <h3 className="font-black text-2xl text-slate-900 dark:text-white">
                                                        Drop your <span className="text-primary underline decoration-4 underline-offset-4">Academic PDF</span>
                                                    </h3>
                                                    <p className="text-slate-500 dark:text-slate-400 font-medium max-w-xs mx-auto">
                                                        Drag and drop anywhere, or click to browse your local files.
                                                    </p>
                                                </div>
                                                <div className="pt-4 flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Max 50MB</span>
                                                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> OCR-Ready</span>
                                                </div>
                                            </div>
                                        )}
                                    </label>
                                </form>
                            </Card>
                        </div>
                    </div>

                    {error && (
                        <div className="p-5 rounded-2xl bg-destructive/10 text-destructive text-sm font-bold border border-destructive/20 flex items-center gap-3 animate-in slide-in-from-top-2">
                            <div className="w-8 h-8 rounded-lg bg-destructive text-white flex items-center justify-center shrink-0">!</div>
                            {error}
                        </div>
                    )}

                    {/* Recent Documents Component */}
                    {recentPDFs.length > 0 && !isUploading && (
                        <div className="text-left pt-6 w-full space-y-6">
                            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Active Library</h2>
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Manage your digital assets</p>
                                    </div>
                                </div>
                                <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">
                                    {recentPDFs.length} Documents
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                                {recentPDFs.map((pdf) => (
                                    <div key={pdf.id} className="relative group">
                                        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-blue-500 rounded-3xl blur opacity-0 group-hover:opacity-10 transition duration-500"></div>
                                        <Card
                                            className="relative border-slate-200 dark:border-slate-800 shadow-sm bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 transition-all group cursor-pointer overflow-hidden rounded-3xl"
                                            onClick={() => handleOpenViewer(pdf.file_url, pdf.file_name)}
                                        >
                                            <CardContent className="p-6">
                                                <div className="flex items-start justify-between mb-6">
                                                    <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                                        <FileText className="w-7 h-7" />
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-10 w-10 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleOpenViewer(pdf.file_url, pdf.file_name);
                                                        }}
                                                    >
                                                        <MoreVertical className="w-5 h-5" />
                                                    </Button>
                                                </div>

                                                <div className="space-y-4">
                                                    <div className="min-h-[3rem]">
                                                        <h4 className="font-black text-base text-slate-900 dark:text-white group-hover:text-primary transition-colors line-clamp-2">
                                                            {pdf.file_name}
                                                        </h4>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800/50">
                                                        <div className="flex items-center gap-1.5">
                                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Analyzed</span>
                                                        </div>
                                                        <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">
                                                            {new Date(pdf.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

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

    // --- Render Viewer / Analysis State ---
    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col -m-6 md:-m-8 animate-in fade-in duration-700">
            {/* Toolbar */}
            <div className="h-14 border-b bg-background flex items-center justify-between px-6 shrink-0 z-10">
                <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <span className="hover:text-foreground cursor-pointer">Workspace</span>
                    <span className="mx-2">/</span>
                    <span className="font-bold text-foreground truncate max-w-[200px] md:max-w-md">
                        {analyzedDoc.file_name || "Strategic_Review.pdf"}
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><Share2 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><Download className="w-4 h-4" /></Button>
                    </div>
                    <Button size="sm" className="h-8 rounded-full bg-blue-600 hover:bg-blue-700 font-semibold shadow-md shadow-blue-600/20 px-4 transition-all">
                        <Sparkles className="w-3.5 h-3.5 mr-1.5 fill-current" />
                        Run Analysis
                    </Button>
                </div>
            </div>

            {/* Split View */}
            <div className="flex-1 flex overflow-hidden bg-muted/20">

                {/* Main PDF Viewer Area Mockup */}
                <div className="flex-1 flex flex-col relative overflow-hidden">
                    {/* PDF Controls */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-background/80 backdrop-blur-md shadow-sm border rounded-lg px-2 py-1.5 z-20">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-muted"><ZoomOut className="w-3.5 h-3.5" /></Button>
                        <span className="text-xs font-semibold px-2 w-12 text-center">125%</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-muted"><ZoomIn className="w-3.5 h-3.5" /></Button>

                        <div className="w-px h-4 bg-border mx-1"></div>

                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-muted"><ChevronLeft className="w-3.5 h-3.5" /></Button>
                        <span className="text-xs font-medium px-2"><span className="border rounded px-1.5 py-0.5">12</span> <span className="text-muted-foreground">/ 48</span></span>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-muted"><ChevronRight className="w-3.5 h-3.5" /></Button>

                        <div className="w-px h-4 bg-border mx-1"></div>

                        <Button variant="ghost" size="icon" className="h-7 w-7 text-foreground bg-muted"><Hand className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-primary bg-primary/10"><MousePointer2 className="w-3.5 h-3.5 fill-current" /></Button>
                    </div>

                    {/* The PDF Page Itself (Visual Mockup) */}
                    <div className="flex-1 overflow-auto p-4 md:p-8 flex justify-center pb-24">
                        <Card className="w-full max-w-3xl min-h-[800px] bg-white border-0 shadow-lg rounded-sm p-12 overflow-hidden relative">
                            {/* Fake Text Lines */}
                            <div className="space-y-4 opacity-30">
                                <div className="h-4 bg-slate-300 rounded w-3/4 mb-8"></div>
                                <div className="h-2 bg-slate-300 rounded w-full"></div>
                                <div className="h-2 bg-slate-300 rounded w-full"></div>
                                <div className="h-2 bg-slate-300 rounded w-5/6"></div>
                            </div>

                            {/* Fake Image Block */}
                            <div className="w-full h-48 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center my-10 bg-slate-50">
                                <FileText className="w-8 h-8 text-slate-300" />
                            </div>

                            {/* Fake Text Lines */}
                            <div className="space-y-4 opacity-30">
                                <div className="h-2 bg-slate-300 rounded w-full"></div>
                                <div className="h-2 bg-slate-300 rounded w-full"></div>
                                <div className="h-2 bg-slate-300 rounded w-4/6"></div>
                            </div>

                            {/* Highlighted Block Mockup */}
                            <div className="mt-12 bg-primary/5 border-l-4 border-primary p-4 rounded-r-lg">
                                <div className="h-2.5 bg-primary/30 rounded w-1/2 mb-3"></div>
                                <div className="h-2.5 bg-primary/30 rounded w-full"></div>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Right Sidebar - AI Insights */}
                <div className="w-80 border-l bg-background shrink-0 flex flex-col overflow-y-auto hidden lg:flex">
                    <div className="p-5 border-b sticky top-0 bg-background/95 backdrop-blur z-10 flex items-center gap-3">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        <h3 className="font-bold tracking-tight text-sm">AI INSIGHTS</h3>
                        <span className="ml-auto text-[10px] font-bold uppercase tracking-wider bg-muted px-2 py-0.5 rounded-sm">Summary</span>
                    </div>

                    <div className="p-5 space-y-8">

                        {/* Executive Summary */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Executive Summary</h4>
                            <div className="space-y-4">
                                <div className="flex gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-1.5"></div>
                                    <p className="text-sm font-medium leading-relaxed">
                                        The document outlines a three-phase transition towards <strong className="text-foreground">Automated Resource Allocation</strong> by Q4.
                                    </p>
                                </div>
                                <div className="flex gap-2 flex-wrap mt-3 text-xs font-medium">
                                    <span className="bg-muted px-2 py-1 rounded text-muted-foreground">#Growth</span>
                                    <span className="bg-muted px-2 py-1 rounded text-muted-foreground">#RiskAnalysis</span>
                                </div>
                            </div>
                        </div>

                        {/* Subject Mastery Mock Chart */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Subject Mastery</h4>
                            <div className="aspect-square bg-muted/20 border border-muted rounded-xl flex items-center justify-center p-6 relative">
                                {/* SVG Mocking a Radar Chart */}
                                <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                                    <polygon points="50,10 90,40 75,90 25,90 10,40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-muted" />
                                    <polygon points="50,30 70,45 60,70 40,70 30,45" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-muted" />
                                    <line x1="50" y1="50" x2="50" y2="10" stroke="currentColor" strokeWidth="0.5" className="text-muted" />
                                    <line x1="50" y1="50" x2="90" y2="40" stroke="currentColor" strokeWidth="0.5" className="text-muted" />
                                    <line x1="50" y1="50" x2="75" y2="90" stroke="currentColor" strokeWidth="0.5" className="text-muted" />
                                    <line x1="50" y1="50" x2="25" y2="90" stroke="currentColor" strokeWidth="0.5" className="text-muted" />
                                    <line x1="50" y1="50" x2="10" y2="40" stroke="currentColor" strokeWidth="0.5" className="text-muted" />

                                    {/* Data Polygon */}
                                    <polygon points="50,20 80,45 65,80 35,70 15,35" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.5" className="text-blue-500" />

                                    {/* Labels */}
                                    <text x="50" y="5" fontSize="4" fill="currentColor" textAnchor="middle" className="text-muted-foreground font-bold">Tech</text>
                                    <text x="95" y="42" fontSize="4" fill="currentColor" className="text-muted-foreground font-bold">Biz</text>
                                    <text x="75" y="96" fontSize="4" fill="currentColor" textAnchor="start" className="text-muted-foreground font-bold">Market</text>
                                    <text x="25" y="96" fontSize="4" fill="currentColor" textAnchor="end" className="text-muted-foreground font-bold">Law</text>
                                    <text x="5" y="42" fontSize="4" fill="currentColor" textAnchor="end" className="text-muted-foreground font-bold">Risk</text>
                                </svg>
                            </div>
                        </div>

                        {/* Topic Frequency Mock Bar Chart */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Topic Frequency</h4>
                            <div className="h-32 flex items-end justify-between px-2 gap-2">
                                {/* Simulated Bars */}
                                <div className="w-1/5 bg-blue-500/20 rounded-t-sm h-[40%] text-center relative group">
                                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-muted-foreground">Pg1</span>
                                </div>
                                <div className="w-1/5 bg-blue-500/40 rounded-t-sm h-[70%]"></div>
                                <div className="w-1/5 bg-blue-500 border border-blue-400 rounded-t-sm h-[90%] relative">
                                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] px-2 py-0.5 rounded shadow whitespace-nowrap hidden group-hover:block">Peak</div>
                                </div>
                                <div className="w-1/5 bg-blue-500/30 rounded-t-sm h-[50%]"></div>
                                <div className="w-1/5 bg-blue-500/10 rounded-t-sm h-[20%] text-center relative">
                                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-muted-foreground">Pg24</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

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
