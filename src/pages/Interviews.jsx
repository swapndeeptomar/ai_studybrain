import React, { useState, useEffect, useRef, Suspense } from "react"
import { Mic, Video, VideoOff, MicOff, Send, User, ChevronDown, CheckCircle2, Bot, Loader2, Flag, History, Clock, TrendingUp } from "lucide-react"
import api from "../services/api"
import { Button } from "../components/ui/button"
import { Card, CardContent } from "../components/ui/card"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, useGLTF, Html } from "@react-three/drei"

// A simple placeholder avatar if no GLB is provided yet
function AvatarPlaceholder() {
    const meshRef = useRef()
    useFrame((state, delta) => {
        meshRef.current.rotation.y += delta * 0.5
    })
    return (
        <group>
            <mesh ref={meshRef} position={[0, 1, 0]}>
                <capsuleGeometry args={[0.5, 1, 4, 16]} />
                <meshStandardMaterial color="#2b1f68ff" />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
                <sphereGeometry args={[0.4, 32, 32]} />
                <meshStandardMaterial color="#c7d2fe" />
            </mesh>
        </group>
    )
}

function Loader() {
    return (
        <Html center>
            <div className="flex flex-col items-center gap-2 bg-black/50 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <h3 className="text-white font-bold text-sm">Loading AI Interviewer...</h3>
            </div>
        </Html>
    )
}

function Avatar({ isSpeaking }) {
    const { scene, nodes } = useGLTF('/avatar.glb')
    const group = useRef()
    const [blink, setBlink] = useState(false)
    const mouthRef = useRef(0)

    // Eye blinking logic
    useEffect(() => {
        let blinkTimeout
        const nextBlink = () => {
            setBlink(true)
            setTimeout(() => setBlink(false), 150)
            blinkTimeout = setTimeout(nextBlink, Math.random() * 5000 + 2000)
        }
        blinkTimeout = setTimeout(nextBlink, 3000)
        return () => clearTimeout(blinkTimeout)
    }, [])

    useFrame((state, delta) => {
        const time = state.clock.getElapsedTime()

        // --- 1. HEAD MOVEMENT (Head: head_015) ---
        const head = nodes.head_015
        if (head) {
            if (isSpeaking) {
                // Bolte waqt gardan hilegi
                head.rotation.x = Math.sin(time * 10) * 0.05
                head.rotation.y = Math.sin(time * 2) * 0.1
            } else {
                // Chup rehne par natural movement
                head.rotation.y = Math.sin(time * 0.5) * 0.05
                head.rotation.x = 0
            }
        }

        // --- 2. HAND GESTURES (Arms: upper_armR_017 & upper_armL_016) ---
        const rightArm = nodes.upper_armR_017
        const leftArm = nodes.upper_armL_016

        if (rightArm && leftArm) {
            if (isSpeaking) {
                // Jab bolega toh haath hilayega (Gestures)
                // Right Arm (Thoda upar aayega aur hilega)
                rightArm.rotation.z = Math.sin(time * 3) * 0.1 + 1.3
                rightArm.rotation.x = Math.sin(time * 3) * 0.1

                // Left Arm
                leftArm.rotation.z = -Math.sin(time * 3) * 0.1 - 1.3
                leftArm.rotation.x = Math.sin(time * 3) * 0.1
            } else {
                // RELAXED POSITION (Jab chup ho)
                rightArm.rotation.z = 1.25
                rightArm.rotation.x = 0

                leftArm.rotation.z = -1.25
                leftArm.rotation.x = 0
            }
        }

        // --- 3. BREATHING (Spine: spine_01) ---
        const spine = nodes.spine_01
        if (spine) {
            spine.position.y = Math.sin(time * 2) * 0.01 // Saans lena
        }

        // --- 4. BLINKING & LIPSYNC (Optional but recommended for realism) ---
        const headMesh = Object.values(nodes).find(n => n.morphTargetDictionary && (n.morphTargetDictionary.eyeBlinkLeft || n.morphTargetDictionary.jawOpen))

        if (headMesh && headMesh.morphTargetInfluences && headMesh.morphTargetDictionary) {
            // Blink
            if (headMesh.morphTargetDictionary['eyeBlinkLeft'] !== undefined) {
                headMesh.morphTargetInfluences[headMesh.morphTargetDictionary['eyeBlinkLeft']] = blink ? 1 : 0
                headMesh.morphTargetInfluences[headMesh.morphTargetDictionary['eyeBlinkRight']] = blink ? 1 : 0
            }

            // Lipsync
            if (isSpeaking) {
                mouthRef.current = Math.min(1, mouthRef.current + delta * 15)
                const jawOpen = (Math.sin(time * 20) + 1) * 0.5 * mouthRef.current
                if (headMesh.morphTargetDictionary['jawOpen'] !== undefined) {
                    headMesh.morphTargetInfluences[headMesh.morphTargetDictionary['jawOpen']] = jawOpen
                } else if (headMesh.morphTargetDictionary['mouthOpen'] !== undefined) {
                    headMesh.morphTargetInfluences[headMesh.morphTargetDictionary['mouthOpen']] = jawOpen
                }
            } else {
                mouthRef.current = Math.max(0, mouthRef.current - delta * 5)
                const idx = headMesh.morphTargetDictionary['jawOpen'] || headMesh.morphTargetDictionary['mouthOpen']
                if (idx !== undefined) headMesh.morphTargetInfluences[idx] *= 0.8
            }
        }
    })

    return (
        <primitive
            ref={group}
            object={scene}
            scale={0.5}
            position={[0, -6.5, -1]}
        />
    )
}

function AvatarModel({ isSpeaking }) {
    return <Avatar isSpeaking={isSpeaking} />
}

export default function Interviews() {
    const [documents, setDocuments] = useState([])
    const [activeDoc, setActiveDoc] = useState(null)
    const [isCameraActive, setIsCameraActive] = useState(false)
    const [isMicActive, setIsMicActive] = useState(false)
    const [transcript, setTranscript] = useState("")
    const [currentQuestion, setCurrentQuestion] = useState("")
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [isInterviewStarted, setIsInterviewStarted] = useState(false)
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [sessionId, setSessionId] = useState(null)
    const [interviewStats, setInterviewStats] = useState(null) // null = in progress, object = done
    const [questionsList, setQuestionsList] = useState([])
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [accumulatedFeedback, setAccumulatedFeedback] = useState([])
    const [isInterviewComplete, setIsInterviewComplete] = useState(false)
    const [interviewHistory, setInterviewHistory] = useState([])
    const [isLoadingHistory, setIsLoadingHistory] = useState(false)
    const [pendingTasks, setPendingTasks] = useState([]) // Array of task_ids
    const videoRef = useRef(null)
    const streamRef = useRef(null)
    const recognitionRef = useRef(null)

    // Fetch interview history
    useEffect(() => {
        const fetchHistory = async () => {
            setIsLoadingHistory(true)
            try {
                const response = await api.get('/interviews/history/')
                // Handle different possible response formats
                const historyData = response.data.history || response.data || []
                setInterviewHistory(Array.isArray(historyData) ? historyData : [])
            } catch (err) {
                console.error("Failed to fetch interview history:", err)
            } finally {
                setIsLoadingHistory(false)
            }
        }
        fetchHistory()
    }, [])

    // Layout configuration matching Chat.jsx for documents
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
                }
            } catch (error) {
                console.error("Failed to fetch documents:", error)
            }
        }
        fetchDocs()
    }, [])

    const handleDocumentChange = (e) => {
        const selectedId = e.target.value
        const selected = documents.find(d => d.id === selectedId)
        if (selected) {
            setActiveDoc(selected)
            localStorage.setItem('selected_document_id', selected.id)
        }
    }

    // Camera initialization logic
    useEffect(() => {
        const startCamera = async () => {
            if (isCameraActive) {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream
                    }
                    streamRef.current = stream
                } catch (err) {
                    console.error("Error accessing camera:", err)
                    setIsCameraActive(false)
                }
            } else {
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop())
                    streamRef.current = null
                }
            }
        }

        startCamera()

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop())
            }
        }
    }, [isCameraActive])

    // Safety effect to ensure stream attaches to video ref if it was delayed
    useEffect(() => {
        if (isInterviewStarted && isCameraActive && streamRef.current && videoRef.current && !videoRef.current.srcObject) {
            videoRef.current.srcObject = streamRef.current
        }
    }, [isInterviewStarted, isCameraActive])

    const handleToggleCamera = () => {
        setIsCameraActive(!isCameraActive)
    }

    // Speech Recognition Setup
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                const fullTranscript = Array.from(event.results)
                    .map(result => result[0].transcript)
                    .join('');
                setTranscript(fullTranscript);
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                setIsMicActive(false);
            };

            recognitionRef.current.onend = () => {
                setIsMicActive(false);
            }
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            window.speechSynthesis.cancel();
        }
    }, []);

    const speakQuestion = (text) => {
        window.speechSynthesis.cancel(); // Stop talking if currently talking
        setIsSpeaking(true);
        const utterance = new SpeechSynthesisUtterance(text);

        // Try to pick a good voice
        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB'));
        if (englishVoice) utterance.voice = englishVoice;

        utterance.onend = () => {
            setIsSpeaking(false);
            // Auto-start microphone after AI finishes speaking
            startListening();
        };

        window.speechSynthesis.speak(utterance);
    }

    const startListening = () => {
        setIsMicActive(true);
        if (recognitionRef.current) {
            try {
                recognitionRef.current.start();
            } catch (e) { } // Ignore if already started
        }
    }

    const stopListening = () => {
        setIsMicActive(false);
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) { }
        }
    }

    // Polling logic for background tasks
    useEffect(() => {
        if (pendingTasks.length === 0) return;

        const pollInterval = setInterval(async () => {
            const tasksToPoll = [...pendingTasks];

            for (const taskId of tasksToPoll) {
                try {
                    const response = await api.get(`/interviews/status/${taskId}/`);

                    if (response.data.status === 'SUCCESS') {
                        const result = response.data.result;

                        setAccumulatedFeedback(prev => prev.map(item =>
                            item.taskId === taskId
                                ? { ...item, feedback: result.feedback || response.data.message || "Analysis complete", score: result.score, status: 'completed' }
                                : item
                        ));

                        setPendingTasks(prev => prev.filter(id => id !== taskId));
                    }
                } catch (error) {
                    console.error(`Failed to poll status for task ${taskId}:`, error);
                    // Optionally handle failure (e.g., mark as failed in feedback)
                }
            }
        }, 3000);

        return () => clearInterval(pollInterval);
    }, [pendingTasks]);

    const handleToggleMic = () => {
        if (isMicActive) {
            stopListening();
        } else {
            startListening();
        }
    }

    const handleSubmitAnswer = async () => {
        if (!transcript.trim() || !sessionId) return
        setIsAnalyzing(true) // Brief visual feedback for the hit to the server
        stopListening()

        try {
            const currentQObj = questionsList[currentQuestionIndex] || {}

            const response = await api.post('/interviews/submit-answer/', {
                session_id: sessionId,
                question_text: currentQuestion,
                reference_context: currentQObj.ideal_answer || "",
                user_response_text: transcript
            })

            const taskId = response.data.task_id;

            // Add placeholder to feedback and track task
            setAccumulatedFeedback(prev => [...prev, {
                taskId: taskId,
                question: currentQuestion,
                userAnswer: transcript,
                feedback: "AI is evaluating your answer in the background...",
                score: null,
                status: 'processing'
            }])

            if (taskId) {
                setPendingTasks(prev => [...prev, taskId]);
            }

            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
            setTranscript("")
            setIsAnalyzing(false) // Resume immediately

            const nextIndex = currentQuestionIndex + 1
            if (nextIndex < questionsList.length) {
                setCurrentQuestionIndex(nextIndex)
                const nextQuestion = questionsList[nextIndex].question
                setCurrentQuestion(nextQuestion)
                speakQuestion(nextQuestion)
            } else {
                setIsInterviewComplete(true)
                const endingMessage = "Thank you. That's all from my side. Please click Finish Interview to see your results."
                setCurrentQuestion(endingMessage)
                speakQuestion(endingMessage)
            }

        } catch (error) {
            console.error("Failed to submit answer:", error)
            setIsAnalyzing(false)
        }
    }

    const handleEndInterview = async () => {
        if (!sessionId) return;
        setIsAnalyzing(true);
        stopListening();
        window.speechSynthesis.cancel();

        try {
            const response = await api.post('/interviews/end/', {
                session_id: sessionId
            });

            // Expected: { message, overall_accuracy, final_feedback }
            setInterviewStats(response.data);
            setIsCameraActive(false); // Turn off camera
        } catch (error) {
            console.error("Failed to end interview:", error);
        } finally {
            setIsAnalyzing(false);
        }
    }

    const startInterviewMode = async () => {
        if (!activeDoc) return;
        setIsInterviewStarted(true);
        setIsAnalyzing(true); // Treat as loading state initially

        try {
            // Ensure the document ID is formatted as a proper UUID with hyphens for the Django backend route
            let uuid = activeDoc.id;
            if (uuid && uuid.length === 32 && !uuid.includes('-')) {
                uuid = `${uuid.slice(0, 8)}-${uuid.slice(8, 12)}-${uuid.slice(12, 16)}-${uuid.slice(16, 20)}-${uuid.slice(20)}`;
            }

            // 1. Fetch questions from the content API
            const contentResponse = await api.get(`/ai/content/${uuid}/`);
            const fetchedQuestions = contentResponse.data?.content?.interview || [];

            if (fetchedQuestions.length === 0) {
                console.warn("No interview questions found for this document.");
            }

            setQuestionsList(fetchedQuestions);
            setCurrentQuestionIndex(0);

            // 2. Start the interview session
            const response = await api.post('/interviews/start/', {
                document_id: activeDoc.id
            });

            // Expected: { message, session_id }
            setSessionId(response.data.session_id);

            if (!isCameraActive) setIsCameraActive(true);

            const firstQuestion = fetchedQuestions.length > 0
                ? fetchedQuestions[0].question
                : "Welcome to your Mock Interview. Could you introduce yourself?";

            setCurrentQuestion(firstQuestion);
            speakQuestion(firstQuestion);

        } catch (error) {
            console.error("Failed to start interview session or fetch questions:", error);
            // Optionally revert state if it fails catastrophically
            setIsInterviewStarted(false);
        } finally {
            setIsAnalyzing(false);
        }
    }

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header: Exact copy from Chat.jsx */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 shrink-0">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                        <Mic className="w-8 h-8 text-primary" />
                        AI Interview Simulator
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">Practice live interviews with your personalized 3D AI Interviewer.</p>
                </div>

                {documents.length > 0 && (
                    <div className="flex items-center gap-3 bg-card border shadow-sm rounded-xl p-2 sm:p-3">
                        <div className="flex shrink-0 items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                        </div>
                        <select
                            className="bg-transparent text-sm font-medium text-slate-800 dark:text-slate-200 outline-none cursor-pointer pr-4 appearance-none hover:text-black dark:hover:text-white transition-colors min-w-[150px] max-w-[200px] sm:max-w-xs truncate"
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

            {/* Main Content Area */}
            {interviewStats ? (
                // --- POST INTERVIEW RESULTS SCREEN ---
                <div className="flex-1 flex flex-col items-center justify-center p-8 bg-card border shadow-sm rounded-2xl h-full animate-in fade-in zoom-in duration-500">
                    <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle2 className="w-12 h-12 text-green-500" />
                    </div>
                    <h2 className="text-3xl font-bold mb-2 text-center text-green-600 dark:text-green-400">Interview Completed</h2>
                    <p className="text-xl font-medium mb-8 text-center text-foreground">
                        Overall Accuracy: {interviewStats.overall_accuracy}%
                    </p>

                    <div className="max-w-4xl w-full bg-muted/40 p-6 rounded-xl border mb-8 max-h-[60vh] overflow-y-auto">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-3">Overall Summary</h3>
                        <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap mb-6">
                            {interviewStats.final_feedback}
                        </p>

                        {accumulatedFeedback.length > 0 && (
                            <>
                                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-6">Question Breakdown</h3>
                                <div className="space-y-6">
                                    {accumulatedFeedback.map((item, idx) => (
                                        <div key={idx} className="bg-background rounded-lg p-5 border shadow-sm">
                                            <p className="font-semibold text-sm mb-2 text-primary">Q: {item.question}</p>
                                            <p className="text-sm text-muted-foreground mb-4 italic">"{item.userAnswer}"</p>
                                            <div className="bg-slate-50 dark:bg-slate-900 border-l-4 border-primary p-4 rounded-r text-sm">
                                                {item.score !== null && (
                                                    <div className="font-bold mb-1 text-xs uppercase tracking-wider text-primary">Score: {item.score}%</div>
                                                )}
                                                <div className="text-foreground leading-relaxed">{item.feedback}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    <Button
                        size="lg"
                        variant="outline"
                        className="text-lg px-8 py-6 rounded-full shadow-sm"
                        onClick={() => window.location.reload()} // Quick restart
                    >
                        Start New Session
                    </Button>
                </div>
            ) : !isInterviewStarted ? (
                <div className="flex-1 w-full overflow-y-auto custom-scrollbar px-2">
                    <div className="flex flex-col items-center py-10 gap-12 w-full max-w-4xl mx-auto">

                        {/* Start Prompt Section */}
                        <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden relative z-10">
                            <div className="h-0 bg-primary w-full" />
                            <div className="p-10 flex flex-col items-center text-center">
                                <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                                    <Mic className="w-10 h-10 text-primary" />
                                </div>
                                <h2 className="text-3xl font-bold mb-4 tracking-tight text-slate-900 dark:text-white">Ready to Start?</h2>
                                <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md leading-relaxed">
                                    Please select a document from the dropdown above. Your camera will activate and the AI Officer will begin your interview by reading the first question aloud.
                                </p>
                                <Button
                                    size="lg"
                                    className="text-lg px-10 py-7 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-bold"
                                    disabled={!activeDoc}
                                    onClick={startInterviewMode}
                                >
                                    Start Interview 🚀
                                </Button>
                            </div>
                        </div>

                        {/* Interview History Section */}
                        {interviewHistory.length > 0 && (
                            <div className="w-full flex flex-col gap-6">
                                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                            <History className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Recent Sessions</h3>
                                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Your performance history</p>
                                        </div>
                                    </div>
                                    <div className="text-xs font-bold text-muted-foreground bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full uppercase tracking-widest">
                                        {interviewHistory.length} Sessions
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {interviewHistory.map((session, idx) => (
                                        <Card key={idx} className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all hover:shadow-md cursor-default group">
                                            <CardContent className="p-5 flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-primary/10 text-slate-500 group-hover:text-primary flex items-center justify-center shrink-0 transition-colors">
                                                    <TrendingUp className="w-6 h-6" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-sm truncate mb-1 text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                                                        {session.document_name || "General Interview"}
                                                    </h4>
                                                    <div className="flex items-center gap-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                                        <span className="flex items-center gap-1.5">
                                                            <Clock className="w-3.5 h-3.5" /> {(session.date || session.created_at) ? new Date(session.date || session.created_at).toLocaleDateString() : 'N/A'}
                                                        </span>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                                                        <span className="text-green-600 dark:text-green-400">
                                                            Score: {Math.round(session.overall_score || session.overall_accuracy || 0)}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}

                        {isLoadingHistory && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                <span className="font-medium">Updating history...</span>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 min-h-0 overflow-hidden pb-4">

                    {/* Left Side: Media Split (Avatar top, Camera bottom) */}
                    <div className="lg:col-span-4 flex flex-col gap-4 min-h-0 h-full">

                        {/* 3D Avatar Area */}
                        <div className="flex-1 bg-slate-200 dark:bg-blue-900 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col min-h-0">
                            <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2 shadow-lg">
                                <span className="text-xs font-bold text-white tracking-wide">AI Interviewer</span>
                            </div>

                            {isSpeaking && (
                                <div className="absolute bottom-4 left-4 z-10 bg-green-500/20 backdrop-blur-md px-3 py-1 rounded-full border border-green-500/50 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    <span className="text-[10px] font-bold text-green-700 dark:text-green-400 uppercase tracking-widest">Speaking</span>
                                </div>
                            )}

                            <div className="w-full h-full">
                                <Canvas camera={{ position: [0, 0.5, 2.5], fov: 45 }}>
                                    <ambientLight intensity={0.6} />
                                    <directionalLight position={[5, 5, 5]} intensity={1} />
                                    <spotLight position={[-5, 5, 10]} angle={0.3} />

                                    <Suspense fallback={<Loader />}>
                                        <AvatarModel isSpeaking={isSpeaking} />
                                    </Suspense>
                                    <OrbitControls
                                        enableZoom={true}
                                        target={[0, 0, 0]} // Note: Reference says [0, 9, 0] but that might be specific to their scale. I'll stick to [0,0,0] or adjust slightly if needed.
                                        minPolarAngle={Math.PI / 3}
                                        maxPolarAngle={Math.PI / 2}
                                    />
                                </Canvas>
                            </div>
                        </div>

                        {/* Live Camera Area */}
                        <div className="flex-1 bg-black rounded-2xl border shadow-sm relative overflow-hidden flex flex-col min-h-0">
                            <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2 shadow-lg">
                                <span className="text-xs font-bold text-white tracking-wide">Candidate (You)</span>
                            </div>

                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
                                <button
                                    onClick={handleToggleCamera}
                                    className={`px-4 py-2 rounded-full flex items-center gap-2 text-xs font-bold transition-all ${isCameraActive ? 'bg-black/60 text-white hover:bg-black/80' : 'bg-red-500 text-white hover:bg-red-600'}`}
                                >
                                    {isCameraActive ? <><Video className="w-4 h-4" /> Camera On</> : <><VideoOff className="w-4 h-4" /> Camera Off</>}
                                </button>
                            </div>

                            {isCameraActive ? (
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover -scale-x-100" // Mirror the local video
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 border border-slate-800">
                                    <VideoOff className="w-12 h-12 text-slate-600 mb-2" />
                                    <p className="text-sm font-medium text-slate-500">Camera Paused</p>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Right Side: Q&A Interface */}
                    <div className="lg:col-span-8 bg-card border shadow-sm rounded-2xl flex flex-col min-h-0 h-full overflow-hidden">

                        {/* AI Question Box */}
                        <div className="p-4 sm:p-6 bg-muted/30 border-b flex-shrink-0 max-h-[35%] overflow-y-auto">
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 xl:w-14 xl:h-14">
                                    <Bot className="w-6 h-6 xl:w-7 xl:h-7" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Current Question</h3>
                                    <p className="text-lg xl:text-xl font-medium text-foreground leading-relaxed">
                                        {currentQuestion}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* User Transcript / Input Box */}
                        <div className="flex-1 flex flex-col p-6 sm:p-8 overflow-hidden relative">
                            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                                    <User className="w-4 h-4" /> Your Response
                                </h3>
                                {isAnalyzing && (
                                    <span className="text-xs font-bold text-primary animate-pulse flex items-center gap-2">
                                        <Loader2 className="w-3 h-3 animate-spin" /> Submitting...
                                    </span>
                                )}
                                {pendingTasks.length > 0 && !isAnalyzing && (
                                    <span className="text-xs font-bold text-amber-500 animate-pulse flex items-center gap-2">
                                        <Loader2 className="w-3 h-3 animate-spin" /> {pendingTasks.length} {pendingTasks.length === 1 ? 'answer' : 'answers'} being analyzed in background...
                                    </span>
                                )}
                            </div>

                            <div className={`flex-1 rounded-xl border-2 transition-all p-1 flex flex-col ${isMicActive ? 'border-red-500/50 bg-red-500/5 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'border-border bg-background'}`}>
                                {!isInterviewComplete ? (
                                    <>
                                        <textarea
                                            value={transcript}
                                            onChange={(e) => setTranscript(e.target.value)}
                                            placeholder="Click the microphone to start speaking, or type your response here..."
                                            className="flex-1 w-full bg-transparent p-4 outline-none resize-none text-base leading-relaxed"
                                            disabled={isAnalyzing}
                                        />

                                        <div className="flex justify-between items-center p-3 border-t bg-muted/30 rounded-b-lg">
                                            <button
                                                onClick={handleToggleMic}
                                                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm transition-all ${isMicActive
                                                    ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse'
                                                    : 'bg-primary/10 text-primary hover:bg-primary/20'
                                                    }`}
                                            >
                                                {isMicActive ? (
                                                    <><div className="w-2 h-2 rounded-full bg-white" /> Listening...</>
                                                ) : (
                                                    <><Mic className="w-4 h-4" /> Start Speaking</>
                                                )}
                                            </button>

                                            <Button
                                                onClick={handleSubmitAnswer}
                                                disabled={!transcript.trim() || isAnalyzing}
                                                className="gap-2 px-6 shadow-md"
                                            >
                                                Submit Answer <Send className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-muted/10">
                                        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                                            <CheckCircle2 className="w-8 h-8 text-green-500" />
                                        </div>
                                        <h4 className="text-xl font-bold text-foreground mb-2">Questions Complete</h4>
                                        <p className="text-muted-foreground text-sm max-w-sm">
                                            The AI Officer has finished asking questions. Please click Finish Interview to generate your comprehensive feedback report.
                                        </p>
                                    </div>
                                )}

                                {/* Finish Interview Button Row */}
                                <div className="p-3 bg-muted/10 border-t flex justify-center">
                                    <Button
                                        variant="ghost"
                                        onClick={handleEndInterview}
                                        disabled={isAnalyzing || pendingTasks.length > 0}
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 gap-2 w-full max-w-sm"
                                    >
                                        <Flag className="w-4 h-4" /> {pendingTasks.length > 0 ? "Wait for AI Analysis..." : "Finish Interview"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
