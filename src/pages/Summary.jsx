import { useState, useEffect } from "react"
import { ListTree, Sparkles, Clock, Target } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import api from "../services/api"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function Summary() {
    const [documents, setDocuments] = useState([])
    const [activeDoc, setActiveDoc] = useState(null)
    const [aiContent, setAiContent] = useState(null)
    const [isLoadingContent, setIsLoadingContent] = useState(false)

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const response = await api.get('/documents/')
                if (response.data && response.data.length > 0) {
                    setDocuments(response.data)
                    const savedDocId = localStorage.getItem('selected_document_id')
                    const matchedDoc = response.data.find(d => d.id === savedDocId)
                    setActiveDoc(matchedDoc || response.data[0])
                    localStorage.setItem('recent_documents', JSON.stringify(response.data.slice(0, 10)))
                } else {
                    setDocuments([])
                    setActiveDoc(null)
                }
            } catch (error) {
                console.error("Failed to fetch documents:", error)
                try {
                    const docs = JSON.parse(localStorage.getItem('recent_documents') || '[]')
                    if (docs.length > 0) {
                        setDocuments(docs)
                        const savedDocId = localStorage.getItem('selected_document_id')
                        const matchedDoc = docs.find(d => d.id === savedDocId)
                        setActiveDoc(matchedDoc || docs[0])
                    }
                } catch (e) {
                    console.error(e)
                }
            }
        }
        fetchDocs()
    }, [])

    useEffect(() => {
        if (!activeDoc) return;

        const fetchContent = async () => {
            setIsLoadingContent(true)
            try {
                const contentRes = await api.get(`/ai/content/${activeDoc.id}/`)
                console.log("AI CONTENT RESPONSE:", contentRes.data)
                setAiContent(contentRes.data.content)
            } catch (e) {
                console.error("Failed to fetch AI content:", e)
                setAiContent(null)
            } finally {
                setIsLoadingContent(false)
            }
        }

        fetchContent();
    }, [activeDoc])

    const handleDocumentChange = (e) => {
        const selectedId = e.target.value
        const selected = documents.find(d => d.id === selectedId)
        if (selected) {
            setActiveDoc(selected)
            localStorage.setItem('selected_document_id', selected.id)
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                        <ListTree className="w-8 h-8 text-primary" />
                        Document Summary
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">View AI-generated executive summaries of your materials.</p>
                </div>

                {documents.length > 0 && (
                    <div className="flex items-center gap-3 bg-card border shadow-sm rounded-xl p-2 sm:p-3">
                        <div className="flex shrink-0 items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                        </div>
                        <select
                            className="bg-transparent text-sm font-medium text-slate-900 dark:text-slate-200 outline-none cursor-pointer pr-4 appearance-none hover:text-black dark:hover:text-white transition-colors min-w-[150px] max-w-[200px] sm:max-w-xs truncate"
                            value={activeDoc?.id || ''}
                            onChange={handleDocumentChange}
                        >
                            {documents.map((doc) => (
                                <option key={doc.id} value={doc.id} className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-200">
                                    {doc.file_name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* AI Summary Card */}
            <Card className="border-border/50 shadow-sm bg-card/40 overflow-hidden relative">
                {/* AI Sparkle Badge */}
                <div className="absolute top-6 right-6 flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-500 text-xs font-bold rounded-full border border-blue-500/20">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI GENERATED
                </div>

                <CardHeader className="pb-4">
                    <CardTitle className="text-xl text-black dark:text-white">Executive Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 text-slate-800 dark:text-slate-300 leading-relaxed sm:text-lg">
                    {isLoadingContent ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    ) : aiContent?.summary ? (
                        <div className="mt-4">
                            {typeof aiContent.summary === 'string' ? (
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-6 mb-4 text-black dark:text-white" {...props} />,
                                        h2: ({ node, ...props }) => <h2 className="text-xl font-bold mt-5 mb-3 text-black dark:text-slate-100" {...props} />,
                                        p: ({ node, ...props }) => <p className="mb-4 text-slate-800 dark:text-slate-300" {...props} />,
                                        ul: ({ node, ...props }) => <ul className="list-disc ml-6 mb-4 space-y-1 text-slate-800 dark:text-slate-300" {...props} />,
                                        li: ({ node, ...props }) => <li {...props} />,
                                        strong: ({ node, ...props }) => <strong className="font-semibold text-black dark:text-slate-100" {...props} />,
                                    }}
                                >
                                    {aiContent.summary}
                                </ReactMarkdown>
                            ) : (
                                <div className="space-y-6 text-slate-800 dark:text-slate-300">
                                    {aiContent.summary.overview && (
                                        <p className="leading-relaxed sm:text-lg">
                                            {aiContent.summary.overview}
                                        </p>
                                    )}
                                    {aiContent.summary.key_takeaways && aiContent.summary.key_takeaways.length > 0 && (
                                        <div className="pt-4 border-t border-border/50">
                                            <h3 className="text-xl font-bold mb-4 text-black dark:text-slate-100">Key Takeaways</h3>
                                            <ul className="list-disc ml-6 space-y-2">
                                                {aiContent.summary.key_takeaways.map((point, idx) => (
                                                    <li key={idx} className="sm:text-lg text-slate-800 dark:text-slate-300">{point}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-16 opacity-60">
                            <ListTree className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>No summary has been generated for this document yet.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
