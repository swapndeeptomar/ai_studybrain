import { useState, useEffect } from "react"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { ArrowRight, CheckCircle2, XCircle, Brain } from "lucide-react"
import api from "../services/api"

export default function Quizzes() {
    const [documents, setDocuments] = useState([])
    const [activeDoc, setActiveDoc] = useState(null)
    const [aiContent, setAiContent] = useState(null)
    const [isLoadingContent, setIsLoadingContent] = useState(false)

    const [selectedOption, setSelectedOption] = useState(null)
    const [showResult, setShowResult] = useState(false)
    const [currentQIndex, setCurrentQIndex] = useState(0)

    // Quiz Score Tracking
    const [score, setScore] = useState(0)
    const [isFinished, setIsFinished] = useState(false)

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

        // Reset quiz state when document changes
        setCurrentQIndex(0)
        setSelectedOption(null)
        setShowResult(false)
        setScore(0)
        setIsFinished(false)
    }, [activeDoc])

    const handleDocumentChange = (e) => {
        const selectedId = e.target.value
        const selected = documents.find(d => d.id === selectedId)
        if (selected) {
            setActiveDoc(selected)
            localStorage.setItem('selected_document_id', selected.id)
        }
    }

    let questions = []
    if (aiContent?.quiz) {
        questions = Array.isArray(aiContent.quiz) ? aiContent.quiz : (aiContent.quiz.questions || [])
    } else if (aiContent?.interview) {
        questions = Array.isArray(aiContent.interview) ? aiContent.interview : (aiContent.interview.questions || [])
    }

    // Support arrays, or mock structure fallback in extreme dev case.
    const currentQuestion = questions.length > 0 ? questions[currentQIndex] : null

    let formattedOptions = []
    if (currentQuestion) {
        if (currentQuestion.options) {
            formattedOptions = currentQuestion.options.map((opt, i) => {
                if (typeof opt === 'string') {
                    const optId = String.fromCharCode(65 + i);
                    return {
                        id: optId,
                        text: opt,
                        isCorrect: currentQuestion.answer === opt || currentQuestion.correctAnswer === opt || currentQuestion.correct === opt || currentQuestion.correct_option === optId
                    }
                }
                return {
                    id: opt.id || String.fromCharCode(65 + i),
                    text: opt.text || opt.option || opt.value || "Unknown",
                    isCorrect: opt.isCorrect === true || opt.correct === true
                }
            })
        } else if (currentQuestion.ideal_answer || currentQuestion.answer) {
            // For open ended question formats
            formattedOptions = [
                { id: 'A', text: "Show Answer", isCorrect: true, answerText: currentQuestion.ideal_answer || currentQuestion.answer }
            ]
        }
    }

    const handleSelect = (opt) => {
        if (showResult) return
        setSelectedOption(opt)
        setShowResult(true)
        if (opt.isCorrect && opt.id !== 'A' && !opt.answerText) { // Ignore 'Reveal Answer' fake correct option points
            setScore(prev => prev + 1)
        }
    }

    const handleNext = () => {
        if (currentQIndex < questions.length - 1) {
            setSelectedOption(null)
            setShowResult(false)
            setCurrentQIndex(currentQIndex + 1)
        } else {
            setIsFinished(true)
        }
    }

    const handleRestart = () => {
        setScore(0)
        setCurrentQIndex(0)
        setSelectedOption(null)
        setShowResult(false)
        setIsFinished(false)
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row justify-between gap-6 sm:gap-4 items-start sm:items-center">
                <div className="space-y-3">
                    <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
                        Active Quiz
                        <Brain className="w-8 h-8 text-primary/80 hidden sm:block" />
                    </h1>
                    <p className="text-muted-foreground max-w-2xl text-base leading-relaxed">
                        Master concepts from your uploaded documents with interactive AI summaries, dynamic quizzes, and flashcards.
                    </p>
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

            {/* Active Summary / Quiz Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold tracking-tight">Active Summary Check</h2>
                    {questions.length > 0 && (
                        <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full uppercase tracking-wider">
                            Question {currentQIndex + 1} of {questions.length}
                        </span>
                    )}
                </div>

                <Card className="border-border/40 shadow-xl bg-[#0f1219] overflow-hidden relative">
                    {/* Top Accent Gradient Line */}
                    <div className="absolute top-0 left-0 right-0 h-1 flex">
                        <div className="w-1/3 bg-blue-500 rounded-l-full"></div>
                        <div className="w-2/3 bg-slate-800 rounded-r-full"></div>
                    </div>

                    <CardContent className="p-8 sm:p-10 space-y-8">
                        {isLoadingContent ? (
                            <div className="flex justify-center items-center py-20">
                                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : isFinished ? (
                            <div className="text-center py-16 space-y-6 animate-in zoom-in-95 duration-500">
                                <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                                    <CheckCircle2 className="w-10 h-10 text-green-500" />
                                </div>
                                <h3 className="text-3xl font-extrabold tracking-tight text-white">Quiz Completed!</h3>
                                <p className="text-lg text-slate-300">You have successfully finished all the questions.</p>

                                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 max-w-sm mx-auto shadow-xl">
                                    <div className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-2">Your Score</div>
                                    <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-primary">
                                        {score} <span className="text-3xl text-slate-600">/ {questions.length}</span>
                                    </div>
                                    <div className="mt-4 text-sm font-medium text-slate-400">
                                        {score === questions.length ? 'Perfect score! Outstanding!' :
                                            score >= questions.length / 2 ? 'Great job! Keep practicing.' :
                                                'Good effort! Review the material and try again.'}
                                    </div>
                                </div>

                                <Button
                                    size="lg"
                                    onClick={handleRestart}
                                    className="mt-8 rounded-full h-12 px-8 bg-white text-slate-900 hover:bg-slate-200 font-bold transition-transform hover:scale-105"
                                >
                                    Try Again
                                </Button>
                            </div>
                        ) : currentQuestion ? (
                            <>
                                <p className="text-lg sm:text-xl font-medium text-slate-200 leading-relaxed">
                                    {currentQuestion.question || currentQuestion.text || "Unknown Question"}
                                </p>

                                <div className="space-y-4">
                                    {formattedOptions.map((opt) => {
                                        const isSelected = selectedOption?.id === opt.id
                                        const isCorrect = opt.isCorrect

                                        let borderStyle = "border-slate-800 hover:border-slate-700 bg-slate-900/50"
                                        let icon = <div className="w-5 h-5 rounded-full bg-slate-700 shrink-0 border border-slate-600"></div>

                                        if (showResult) {
                                            if (isCorrect) {
                                                borderStyle = "border-green-500/50 bg-green-500/10"
                                                icon = <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 drop-shadow-sm" />
                                            } else if (isSelected && !isCorrect && opt.id !== 'A') { // dont show red for 'reveal answer' fake option
                                                borderStyle = "border-red-500/50 bg-red-500/10"
                                                icon = <XCircle className="w-5 h-5 text-red-500 shrink-0 drop-shadow-sm" />
                                            } else {
                                                borderStyle = "border-slate-800 bg-slate-900/30 opacity-50"
                                            }
                                        } else if (isSelected) {
                                            borderStyle = "border-blue-500 bg-blue-500/10"
                                            icon = <div className="w-5 h-5 rounded-full bg-blue-500 shrink-0 border-2 border-slate-900 drop-shadow-sm"></div>
                                        }

                                        return (
                                            <button
                                                key={opt.id}
                                                onClick={() => handleSelect(opt)}
                                                disabled={showResult}
                                                className={`w-full flex items-center justify-between p-5 rounded-xl border-2 transition-all duration-200 cursor-pointer text-left ${borderStyle}`}
                                            >
                                                <div className="flex gap-4 items-center">
                                                    <span className={`font-semibold ${showResult && isCorrect ? 'text-green-400' : showResult && isSelected ? 'text-red-400' : 'text-slate-400'}`}>
                                                        {opt.id}.
                                                    </span>
                                                    <span className={`font-medium sm:text-lg ${showResult && isCorrect ? 'text-green-50' : showResult && isSelected ? 'text-red-50' : 'text-slate-300'}`}>
                                                        {opt.text}
                                                    </span>
                                                </div>
                                                {icon}
                                            </button>
                                        )
                                    })}
                                </div>

                                {showResult && selectedOption?.answerText && (
                                    <div className="mt-8 p-6 bg-slate-900/80 rounded-xl border border-blue-500/30">
                                        <h4 className="text-xl font-bold text-white mb-4">Ideal Answer:</h4>
                                        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedOption.answerText}
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-end pt-4">
                                    <Button
                                        className={`h-11 px-6 rounded-full font-semibold shadow-lg transition-all text-sm group ${showResult ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20' : 'bg-slate-800 text-slate-400 cursor-not-allowed opacity-50'}`}
                                        disabled={!showResult}
                                        onClick={handleNext}
                                    >
                                        {currentQIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-20 opacity-60">
                                <Brain className="w-16 h-16 mx-auto mb-6 opacity-50" />
                                <h3 className="text-xl font-bold mb-2">No Quizzes Generated</h3>
                                <p className="max-w-md mx-auto">There are no quizzes available for this document yet. They might be still generating, or haven't been requested.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
