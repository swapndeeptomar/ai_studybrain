import { useState, useEffect } from "react"
import { Brain, Network, Compass, FileEdit, Zap, Layers } from "lucide-react"
import api from "../services/api"

export default function Flashcards() {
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

    let cardData = []
    if (aiContent?.flashcards) {
        cardData = Array.isArray(aiContent.flashcards) ? aiContent.flashcards : (aiContent.flashcards.cards || [])
    }

    const ICONS = [Brain, Network, Compass, FileEdit, Zap]
    const BG_COLORS = ["bg-indigo-600", "bg-slate-900", "bg-violet-800", "bg-slate-800", "bg-blue-600"]
    const GRADIENTS = [
        "from-blue-600 to-indigo-600",
        "from-slate-800 to-slate-900",
        "from-indigo-600 to-violet-800",
        "from-slate-700 to-slate-800",
        "from-blue-500 to-blue-700"
    ]

    const mockFlashcards = [
        {
            id: 1,
            title: "What is RAG?",
            answer: "Retrieval-Augmented Generation (RAG) is a technique that connects an LLM to external data sources to improve response accuracy."
        },
        {
            id: 2,
            title: "Neural Networks",
            answer: "Computing systems inspired by biological neural networks, consisting of layers of interconnected nodes calculating non-linear equations."
        },
        {
            id: 3,
            title: "Transformers",
            answer: "A deep learning architecture introduced in 'Attention Is All You Need' that relies entirely on self-attention mechanisms to compute representations."
        },
        {
            id: 4,
            title: "Prompt Engineering",
            answer: "The art of formatting instructions so that an AI model can produce optimal outputs for a given task."
        }
    ]

    // If we're fully loaded and have no data, fallback to mock to show something, or maybe just render missing.
    // Given it's an educational app, falling back to mock when developing is fine, but production should show "Not ready".
    // Let's show "Not ready" state nicely.
    const displayCards = cardData.length > 0 ? cardData : []

    return (
        <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between gap-6 sm:gap-4 items-start sm:items-center">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2">3D Flashcards</h1>
                </div>

                {documents.length > 0 && (
                    <div className="flex items-center gap-3 bg-card border shadow-sm rounded-xl p-2 sm:p-3 shrink-0 self-start sm:self-auto w-full sm:w-auto">
                        <div className="flex shrink-0 items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                        </div>
                        <select
                            className="bg-transparent text-sm font-medium text-slate-200 outline-none cursor-pointer pr-4 appearance-none hover:text-white transition-colors w-full min-w-[150px] max-w-[200px] sm:max-w-xs truncate"
                            value={activeDoc?.id || ''}
                            onChange={handleDocumentChange}
                        >
                            {documents.map((doc) => (
                                <option key={doc.id} value={doc.id} className="bg-slate-900 text-slate-200">
                                    {doc.file_name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {/* Content State */}
            {isLoadingContent ? (
                <div className="flex flex-col justify-center items-center py-32 space-y-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-muted-foreground animate-pulse font-medium">Preparing your flashcards...</p>
                </div>
            ) : displayCards.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayCards.map((card, idx) => {
                        const Icon = ICONS[idx % ICONS.length]
                        const bg = BG_COLORS[idx % BG_COLORS.length]
                        const gradient = GRADIENTS[idx % GRADIENTS.length]

                        return (
                            <div key={idx} className="group [perspective:1500px] w-full h-[400px]">
                                {/* Inner container for 3D flip effect */}
                                <div className="relative w-full h-full transition-all duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] cursor-pointer">

                                    {/* Card Front */}
                                    <div className={`absolute inset-0 [backface-visibility:hidden] ${bg} bg-gradient-to-br ${gradient} rounded-[2.5rem] p-8 sm:p-10 flex flex-col items-center justify-between border border-white/10 shadow-2xl overflow-hidden`}>
                                        {/* Decorative pattern */}
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-2xl" />

                                        <div className="w-20 h-20 shrink-0 rounded-2xl bg-white/15 flex items-center justify-center text-white backdrop-blur-md shadow-xl border border-white/20 mb-6 group-hover:scale-110 transition-transform duration-500">
                                            <Icon className="w-10 h-10" />
                                        </div>

                                        <div className="flex-1 flex flex-col justify-center items-center w-full px-2">
                                            <h3 className="text-xl sm:text-2xl font-black text-white text-center leading-tight tracking-tight drop-shadow-sm">
                                                {card.title || card.question || card.front}
                                            </h3>
                                        </div>

                                        <div className="mt-8 w-full flex justify-center">
                                            <div className="px-5 py-2 bg-black/30 rounded-full text-[10px] uppercase tracking-widest font-black text-white/90 border border-white/10 backdrop-blur-xl shadow-lg group-hover:bg-primary transition-colors duration-300">
                                                Tap to Reveal
                                            </div>
                                        </div>
                                    </div>

                                    {/* Card Back */}
                                    <div className={`absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] bg-slate-900 rounded-[2.5rem] p-10 flex flex-col items-center justify-center border-2 border-primary/30 shadow-2xl relative overflow-hidden group-hover:shadow-primary/20 transition-shadow duration-500`}>
                                        {/* Subtle background icon */}
                                        <Icon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 text-primary/5 -rotate-12 pointer-events-none" />

                                        <div className="w-full h-full overflow-y-auto custom-scrollbar relative z-10 flex flex-col items-center justify-center">
                                            <p className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed text-center px-2">
                                                {card.answer || card.back}
                                            </p>
                                        </div>

                                        <div className="absolute bottom-6 text-[10px] font-black uppercase tracking-[0.2em] text-primary/40">
                                            Answer Key
                                        </div>
                                    </div>

                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : (
                <div className="text-center py-20 opacity-60">
                    <Layers className="w-16 h-16 mx-auto mb-6 opacity-50" />
                    <h3 className="text-xl font-bold mb-2">No Flashcards Generated</h3>
                    <p className="max-w-md mx-auto">There are no flashcards available for this document yet. They might be still generating, or haven't been requested.</p>
                </div>
            )}
        </div>
    )
}
