import React, { useState, useEffect, useRef } from "react"
import { MessageSquare, Send, Bot, User, Loader2 } from "lucide-react"
import api from "../services/api"
import { useAuth } from "../context/AuthContext"
import { Button } from "../components/ui/button"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function Chat() {
    const { fetchUser } = useAuth()
    const [documents, setDocuments] = useState([])
    const [activeDoc, setActiveDoc] = useState(null)
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState("")
    const [isGenerating, setIsGenerating] = useState(false)
    const chatEndRef = useRef(null)
    const chatContainerRef = useRef(null)

    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, isGenerating])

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

    // Fetch chat history when document changes
    useEffect(() => {
        if (!activeDoc) {
            setMessages([])
            return
        }

        const fetchHistory = async () => {
            try {
                const response = await api.get(`/ai/chat/history/${activeDoc.id}/`)
                if (response.data && Array.isArray(response.data)) {
                    setMessages(response.data)
                } else {
                    setMessages([])
                }
            } catch (error) {
                console.error("Failed to fetch chat history:", error)
                setMessages([])
            }
        }

        fetchHistory()
    }, [activeDoc])

    const handleDocumentChange = (e) => {
        const selectedId = e.target.value
        const selected = documents.find(d => d.id === selectedId)
        if (selected) {
            setActiveDoc(selected)
            localStorage.setItem('selected_document_id', selected.id)
        }
    }

    const handleSendMessage = async (e) => {
        e.preventDefault()
        if (!input.trim() || !activeDoc || isGenerating) return

        const userMsg = input.trim()
        setInput("")
        setMessages(prev => [...prev, { role: 'user', content: userMsg }])
        setIsGenerating(true)

        try {
            const response = await api.post('/ai/chat/', {
                document_id: activeDoc.id,
                question: userMsg
            })

            if (response.data && response.data.answer) {
                setMessages(prev => [...prev, { role: 'ai', content: response.data.answer }])
                // Refresh user data (credits) after successful message
                fetchUser()
            } else {
                setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I couldn't generate an answer." }])
            }
        } catch (error) {
            console.error("Chat error:", error)
            setMessages(prev => [...prev, { role: 'ai', content: "Sorry, there was an error communicating with the AI. Please try again." }])
        } finally {
            setIsGenerating(false)
        }
    }

    const suggestions = [
        "Summarize the main points",
        "Explain the key concepts",
        "Generate 5 quiz questions",
        "What are the action items?"
    ]

    return (
        <div className="max-w-5xl mx-auto h-[calc(100vh-8rem)] flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 shrink-0">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                            <MessageSquare className="w-6 h-6" />
                        </div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                            Intelligent Chat
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium pl-1">Extract wisdom from your PDF documents instantly.</p>
                </div>

                {documents.length > 0 && (
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-blue-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                        <div className="relative flex items-center gap-3 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-xl rounded-2xl p-2.5 pl-5 ring-1 ring-black/5 dark:ring-white/5 transition-all">
                            <div className="flex shrink-0 items-center justify-center w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                            <select
                                className="bg-transparent text-sm font-black text-slate-800 dark:text-slate-100 outline-none cursor-pointer pr-10 appearance-none hover:text-primary transition-colors min-w-[140px] max-w-[220px] truncate"
                                value={activeDoc?.id || ''}
                                onChange={handleDocumentChange}
                            >
                                {documents.map((doc) => (
                                    <option key={doc.id} value={doc.id} className="bg-white dark:bg-slate-900 font-bold p-4">
                                        {doc.file_name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 pointer-events-none text-slate-400 group-hover:text-primary transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-hidden flex flex-col bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-slate-200 dark:border-slate-800 shadow-2xl rounded-[2.5rem] relative">
                {!activeDoc ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
                        <div className="w-24 h-24 rounded-[2.5rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300 mb-2">
                            <MessageSquare className="w-12 h-12" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Waiting for Knowledge</h3>
                            <p className="text-slate-500 max-w-xs mx-auto font-medium leading-relaxed">Please select a document from your library to begin the conversation.</p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-8 scroll-smooth custom-scrollbar">
                            {messages.length === 0 ? (
                                <div className="min-h-full flex flex-col items-center justify-center py-12 text-center space-y-8 animate-in fade-in zoom-in-95 duration-1000">
                                    <div className="relative">
                                        <div className="absolute -inset-4 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
                                        <div className="relative w-24 h-24 rounded-[2.5rem] bg-gradient-to-tr from-primary to-blue-600 flex items-center justify-center text-white shadow-2xl shadow-primary/20">
                                            <Bot className="w-12 h-12" />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <h2 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">
                                            Hello! I'm your <span className="text-primary">AI Twin</span>
                                        </h2>
                                        <p className="text-slate-500 dark:text-slate-400 font-medium max-w-sm mx-auto leading-relaxed">
                                            I've analyzed <strong className="text-slate-900 dark:text-white">"{activeDoc.file_name}"</strong>.
                                            Ask me anything or try a suggestion below.
                                        </p>
                                    </div>

                                    {/* Suggestion Chips */}
                                    <div className="flex flex-wrap justify-center gap-2 max-w-lg mt-4">
                                        {suggestions.map((s, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => {
                                                    setInput(s);
                                                    // Trigger send immediately for better UX
                                                    const fakeEvent = { preventDefault: () => { } };
                                                    setTimeout(() => handleSendMessage(fakeEvent), 0);
                                                }}
                                                className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary transition-all shadow-sm"
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                messages.map((msg, idx) => (
                                    <div key={idx} className={`flex max-w-[85%] ${msg.role === 'user' ? 'ml-auto justify-end' : 'mr-auto justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                                        {msg.role === 'ai' && (
                                            <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mr-4 mt-1 border border-primary/10 shadow-sm">
                                                <Bot className="w-6 h-6" />
                                            </div>
                                        )}
                                        <div className={`p-5 rounded-[1.5rem] shadow-sm ${msg.role === 'user'
                                            ? 'bg-gradient-to-tr from-primary to-blue-600 text-white rounded-tr-none'
                                            : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-none text-slate-900 dark:text-slate-100'
                                            }`}>
                                            {msg.role === 'user' ? (
                                                <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed">{msg.content}</p>
                                            ) : (
                                                <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-black">
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {msg.content}
                                                    </ReactMarkdown>
                                                </div>
                                            )}
                                        </div>
                                        {msg.role === 'user' && (
                                            <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0 ml-4 mt-1 border border-slate-200 dark:border-slate-700">
                                                <User className="w-6 h-6" />
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                            {isGenerating && (
                                <div className="flex max-w-[85%] mr-auto justify-start">
                                    <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mr-4 mt-1">
                                        <Bot className="w-6 h-6" />
                                    </div>
                                    <div className="p-5 rounded-[1.5rem] bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-none shadow-sm flex items-center gap-3">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 rounded-full bg-primary animate-bounce"></div>
                                            <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.2s]"></div>
                                            <div className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0.4s]"></div>
                                        </div>
                                        <span className="text-xs font-black uppercase tracking-widest text-primary/60">Processing Deeply...</span>
                                    </div>
                                </div>
                            )}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-6 bg-gradient-to-t from-white dark:from-slate-900 to-transparent border-t border-slate-100 dark:border-slate-800/50 shrink-0 mb-2 mx-4 rounded-b-[2.5rem]">
                            <form onSubmit={handleSendMessage} className="relative flex items-center gap-3 group">
                                <div className="flex-1 relative">
                                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 to-blue-500/10 rounded-3xl blur opacity-0 group-focus-within:opacity-100 transition duration-500"></div>
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Type your question here..."
                                        className="relative w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-inner rounded-3xl py-5 pl-8 pr-16 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 text-slate-900 dark:text-white placeholder:text-slate-400 transition-all"
                                        disabled={isGenerating || !activeDoc}
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    size="icon"
                                    disabled={!input.trim() || isGenerating || !activeDoc}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-2xl h-12 w-12 shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95 text-primary-foreground"
                                >
                                    <Send className="w-5 h-5" />
                                </Button>
                            </form>
                            <p className="text-[10px] text-center mt-4 text-slate-400 font-bold uppercase tracking-[0.2em]">
                                Powered by <span className="text-primary">TwinAI Engine</span>
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
