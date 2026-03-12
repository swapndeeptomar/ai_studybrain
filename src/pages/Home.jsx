import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useRazorpay } from "../hooks/useRazorpay"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Book, MessageSquare, CheckCircle, PlayCircle, Star, ArrowRight, Brain, LogIn, CreditCard, FileText, Bot, Database, Network, Key, Zap, BrainCircuit, Activity, Upload, User, Layers, Pencil, ListChecks, Mic, TrendingUp, MessageCircle, ArrowUp, ArrowDown, Sparkles } from "lucide-react"

export default function Home() {
    const [isYearly, setIsYearly] = useState(false)
    const navigate = useNavigate()
    const { isAuthenticated } = useAuth()
    const { processPayment, isProcessing } = useRazorpay()

    const handleSubscribe = async (plan) => {
        if (!isAuthenticated) {
            navigate('/login')
            return
        }
        if (plan === 'FREE') {
            navigate('/dashboard')
            return
        }
        await processPayment(plan)
    }

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <section className="relative pt-20 pb-24 md:pt-24 md:pb-32 px-4 min-h-[85vh] flex flex-col items-center justify-center overflow-hidden bg-background" id="hero">
                {/* Space/Network Background */}
                <div className="absolute inset-0 z-0 opacity-40 dark:opacity-100">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--muted-foreground))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--muted-foreground))_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_10%,transparent_100%)] opacity-20"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />
                    {/* Simulated SVG Network Lines */}
                    <svg className="absolute w-full h-full opacity-30 dark:opacity-20" xmlns="http://www.w3.org/2000/svg">
                        <path d="M100 200 L300 150 L400 350 L200 450 Z" stroke="currentColor" fill="none" className="text-blue-400" strokeWidth="1" />
                        <circle cx="100" cy="200" r="3" className="fill-blue-400" />
                        <circle cx="300" cy="150" r="3" className="fill-blue-400" />
                        <circle cx="400" cy="350" r="3" className="fill-blue-400" />
                        <circle cx="200" cy="450" r="3" className="fill-blue-400" />
                        <path d="M800 400 L1100 250 L1200 500 L950 600 Z" stroke="currentColor" fill="none" className="text-purple-400" strokeWidth="1" />
                        <circle cx="800" cy="400" r="3" className="fill-purple-400" />
                        <circle cx="1100" cy="250" r="3" className="fill-purple-400" />
                        <circle cx="1200" cy="500" r="3" className="fill-purple-400" />
                        <circle cx="950" cy="600" r="3" className="fill-purple-400" />
                    </svg>
                </div>

                {/* Left Floating Cards */}
                <div className="hidden xl:flex flex-col gap-6 absolute left-4 2xl:left-12 top-1/2 -translate-y-1/2 z-20 w-64 2xl:w-72">
                    {/* Neural Network Map Card */}
                    <div className="bg-card/70 backdrop-blur-xl border border-border rounded-2xl p-4 shadow-xl skew-y-3 -rotate-3 hover:translate-y-[-5px] hover:skew-y-0 hover:rotate-0 transition-all duration-500 cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-14 h-14 2xl:w-16 2xl:h-16 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center border border-border/50 relative overflow-hidden shrink-0">
                                <div className="absolute inset-0 bg-pink-500/20 blur-xl"></div>
                                <Brain className="w-8 h-8 2xl:w-10 2xl:h-10 text-pink-500 relative z-10 animate-pulse" strokeWidth={1.5} />
                            </div>
                            <span className="text-[10px] 2xl:text-[11px] font-medium text-foreground bg-muted/50 px-2.5 py-1 rounded-full border border-border whitespace-nowrap ml-2">Neural Network Map</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 opacity-80">
                            {[...Array(9)].map((_, i) => (
                                <div key={i} className="h-1.5 2xl:h-2 rounded-full bg-gradient-to-r from-blue-500/40 to-indigo-500/40" style={{ width: `${Math.random() * 50 + 50}%` }}></div>
                            ))}
                        </div>
                    </div>

                    {/* Upload Textbooks Card */}
                    <div className="bg-card/70 backdrop-blur-xl border border-border rounded-2xl p-4 shadow-xl skew-y-3 -rotate-3 hover:translate-y-[-5px] hover:skew-y-0 hover:rotate-0 transition-all duration-500 cursor-pointer">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-[11px] 2xl:text-xs font-medium text-foreground">Upload Textbooks & PDFs</span>
                            <FileText className="w-3 h-3 2xl:w-4 2xl:h-4 text-muted-foreground" />
                        </div>
                        <div className="flex gap-4">
                            <div className="w-full h-20 2xl:h-24 rounded-xl border-2 border-dashed border-border bg-muted/30 flex flex-col items-center justify-center hover:bg-muted/50 transition-colors group">
                                <Upload className="w-5 h-5 2xl:w-6 2xl:h-6 text-muted-foreground group-hover:text-primary transition-colors mb-2" />
                                <span className="text-[10px] 2xl:text-xs text-muted-foreground font-medium group-hover:text-primary">Drop zone</span>
                            </div>
                            <div className="flex flex-col gap-2 w-12 2xl:w-16 shrink-0">
                                <div className="h-9 2xl:h-10 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center">
                                    <div className="w-5 2xl:w-6 h-1 rounded-full bg-pink-500/40"></div>
                                </div>
                                <div className="h-9 2xl:h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                    <div className="w-5 2xl:w-6 h-1 rounded-full bg-blue-500/40"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Floating Cards */}
                <div className="hidden xl:flex flex-col gap-6 absolute right-4 2xl:right-12 top-1/2 -translate-y-1/2 z-20 w-64 2xl:w-72">
                    {/* AI Twin Profile */}
                    <div className="bg-card/70 backdrop-blur-xl border border-border rounded-2xl p-4 shadow-xl -skew-y-3 rotate-3 hover:translate-y-[-5px] hover:skew-y-0 hover:rotate-0 transition-all duration-500 cursor-pointer relative overflow-hidden">
                        <div className="absolute right-0 top-0 w-32 h-32 bg-blue-500/10 blur-2xl rounded-full pointer-events-none"></div>
                        <div className="flex justify-between items-center mb-4 relative z-10">
                            <span className="text-[11px] 2xl:text-xs font-medium text-foreground">Your AI Twin Profile</span>
                            <div className="p-1.5 rounded bg-muted/50 border border-border">
                                <User className="w-3 h-3 text-muted-foreground" />
                            </div>
                        </div>
                        <div className="flex gap-4 relative z-10">
                            <div className="w-14 h-16 2xl:w-16 2xl:h-20 shrink-0 rounded-xl bg-gradient-to-b from-blue-500/10 to-purple-500/10 border border-border flex items-center justify-center overflow-hidden">
                                <User className="w-10 h-10 2xl:w-12 2xl:h-12 text-blue-500/70 mt-3" />
                            </div>
                            <div className="flex flex-col justify-center flex-1 gap-2 2xl:gap-3">
                                <div className="text-[9px] 2xl:text-[10px] text-muted-foreground leading-tight">Customizable avatar</div>
                                <div>
                                    <div className="flex justify-between text-[8px] 2xl:text-[9px] text-muted-foreground mb-1"><span>Subject Mastery</span></div>
                                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 w-[75%]"></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-[8px] 2xl:text-[9px] text-muted-foreground mb-1"><span>Learning Speed</span></div>
                                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-pink-500 to-purple-500 w-[90%]"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Flashcards */}
                    <div className="bg-card/70 backdrop-blur-xl border border-border rounded-2xl p-5 shadow-xl -skew-y-3 rotate-3 hover:translate-y-[-5px] hover:skew-y-0 hover:rotate-0 transition-all duration-500 cursor-pointer">
                        <span className="text-[11px] 2xl:text-xs font-medium text-foreground mb-4 block">Interactive Flashcards</span>
                        <div className="flex items-center justify-between">
                            <div className="relative w-20 h-24 2xl:w-24 2xl:h-28 ml-2">
                                <div className="absolute inset-0 bg-blue-500/10 rounded-xl border border-blue-500/20 rotate-12 origin-bottom-left shadow-md transition-transform hover:rotate-12 duration-300"></div>
                                <div className="absolute inset-0 bg-purple-500/10 rounded-xl border border-purple-500/20 rotate-6 origin-bottom-left shadow-md transition-transform hover:rotate-6 duration-300"></div>
                                <div className="absolute inset-0 bg-background rounded-xl border border-border backdrop-blur-sm flex flex-col items-center justify-center p-3 shadow-lg z-10 transition-transform hover:-translate-y-1 hover:rotate-0 duration-300">
                                    <div className="w-full h-1 bg-muted-foreground/30 rounded-full mb-3"></div>
                                    <div className="w-3/4 h-1 bg-muted-foreground/30 rounded-full mb-3"></div>
                                    <div className="w-1/2 h-1 bg-muted-foreground/30 rounded-full"></div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 2xl:gap-4">
                                <div className="flex items-center gap-2">
                                    <ArrowUp className="w-3 h-3 2xl:w-4 2xl:h-4 text-emerald-500" />
                                    <div className="flex flex-col">
                                        <span className="text-emerald-500 font-bold text-base 2xl:text-lg leading-none">0</span>
                                        <span className="text-[9px] 2xl:text-[10px] text-emerald-600/80 uppercase tracking-widest mt-0.5">Correct</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ArrowDown className="w-3 h-3 2xl:w-4 2xl:h-4 text-red-500" />
                                    <div className="flex flex-col">
                                        <span className="text-red-500 font-bold text-base 2xl:text-lg leading-none">0</span>
                                        <span className="text-[9px] 2xl:text-[10px] text-red-600/80 uppercase tracking-widest mt-0.5">Incorrect</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Central Focus */}
                <div className="container mx-auto max-w-2xl xl:max-w-3xl 2xl:max-w-4xl text-center relative z-10 flex-1 flex flex-col justify-center mb-20 md:mb-32">
                    <Badge variant="secondary" className="mb-6 px-4 py-1.5 rounded-full text-xs font-medium border border-primary/20 bg-primary/10 text-primary mx-auto inline-flex w-fit backdrop-blur-md">
                        <Star className="w-3.5 h-3.5 mr-2 inline" /> Introducing AI StudyBrain v2.0
                    </Badge>

                    <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold tracking-tight mb-6 md:mb-8 text-foreground drop-shadow-sm font-sans">
                        Master Any Subject <br className="hidden md:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                            with your AI Twin
                        </span>
                    </h1>

                    <p className="text-base md:text-lg text-muted-foreground mb-8 md:mb-10 max-w-xl 2xl:max-w-2xl mx-auto leading-relaxed font-light">
                        Turn your textbooks and PDFs into interactive notes, flashcards, and simulated interviews with your personalized AI tutor. Experience the future of learning today.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-20">
                        <Button onClick={() => navigate('/login')} size="lg" className="h-12 md:h-14 px-8 text-base md:text-lg rounded-full w-full sm:w-auto shadow-lg shadow-primary/20 transition-all hover:scale-105">
                            Start Learning Free
                        </Button>
                        <Button onClick={() => document.getElementById('demo-video')?.scrollIntoView({ behavior: 'smooth' })} size="lg" variant="outline" className="h-12 md:h-14 px-8 text-base md:text-lg rounded-full w-full sm:w-auto transition-all hover:scale-105 hover:bg-muted backdrop-blur-md">
                            <PlayCircle className="w-5 h-5 mr-2" />
                            Watch Demo
                        </Button>
                    </div>
                </div>

                {/* Bottom Interactive Feature Bar */}
                <div className="relative z-30 w-full max-w-4xl xl:max-w-5xl mx-auto mt-auto lg:absolute lg:bottom-12 lg:left-1/2 lg:-translate-x-1/2 px-4">
                    <div className="text-center mb-6 flex flex-col items-center hidden md:flex">
                        <span className="text-[10px] md:text-xs font-semibold tracking-widest text-muted-foreground uppercase">Experience the Future</span>
                        <div className="w-[1px] h-6 md:h-8 bg-gradient-to-b from-primary/50 to-transparent mt-2 md:mt-3"></div>
                    </div>

                    <div className="flex flex-wrap lg:flex-nowrap justify-center gap-2 md:gap-4 relative">
                        {/* Connecting tracking line background */}
                        <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-[1px] bg-border -translate-y-1/2 z-0"></div>

                        <div className="bg-card/80 backdrop-blur-xl border border-border px-4 md:px-5 py-3 md:py-4 rounded-2xl flex items-center gap-3 md:gap-4 relative z-10 hover:bg-muted/50 transition-colors cursor-pointer shadow-sm group">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform shrink-0">
                                <Pencil className="w-5 h-5 md:w-6 md:h-6" />
                            </div>
                            <span className="font-semibold text-xs md:text-sm text-foreground leading-tight">Personalized<br />Study Plans</span>
                        </div>

                        <div className="bg-card/80 backdrop-blur-xl border border-border px-4 md:px-5 py-3 md:py-4 rounded-2xl flex items-center gap-3 md:gap-4 relative z-10 hover:bg-muted/50 transition-colors cursor-pointer shadow-sm group">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-muted flex items-center justify-center border border-border relative group-hover:scale-110 transition-transform shrink-0">
                                <Mic className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground" />
                                <div className="absolute -top-1 -right-1 md:top-0 md:right-0 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse border border-background"></div>
                            </div>
                            <div className="flex flex-col">
                                <span className="font-semibold text-xs md:text-sm text-foreground">Simulated Interviews</span>
                                <span className="text-[9px] md:text-[10px] text-red-500 uppercase tracking-wider font-bold flex items-center gap-1 mt-0.5">
                                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse border-none"></span>
                                    LIVE REC
                                </span>
                            </div>
                        </div>

                        <div className="bg-card/80 backdrop-blur-xl border border-border px-4 md:px-5 py-3 md:py-4 rounded-2xl flex items-center gap-3 md:gap-4 relative z-10 hover:bg-muted/50 transition-colors cursor-pointer shadow-sm group">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-500/10 flex items-end justify-center pb-2 md:pb-2.5 gap-1 md:gap-1.5 border border-blue-500/20 group-hover:scale-110 transition-transform shrink-0">
                                <div className="w-1 md:w-1.5 h-2.5 md:h-3 bg-blue-500/50 rounded-t-sm"></div>
                                <div className="w-1 md:w-1.5 h-4 md:h-5 bg-blue-500/70 rounded-t-sm"></div>
                                <div className="w-1 md:w-1.5 h-6 md:h-7 bg-blue-500 rounded-t-sm"></div>
                            </div>
                            <span className="font-semibold text-xs md:text-sm text-foreground leading-tight">Progress<br />Tracking</span>
                        </div>

                        <div className="bg-card/80 backdrop-blur-xl border border-border px-4 md:px-5 py-3 md:py-4 rounded-2xl flex items-center gap-3 md:gap-4 relative z-10 hover:bg-muted/50 transition-colors cursor-pointer shadow-sm group">
                            <div className="relative group-hover:scale-110 transition-transform shrink-0">
                                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                                    <MessageCircle className="w-5 h-5 md:w-6 md:h-6 text-purple-500" />
                                </div>
                                <div className="absolute -top-1 -right-1 bg-primary border-2 border-background text-primary-foreground text-[9px] font-bold w-4 h-4 md:w-5 md:h-5 flex items-center justify-center rounded-full">3</div>
                            </div>
                            <div className="flex flex-col">
                                <span className="font-semibold text-xs md:text-sm text-foreground">Community Forum</span>
                                <span className="text-[10px] md:text-[11px] text-emerald-500 font-medium tracking-wide mt-0.5">Online Peers</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Video Banner Placeholder */}
            <div id="demo-video" className="container mx-auto max-w-5xl relative z-20 mt-12 hidden md:block animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 fill-mode-both">
                <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur-xl p-2 shadow-2xl relative group overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-blue-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="rounded-xl overflow-hidden relative aspect-video bg-muted/80 flex items-center justify-center border border-border/50">
                        <video
                            className="absolute inset-0 w-full h-full object-cover opacity-80"
                            autoPlay
                            loop
                            muted
                            playsInline
                        >
                            <source src="https://res.cloudinary.com/aipdfcloud/video/upload/v1772800375/Firefly_A_cinematic_high-fidelity_3D_motion_graphics_product_demo_for_an_AI_Learning_SaaS._Scene_1-_vprgij.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                        <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent pointer-events-none" />
                    </div>
                </div>
            </div>
            <br></br>
            <br></br>
            <br></br>

            {/* Stats Section */}
            <section className="py-12 border-y bg-muted/30">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border/50">
                        <div className="flex flex-col gap-1">
                            <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">50+</div>
                            <div className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mt-2">Active Learners</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">150+</div>
                            <div className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mt-2">PDFs Processed</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">15%</div>
                            <div className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mt-2">Grade Boost</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">24/7</div>
                            <div className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mt-2">AI Tutoring</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 px-4 bg-background">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">The Ultimate Learning Suite</h2>
                        <p className="text-muted-foreground">Everything you need to accelerate your comprehension and retention.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card className="bg-muted/40 border-border/50 shadow-sm md:col-span-2 overflow-hidden flex flex-col justify-between">
                            <CardHeader className="pb-2 text-left">
                                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                                    <Book className="w-6 h-6 text-primary" />
                                </div>
                                <CardTitle className="text-2xl">Instant Summaries & Flashcards</CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Automatically generate bite-sized summaries and visual flashcards from your textbook chapters and lecture slides.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-8 flex justify-center">
                                {/* Decorative graphic */}
                                <div className="w-full max-w-[300px] h-32 bg-gradient-to-t from-primary/20 to-transparent rounded-t-2xl border-x border-t border-primary/20 relative">
                                    <div className="absolute bottom-0 left-4 w-12 h-16 bg-primary/40 rounded-t-md"></div>
                                    <div className="absolute bottom-0 left-20 w-12 h-24 bg-primary/60 rounded-t-md"></div>
                                    <div className="absolute bottom-0 left-36 w-12 h-20 bg-primary/50 rounded-t-md"></div>
                                    <div className="absolute bottom-0 left-52 w-12 h-32 bg-primary rounded-t-md"></div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-muted/40 border-border/50 shadow-sm flex flex-col justify-between">
                            <CardHeader className="text-left">
                                <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                                    <MessageSquare className="w-6 h-6 text-blue-500" />
                                </div>
                                <CardTitle className="text-2xl">Chat with your Textbooks</CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Have an interactive conversation with any document. Ask questions and get instant, cited answers.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-8 flex justify-center pb-8">
                                <div className="w-24 h-24 rounded-full border-[8px] border-blue-500/20 flex items-center justify-center">
                                    <div className="w-16 h-16 bg-blue-500 rounded-full animate-pulse"></div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-muted/40 border-border/50 shadow-sm md:col-span-2 overflow-hidden flex flex-col justify-between group">
                            <CardHeader className="pb-2 text-left">
                                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4">
                                    <PlayCircle className="w-6 h-6 text-purple-500" />
                                </div>
                                <CardTitle className="text-2xl">3D Live Interview Avatar</CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Engage in a hyper-realistic interactive session with a responsive 3D avatar that listens and analyzes your verbal answers.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-8 flex flex-col items-center justify-center relative min-h-[160px]">
                                {/* 3D Interactive Mockup */}
                                <div className="w-56 h-40 bg-gradient-to-br from-purple-900 to-indigo-900 rounded-2xl shadow-xl flex items-center justify-center border border-purple-500/30 overflow-hidden relative group-hover:scale-[1.02] transition-transform duration-500">
                                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=300&auto=format&fit=crop')] bg-cover bg-center opacity-80 mix-blend-luminosity"></div>
                                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                        <span className="text-xs text-white font-medium tracking-wide">AI Listening...</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-muted/40 border-border/50 shadow-sm flex flex-col justify-between">
                            <CardHeader className="text-left">
                                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-4">
                                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                                </div>
                                <CardTitle className="text-2xl">AI Interview Grader</CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Get immediate feedback on your answers, tone, and confidence before the real test.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-8 flex justify-center pb-8">
                                <div className="w-24 h-24 rounded-full border-[4px] border-emerald-500/30 flex items-center justify-center relative">
                                    <div className="absolute inset-2 border-[2px] border-dashed border-emerald-500/50 rounded-full animate-[spin_10s_linear_infinite]"></div>
                                    <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                                    </div>
                                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/40">A+</div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-24 px-4 bg-muted/20 border-t">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Simple, Transparent Pricing</h2>
                        <p className="text-muted-foreground mb-8">Choose the plan that's right for your learning goals. No hidden fees, cancel anytime.</p>

                        <div className="inline-flex items-center gap-3 p-1 bg-background border rounded-full">
                            <span className={`px-4 py-1.5 text-sm font-medium ${!isYearly ? "text-foreground" : "text-muted-foreground"}`}>Monthly</span>
                            <button
                                onClick={() => setIsYearly(!isYearly)}
                                className="w-11 h-6 bg-primary rounded-full relative transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                            >
                                <span className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${isYearly ? "translate-x-5" : "translate-x-0"}`} />
                            </button>
                            <span className={`px-4 py-1.5 text-sm font-medium flex items-center gap-2 ${isYearly ? "text-foreground" : "text-muted-foreground"}`}>
                                Yearly <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">-10%</Badge>
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Free Plan */}
                        <Card className="p-8 bg-background border-border/50 shadow-sm flex flex-col items-start text-left">
                            <h3 className="text-2xl font-bold">Free Tier</h3>
                            <p className="text-muted-foreground mt-2 mb-6">Perfect for individuals starting their journey.</p>
                            <div className="flex items-baseline gap-2 mb-8 h-[60px]">
                                <span className="text-5xl font-extrabold">₹0</span>
                                <span className="text-muted-foreground font-medium">/mo</span>
                            </div>

                            <ul className="w-full space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>10 Credits</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>Basic PDF uploads</span>
                                </li>
                                <li className="flex items-center gap-3 font-medium text-muted-foreground">
                                    <div className="w-5 h-5 flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" /></div>
                                    <span>Limited Flashcards</span>
                                </li>
                            </ul>

                            <Button
                                className="w-full rounded-full h-12 text-md"
                                variant="secondary"
                                onClick={() => handleSubscribe('FREE')}
                            >
                                Get Started Free
                            </Button>
                        </Card>

                        {/* Basic Plan */}
                        <Card className="p-8 bg-background border-border/50 shadow-sm flex flex-col items-start text-left relative mt-4 md:mt-0">
                            <h3 className="text-2xl font-bold">Basic</h3>
                            <p className="text-muted-foreground mt-2 mb-6">Unlock essential AI generation features.</p>
                            <div className="flex flex-col gap-1 mb-8 h-[60px]">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-primary to-blue-600">₹{isYearly ? "2200" : "200"}</span>
                                    <span className="text-muted-foreground font-medium">{isYearly ? "/yr" : "/mo"}</span>
                                </div>
                                {isYearly && <span className="text-xs text-blue-500 font-medium tracking-wide">Save ₹200 annually!</span>}
                            </div>

                            <ul className="w-full space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>200 Credits</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>Standard AI models</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>Export to Notion/PDF</span>
                                </li>
                                <li className="flex items-center gap-3 font-medium text-muted-foreground">
                                    <div className="w-5 h-5 flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" /></div>
                                    <span>Basic Priority Support</span>
                                </li>
                            </ul>

                            <Button
                                className="w-full rounded-full h-12 text-md"
                                variant="outline"
                                onClick={() => handleSubscribe('BASIC')}
                                disabled={isProcessing}
                            >
                                {isProcessing ? 'Processing...' : 'Subscribe Basic'}
                            </Button>
                        </Card>

                        {/* Pro Plan */}
                        <Card className="p-8 bg-background border-primary shadow-lg shadow-primary/10 relative flex flex-col items-start text-left md:scale-105 z-10 border-2 mt-4 md:mt-0">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                                <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold uppercase tracking-wider">Most Popular</Badge>
                            </div>
                            <h3 className="text-2xl font-bold">Pro Plan</h3>
                            <p className="text-muted-foreground mt-2 mb-6">The ultimate suite for serious learners.</p>
                            <div className="flex flex-col gap-1 mb-8 h-[60px]">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-primary to-blue-600">₹{isYearly ? "5400" : "500"}</span>
                                    <span className="text-muted-foreground font-medium">{isYearly ? "/yr" : "/mo"}</span>
                                </div>
                                {isYearly && <span className="text-xs text-blue-500 font-medium tracking-wide">Save ₹600 annually!</span>}
                            </div>

                            <ul className="w-full space-y-4 mb-8 flex-1">
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>500 Credits</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>Advanced AI models</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>Priority Processing</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <CheckCircle className="w-5 h-5 text-primary" />
                                    <span>3D Active Recall & Avatars</span>
                                </li>
                            </ul>

                            <Button
                                className="w-full rounded-full h-12 text-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md"
                                onClick={() => handleSubscribe('PRO')}
                                disabled={isProcessing}
                            >
                                {isProcessing ? 'Processing...' : 'Upgrade to Pro'}
                            </Button>
                        </Card>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="py-24 px-4 bg-background border-t">
                <div className="container mx-auto max-w-6xl flex flex-col items-center">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">How AI StudyBrain Works</h2>
                        <p className="text-muted-foreground">A deep dive into the architecture powering your superhuman learning speeds.</p>
                    </div>

                    <div className="max-w-4xl w-full space-y-12 relative before:absolute before:inset-0 before:w-1 before:bg-gradient-to-b before:from-primary/20 before:to-primary/5 before:ml-6 md:before:mx-auto">

                        {/* Step 1: Login */}
                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 border-4 border-background shrink-0 z-10 md:order-1 md:group-odd:-ml-6 md:group-even:-mr-6 shadow-xl shadow-primary/30">
                                <LogIn className="w-5 h-5 text-primary" />
                            </div>
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-card border shadow-sm rounded-2xl p-6 hover:shadow-md transition-shadow">
                                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                                    1. JWT Authentication
                                </h3>
                                <p className="text-muted-foreground leading-relaxed text-sm">
                                    Create an account or login instantly using Google OAuth. Under the hood, we issue secure HTTP-only refresh tokens and short-lived access tokens via our Django REST Framework backend to ensure your sessions are both seamless and highly secure.
                                </p>
                            </div>
                            {/* Decorative Element */}
                            <div className="hidden md:flex w-[calc(50%-3rem)] justify-center items-center opacity-40 hover:opacity-100 transition-opacity duration-500">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
                                    <Key className="w-32 h-32 text-primary relative z-10 animate-pulse" strokeWidth={1} />
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Pricing */}
                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group -mt-6">
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/20 border-4 border-background shrink-0 z-10 md:order-1 md:group-odd:-ml-6 md:group-even:-mr-6 shadow-xl shadow-blue-500/30">
                                <CreditCard className="w-5 h-5 text-blue-500" />
                            </div>
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-card border shadow-sm rounded-2xl p-6 hover:shadow-md transition-shadow">
                                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                                    2. Flexible Plans (Razorpay)
                                </h3>
                                <p className="text-muted-foreground leading-relaxed text-sm">
                                    Stick to the Free Tier to explore basic PDF analysis, or instantly upgrade to the Pro Plan via our secure Razorpay integration. Our cryptographic signature verification ensures bad actors cannot spoof payments, instantly syncing your purchased credits to your Dashboard UI.
                                </p>
                            </div>
                            {/* Decorative Element */}
                            <div className="hidden md:flex w-[calc(50%-3rem)] justify-center items-center opacity-40 hover:opacity-100 transition-opacity duration-500">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full"></div>
                                    <Zap className="w-32 h-32 text-blue-500 relative z-10 animate-bounce" strokeWidth={1} />
                                </div>
                            </div>
                        </div>

                        {/* Step 3: Document Uploads & Redis */}
                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group -mt-6">
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-500/20 border-4 border-background shrink-0 z-10 md:order-1 md:group-odd:-ml-6 md:group-even:-mr-6 shadow-xl shadow-red-500/30">
                                <Database className="w-5 h-5 text-red-500" />
                            </div>
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-card border shadow-sm rounded-2xl p-6 hover:shadow-md transition-shadow relative overflow-hidden">
                                <div className="absolute -right-4 -bottom-4 opacity-10 blur-sm pointer-events-none">
                                    <Database className="w-32 h-32" />
                                </div>
                                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                                    3. Blazing Fast Redis Caching
                                </h3>
                                <p className="text-muted-foreground leading-relaxed text-sm">
                                    When you upload a PDF, we don't just store it in PostgreSQL. The extracted text and vector embeddings are instantly cached in an in-memory <strong>Redis Data Store</strong>. This ensures that when you switch between Flashcards, Notes, and Quizzes, the UI renders the context almost instantaneously rather than waiting for cold database reads.
                                </p>
                            </div>
                            {/* Decorative Element */}
                            <div className="hidden md:flex w-[calc(50%-3rem)] justify-center items-center opacity-40 hover:opacity-100 transition-opacity duration-500">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-red-500/20 blur-3xl rounded-full translate-x-4 -translate-y-4"></div>
                                    <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full -translate-x-4 translate-y-4"></div>
                                    <Database className="w-32 h-32 text-red-400 relative z-10" strokeWidth={1} />
                                </div>
                            </div>
                        </div>

                        {/* Step 4: AI Generation */}
                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group -mt-6">
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-purple-500/20 border-4 border-background shrink-0 z-10 md:order-1 md:group-odd:-ml-6 md:group-even:-mr-6 shadow-xl shadow-purple-500/30">
                                <FileText className="w-5 h-5 text-purple-500" />
                            </div>
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-card border shadow-sm rounded-2xl p-6 hover:shadow-md transition-shadow">
                                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                                    4. The Study Suite
                                </h3>
                                <p className="text-muted-foreground leading-relaxed text-sm mb-4">
                                    We route your cached document data to our async LLM Workers to generate targeted learning materials:
                                </p>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div><strong>Summary:</strong> Executive overviews of core concepts.</li>
                                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div><strong>Flashcards:</strong> 3D interactive CSS cards for active recall.</li>
                                    <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div><strong>Notes:</strong> Markdown parsed beautifully, including dynamic Mermaid architecture diagrams.</li>
                                </ul>
                            </div>
                            {/* Decorative Element */}
                            <div className="hidden md:flex w-[calc(50%-3rem)] justify-center items-center opacity-40 hover:opacity-100 transition-opacity duration-500">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full"></div>
                                    <BrainCircuit className="w-32 h-32 text-purple-400 relative z-10 animate-pulse" strokeWidth={1} />
                                </div>
                            </div>
                        </div>

                        {/* Step 5: SBERT Grading */}
                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group -mt-6">
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/20 border-4 border-background shrink-0 z-10 md:order-1 md:group-odd:-ml-6 md:group-even:-mr-6 shadow-xl shadow-emerald-500/30">
                                <Network className="w-5 h-5 text-emerald-500" />
                            </div>
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-gradient-to-br from-emerald-950/20 to-teal-900/10 border-emerald-500/20 border shadow-sm rounded-2xl p-6 hover:shadow-md transition-shadow">
                                <h3 className="text-xl font-bold mb-3 flex items-center gap-2 text-emerald-500">
                                    5. Live SBERT Interview Grader
                                </h3>
                                <p className="text-muted-foreground leading-relaxed text-sm">
                                    During the interactive 3D Avatar Interview, our engine isn't just listening—it's mathematically comparing your verbal responses to the textbook source material. By employing an <strong>SBERT (Sentence-BERT)</strong> model, we convert your answers into dense vector embeddings and calculate the cosine similarity against the ideal answer. This allows us to provide an incredibly accurate, AI-driven grade on your comprehension in real-time.
                                </p>
                            </div>
                            {/* Decorative Element */}
                            <div className="hidden md:flex w-[calc(50%-3rem)] justify-center items-center opacity-40 hover:opacity-100 transition-opacity duration-500">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full"></div>
                                    <Activity className="w-32 h-32 text-emerald-400 relative z-10" strokeWidth={1} />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Footer CTA */}
            <section className="py-24 px-4 bg-background">
                <div className="container mx-auto max-w-4xl text-center">
                    <div className="bg-gradient-to-br from-indigo-50/50 to-blue-50/50 dark:from-indigo-950/20 dark:to-blue-950/20 border rounded-3xl p-12 relative overflow-hidden">

                        <div className="relative z-10">
                            <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to transform your<br />learning journey?</h2>
                            <p className="text-muted-foreground mb-10 max-w-2xl mx-auto text-lg">
                                Join hundreds of students and professionals who are using StudyBrain AI to master complex subjects in half the time.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <Button onClick={() => navigate('/login')} size="lg" className="rounded-full h-14 px-8 bg-blue-600 hover:bg-blue-700 text-white">Get Started for Free</Button>
                                <Button onClick={() => navigate('/support2')} size="lg" variant="outline" className="rounded-full h-14 px-8 border-border">Contact Sales</Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Simple Footer */}
            <footer className="py-12 border-t bg-background">
                <div className="container mx-auto px-4 max-w-6xl grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
                    <div className="col-span-2 md:col-span-1">
                        <div className="flex items-center gap-2 mb-4">
                            <Brain className="h-6 w-6 text-primary" />
                            <span className="font-bold text-xl">AI StudyBrain</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-6">
                            The AI native learning platform designed to help you understand better and learn faster.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-4">Product</h4>
                        <ul className="space-y-3 text-sm text-muted-foreground leading-normal">
                            <li><a href="#features" className="hover:text-foreground">Features</a></li>
                            <li><a href="#pricing" className="hover:text-foreground">Pricing</a></li>
                            <li><a href="#" className="hover:text-foreground">Changelog</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-4">Company</h4>
                        <ul className="space-y-3 text-sm text-muted-foreground leading-normal">
                            <li><Link to="/about" className="hover:text-foreground">About Us</Link></li>
                            <li><Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
                            <li><Link to="/terms" className="hover:text-foreground">Terms of Service</Link></li>
                        </ul>
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <h4 className="font-semibold mb-4">Subscribe to our newsletter</h4>
                        <div className="flex items-center gap-2">
                            <input type="email" placeholder="mail@example.com" className="bg-muted p-2.5 rounded-md flex-1 text-sm border-0 focus:ring-2 focus:ring-primary outline-none" />
                            <Button size="sm" className="h-[44px] rounded-md px-4 bg-primary text-primary-foreground">Join</Button>
                        </div>
                    </div>
                </div>
                <div className="container mx-auto px-4 max-w-6xl text-center text-sm text-muted-foreground pt-8 border-t border-border/50">
                    © 2026 AI StudyBrain. All rights reserved.
                </div>
            </footer>
        </div>
    )
}
