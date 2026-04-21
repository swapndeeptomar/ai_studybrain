import React from "react"
import {
    BookOpen,
    ShieldCheck,
    CreditCard,
    FileText,
    Search,
    Zap,
    Brain,
    Mic,
    Activity,
    Lightbulb,
    AlertCircle,
    CheckCircle2,
    Database,
    HelpCircle,
    LayoutDashboard
} from "lucide-react"
import { Card, CardContent } from "../components/ui/card"
import { useAuth } from "../context/AuthContext"

export default function Documentation() {
    const { isAuthenticated } = useAuth()
    
    return (
        <div className={`max-w-7xl mx-auto px-4 ${isAuthenticated ? "py-6" : "pt-32 pb-20"} space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500`}>
            {/* Header Area */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
                        <BookOpen className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight">User Documentation</h1>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Master the AI Learning Assistant platform with our comprehensive guide.</p>
                    </div>
                </div>
                <div className="h-1 w-20 bg-primary/20 rounded-full mt-2" />
            </div>

            {/* Welcome Section */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/5 via-transparent to-blue-500/5 border p-8 md:p-12">
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
                <div className="relative z-10 max-w-3xl">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                        <Zap className="w-6 h-6 text-primary" />
                        📘 AI Learning Assistant: Comprehensive User Guide
                    </h2>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                        Welcome to the official documentation for the AI Learning Assistant. This guide will walk you through every stage of your journey, from your first login to mastering complex subjects through our AI-driven Interview Module.
                    </p>
                </div>
            </section>

            {/* 1. Onboarding & Account Management */}
            <section className="space-y-6">
                <div className="flex items-center gap-3 border-b pb-4">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 font-bold text-sm">1</div>
                    <h3 className="text-xl font-bold">Onboarding & Account Management</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800">
                        <CardContent className="p-6">
                            <h4 className="font-bold flex items-center gap-2 mb-3">
                                <ShieldCheck className="w-5 h-5 text-primary" />
                                1.1 Authentication & Security
                            </h4>
                            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                                <p><strong className="text-foreground">Creating an Account:</strong> Sign up using your email and a secure password, or use Google One-Tap for instant access.</p>
                                <p><strong className="text-foreground">Security:</strong> We utilize industry-standard JWT (JSON Web Tokens) to ensure your data and study materials remain private and accessible only to you.</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800">
                        <CardContent className="p-6">
                            <h4 className="font-bold flex items-center gap-2 mb-3">
                                <CreditCard className="w-5 h-5 text-blue-500" />
                                1.2 Subscription Plans & Payments
                            </h4>
                            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                                <p><strong className="text-foreground">Free Tier:</strong> Get a taste of the platform with limited daily credits and basic AI generation.</p>
                                <p><strong className="text-foreground">Basic & Pro Plans:</strong> Unlock higher credit limits, advanced RAG depth, and priority processing.</p>
                                <p><strong className="text-foreground">Payment Processing:</strong> All transactions are handled securely via <span className="text-primary font-bold">Razorpay</span>. Once payment is confirmed, credits are injected into your account in real-time.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* 2. Document & Topic Management */}
            <section className="space-y-6">
                <div className="flex items-center gap-3 border-b pb-4">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold text-sm">2</div>
                    <h3 className="text-xl font-bold">Document & Topic Management</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Database className="w-24 h-24" />
                        </div>
                        <CardContent className="p-6">
                            <h4 className="font-bold flex items-center gap-2 mb-3">
                                <FileText className="w-5 h-5 text-emerald-500" />
                                2.1 Uploading PDFs
                            </h4>
                            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                                <p>Our system doesn't just "store" your PDF; it "understands" it.</p>
                                <p><strong className="text-foreground">How to Upload:</strong> Navigate to the "My Library" tab and click the "Upload PDF" area.</p>
                                <p><strong className="text-foreground">Processing:</strong> We perform text extraction and Vector Embedding, turning your document into a mathematical map our AI uses to answer questions about your content.</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800">
                        <CardContent className="p-6">
                            <h4 className="font-bold flex items-center gap-2 mb-3">
                                <Search className="w-5 h-5 text-amber-500" />
                                2.2 Learning by Topic
                            </h4>
                            <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                                <p>Don't have a PDF? No problem.</p>
                                <p><strong className="text-foreground">Direct Entry:</strong> Enter any subject (e.g., "Photosynthesis") into the search bar.</p>
                                <p><strong className="text-foreground">AI Synthesis:</strong> The AI scours its internal knowledge base to generate a structured curriculum for you as if you had uploaded a textbook.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* 3. The Study Hub: Generated Assets */}
            <section className="space-y-6">
                <div className="flex items-center gap-3 border-b pb-4">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 font-bold text-sm">3</div>
                    <h3 className="text-xl font-bold">The Study Hub: Generated Assets</h3>
                </div>
                <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800">
                    <CardContent className="p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-muted/50 border-b">
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground w-1/4">Feature</th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground w-1/4">Purpose</th>
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground w-2/4">How to Use</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-sm">AI Summary</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Quick Overview</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Use this for a 2-minute refresh before an exam.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-sm">Comprehensive Notes</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Deep Learning</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Traditional structured format with bullet points and bold terms.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-sm">Flashcards</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Active Recall</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Hover or click to flip. Great for memorizing vocabulary and dates.</td>
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-sm">Interactive Quiz</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">Self-Testing</td>
                                        <td className="px-6 py-4 text-sm text-muted-foreground">A 10-question MCQ set. Submit to see your score and explanations.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </section>

            {/* 4. Advanced Feature: The AI Interviewer */}
            <section className="space-y-6">
                <div className="flex items-center gap-3 border-b pb-4">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500 font-bold text-sm">4</div>
                    <h3 className="text-xl font-bold">Advanced Feature: The AI Interviewer</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800 col-span-1">
                        <CardContent className="p-6 text-center">
                            <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 mx-auto mb-4">
                                <Zap className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold mb-2">4.1 Starting the Session</h4>
                            <p className="text-sm text-muted-foreground">Click "Launch Interview" on any document. Choose difficulty level (Beginner, Intermediate, Hard).</p>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800 col-span-1">
                        <CardContent className="p-6 text-center">
                            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                                <Mic className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold mb-2">4.2 Multimodal Responses</h4>
                            <p className="text-sm text-muted-foreground">Type standard text or use the Microphone icon for Speech-to-Text performance.</p>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-md transition-shadow bg-card border-slate-200 dark:border-slate-800 col-span-1 border-primary/20 bg-primary/[0.02]">
                        <CardContent className="p-6 text-center">
                            <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 mx-auto mb-4">
                                <Activity className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold mb-2">4.3 Background Grading</h4>
                            <p className="text-sm text-muted-foreground italic">Powered by our Celery & SBERT Engine for real-time semantic scoring.</p>
                        </CardContent>
                    </Card>
                </div>
                <div className="bg-muted/40 rounded-2xl p-6 border text-sm text-muted-foreground">
                    <p><strong className="text-foreground">The Flow:</strong> When you submit, the system instantly moves to the next question. Watch the real-time sidebar for loading spinners. Once our SBERT model finish comparison, get a Semantic Similarity Score (0-100%) and AI critique.</p>
                </div>
            </section>

            {/* 5. Analytics & Performance Tracking */}
            <section className="space-y-6">
                <div className="flex items-center gap-3 border-b pb-4">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-500 font-bold text-sm">5</div>
                    <h3 className="text-xl font-bold">Analytics & Performance Tracking</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { title: "Subject Mastery", desc: "Radar chart of document quiz scores.", icon: LayoutDashboard, color: "text-cyan-500" },
                        { title: "Confidence Score", desc: "Based on interview similarity results.", icon: Activity, color: "text-emerald-500" },
                        { title: "Credit Usage", desc: "Transparent transaction and usage log.", icon: CreditCard, color: "text-blue-500" },
                        { title: "Time-on-Task", desc: "Active engagement hours tracking.", icon: Zap, color: "text-amber-500" }
                    ].map((item, idx) => (
                        <div key={idx} className="bg-card border rounded-xl p-4 text-center hover:bg-muted/30 transition-colors">
                            <item.icon className={`w-5 h-5 ${item.color} mx-auto mb-2`} />
                            <h5 className="font-bold text-xs mb-1 truncate">{item.title}</h5>
                            <p className="text-[10px] text-muted-foreground leading-tight">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. Best Practices & 7. Troubleshooting */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-12">
                <section className="space-y-6">
                    <div className="flex items-center gap-3 border-b pb-4">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 font-bold text-sm">6</div>
                        <h3 className="text-xl font-bold">Best Practices for Results</h3>
                    </div>
                    <div className="space-y-4">
                        <div className="flex gap-4 p-4 bg-muted/20 rounded-xl border-l-4 border-amber-500">
                            <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
                            <div className="text-sm">
                                <p className="font-bold mb-1">Use High-Quality PDFs</p>
                                <p className="text-muted-foreground leading-relaxed">Ensure PDFs are "Text-Selectable." Scanned images without OCR may result in poor generation quality.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 p-4 bg-muted/20 rounded-xl border-l-4 border-emerald-500">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            <div className="text-sm">
                                <p className="font-bold mb-1">Be Specific in Interviews</p>
                                <p className="text-muted-foreground leading-relaxed">The more context you provide, the higher your Semantic Similarity Score will be.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="flex items-center gap-3 border-b pb-4">
                        <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive font-bold text-sm">7</div>
                        <h3 className="text-xl font-bold">Troubleshooting</h3>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                            <p><strong className="text-foreground">"Task Pending" for too long:</strong> Refresh the page. Sometimes the background worker connection can flicker.</p>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                            <p><strong className="text-foreground">Payment not showing:</strong> Check Transaction History in settings. Credits sync shortly after Razorpay confirmation.</p>
                        </div>
                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                            <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                            <p><strong className="text-foreground">Microphone not working:</strong> Ensure browser has microphone permissions allowed in the address bar.</p>
                        </div>
                        <div className="mt-4 p-4 bg-primary/5 rounded-xl flex items-center gap-3">
                            <HelpCircle className="w-5 h-5 text-primary" />
                            <p className="text-xs font-medium">Need more help? Visit our <span className="text-primary font-bold underline cursor-pointer">Support</span> page.</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}
