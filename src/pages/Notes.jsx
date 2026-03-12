import React, { useState, useEffect, useRef } from "react"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import mermaid from 'mermaid'
import { BookOpen } from "lucide-react"
import api from "../services/api"

// A component to render mermaid blocks beautifully
const MermaidRender = ({ chart }) => {
    const ref = useRef(null)

    // LLMs often generate unescaped parentheses in node labels, breaking Mermaid DB
    const sanitizeMermaid = (code) => {
        if (!code) return code;

        // This simpler regex just strictly finds (some text) inside a bracketed node label 
        // and replaces the parentheses with hyphens (e.g. `Machine (SVM)]` -> `Machine -SVM-]`)
        // This is 100% safe against Mermaid shape parse errors and React Markdown entity bugs.
        return code.replace(/([a-zA-Z0-9\s])\((.*?)\)([\s\]\}\"\|])/g, '$1-$2-$3');
    }

    useEffect(() => {
        mermaid.initialize({
            startOnLoad: false,
            theme: 'dark',
            fontFamily: 'inherit'
        })

        // Generate a new ID every time this effect runs for React Strict Mode safety
        const currentId = `mermaid-${Math.random().toString(36).substr(2, 9)}`
        let isMounted = true;

        const renderChart = async () => {
            if (!ref.current) return;
            try {
                const safeChart = sanitizeMermaid(chart);
                const { svg } = await mermaid.render(currentId, safeChart);
                if (isMounted) {
                    ref.current.innerHTML = svg;
                }
            } catch (e) {
                console.error("Mermaid Render Error:", e);
                if (isMounted) {
                    const safeRawCode = chart.replace(/</g, '&lt;').replace(/>/g, '&gt;');
                    const shortError = e.message ? e.message.split('\n')[0] : 'Unknown Syntax Error';
                    ref.current.innerHTML = `
                        <div class="flex flex-col w-full text-left w-full max-w-full">
                            <span class="text-red-400 text-xs mb-3 font-mono bg-red-400/10 px-3 py-2 rounded-md border border-red-400/20">Mermaid Render Error: ${shortError}</span>
                            <div class="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                                <div class="bg-slate-900 border-b border-slate-800 px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">Raw Diagram Data Backup</div>
                                <pre class="p-4 text-slate-300 text-sm font-mono overflow-x-auto whitespace-pre-wrap word-break-all"><code>${safeRawCode}</code></pre>
                            </div>
                        </div>
                    `;
                }
            } finally {
                // Mermaid appends an error SVG to the body if it fails, leaving "bombs" on the UI. We must remove them.
                const errorElement = document.getElementById(`d${currentId}`);
                if (errorElement) errorElement.remove();
            }
        };

        renderChart();

        return () => {
            isMounted = false;
        };
    }, [chart])

    return <div ref={ref} className="mermaid-diagram flex justify-center w-full my-10 bg-slate-900/50 p-4 sm:p-8 rounded-2xl border border-border shadow-inner overflow-x-auto" />
}

export default function Notes() {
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

    const markdownContent = `
# Comprehensive AI Study Notes

Based on your uploaded document, here are the detailed study notes highlighting key concepts, architectural relationships, and comparisons.

## 1. System Architecture

The following diagram illustrates the primary data flow and application structure as described in the text:

\`\`\`mermaid
graph TD
    A[Client App] -->|HTTPS| B(API Gateway)
    B --> C{Load Balancer}
    C -->|Route| D[Auth Service]
    C -->|Route| E[Document Service]
    E --> F[(PostgreSQL Database)]
    E --> G[AI Processing Queue]
    G --> H[LLM Engine Worker]
\`\`\`

## 2. Core Components Comparison

The document contrasts the three main processing mechanisms. Here is a summary table detailing their metrics:

| Component | Primary Function | Scalability | Latency |
| :--- | :--- | :--- | :--- |
| **Auth Service** | Identity & Access | High | < 50ms |
| **Document Service**| File ingestion & parsing | Medium | < 200ms |
| **LLM Engine** | Async text analysis | Low-Medium| > 2000ms |

### Key Takeaways
- The **LLM Engine** is the main bottleneck due to heavy compute requirements.
- Moving the AI Processing to a background **Queue** prevents the main API Gateway from timing out.
- Ensure that *PostgreSQL* is properly indexed for rapid retrieval of parsed chunks.
`

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                        <BookOpen className="w-8 h-8 text-primary" />
                        Interactive Notes
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">Deep dive into detailed, formatted AI notes for your documents.</p>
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

            {/* Markdown Content Area */}
            <div className="bg-card border shadow-sm rounded-2xl p-6 sm:p-10 md:p-12">
                {isLoadingContent ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : aiContent?.notes ? (
                    <div className="space-y-12">
                        {typeof aiContent.notes === 'string' ? (
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    h1: ({ node, ...props }) => <h1 className="text-3xl sm:text-4xl font-extrabold mt-8 mb-6 border-b border-border pb-4 tracking-tight" {...props} />,
                                    h2: ({ node, ...props }) => <h2 className="text-2xl sm:text-3xl font-bold mt-10 mb-5 tracking-tight text-black dark:text-slate-100" {...props} />,
                                    h3: ({ node, ...props }) => <h3 className="text-xl font-semibold mt-8 mb-4 tracking-tight text-slate-900 dark:text-slate-200" {...props} />,
                                    p: ({ node, ...props }) => <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-6 text-base sm:text-lg" {...props} />,
                                    ul: ({ node, ...props }) => <ul className="list-disc list-outside ml-5 space-y-2 mb-6 text-slate-800 dark:text-slate-300 sm:text-lg" {...props} />,
                                    ol: ({ node, ...props }) => <ol className="list-decimal list-outside ml-5 space-y-2 mb-6 text-slate-800 dark:text-slate-300 sm:text-lg" {...props} />,
                                    li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                                    strong: ({ node, ...props }) => <strong className="font-semibold text-black dark:text-slate-100" {...props} />,
                                    table: ({ node, ...props }) => <div className="overflow-x-auto mb-8 rounded-lg border max-w-full"><table className="w-full text-left border-collapse text-sm sm:text-base" {...props} /></div>,
                                    th: ({ node, ...props }) => <th className="border-b p-4 font-semibold bg-muted/50 text-slate-900 dark:text-slate-200" {...props} />,
                                    td: ({ node, ...props }) => <td className="border-b border-border/50 p-4 text-slate-800 dark:text-slate-300" {...props} />,
                                    code({ node, inline, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || '')
                                        if (!inline && match && match[1] === 'mermaid') {
                                            const chartText = Array.isArray(children) ? children.join('') : String(children);
                                            return <MermaidRender chart={chartText.replace(/\n$/, '')} />
                                        }
                                        return (
                                            <code className={`${className} bg-primary/10 text-primary px-1.5 py-0.5 rounded-md text-sm font-mono whitespace-pre-wrap break-words`} {...props}>
                                                {children}
                                            </code>
                                        )
                                    },
                                    pre: ({ node, children, ...props }) => {
                                        // If the only child of <pre> is our custom Mermaid <code> block, do NOT wrap it in a <pre> style
                                        const hasMermaidChild = React.Children.toArray(children).some(
                                            child => child?.props?.className?.includes('language-mermaid')
                                        );

                                        if (hasMermaidChild) {
                                            return <>{children}</>;
                                        }

                                        return (
                                            <div className="mb-8 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                                                <pre className="p-4 overflow-x-auto text-sm text-slate-300" {...props}>
                                                    {children}
                                                </pre>
                                            </div>
                                        )
                                    }
                                }}
                            >
                                {aiContent.notes}
                            </ReactMarkdown>
                        ) : (
                            aiContent.notes.sections?.map((section, idx) => (
                                <div key={idx} className="space-y-6">
                                    <h2 className="text-2xl sm:text-3xl font-bold mt-10 mb-5 tracking-tight text-black dark:text-slate-100">
                                        {section.title}
                                    </h2>
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            p: ({ node, ...props }) => <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-6 text-base sm:text-lg" {...props} />,
                                            ul: ({ node, ...props }) => <ul className="list-disc list-outside ml-5 space-y-2 mb-6 text-slate-800 dark:text-slate-300 sm:text-lg" {...props} />,
                                            ol: ({ node, ...props }) => <ol className="list-decimal list-outside ml-5 space-y-2 mb-6 text-slate-800 dark:text-slate-300 sm:text-lg" {...props} />,
                                            li: ({ node, ...props }) => <li className="pl-1 text-slate-800 dark:text-slate-300" {...props} />,
                                            strong: ({ node, ...props }) => <strong className="font-semibold text-black dark:text-slate-100" {...props} />,
                                        }}
                                    >
                                        {section.content}
                                    </ReactMarkdown>

                                    {section.visual_aid_type === 'mermaid' && section.visual_aid_code && section.visual_aid_code !== 'none' && (
                                        <MermaidRender chart={section.visual_aid_code} />
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="text-center py-16 opacity-60">
                        <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Loading or generating notes... if this takes too long, they might not be ready yet.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
