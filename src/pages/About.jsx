import { Brain } from "lucide-react"

export default function About() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-4xl mx-auto space-y-12 text-center md:text-left">
                <div className="border border-border/50 bg-card/40 rounded-3xl p-8 md:p-12 shadow-sm flex flex-col md:flex-row gap-10 items-center">
                    <div className="w-32 h-32 md:w-48 md:h-48 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
                        <Brain className="w-16 h-16 md:w-24 md:h-24 text-white" />
                    </div>
                    <div className="flex-1 space-y-4 text-left">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-500">
                            About AI StudyBrain
                        </h1>
                        <p className="text-xl text-slate-900 dark:text-slate-300 leading-relaxed font-medium">
                            Built by Lumina AI Technologies, our mission is to dramatically accelerate human learning using the precise application of generative artificial intelligence and high-speed architecture.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mt-16">
                    <div className="bg-muted/30 p-8 rounded-2xl border border-border/50">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">The Problem</h3>
                        <p className="text-slate-900 dark:text-slate-300 leading-relaxed">
                            Traditional studying is incredibly inefficient. Students spend hours blindly highlighting PDFs or mindlessly re-reading textbooks in a passive state, leading to poor retention and exam anxiety.
                        </p>
                    </div>

                    <div className="bg-muted/30 p-8 rounded-2xl border border-border/50">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">Our Architecture</h3>
                        <p className="text-slate-900 dark:text-slate-300 leading-relaxed">
                            We don't just wrap standard LLM APIs. Our infrastructure combines asynchronous worker queues for deep document parsing, strict Redis caching layers to deliver your flashcards without latency, and embedded SBERT networks to mathematically grade your interview responses in real-time.
                        </p>
                    </div>
                </div>

                <div className="text-center pt-8 border-t border-border/50">
                    <p className="text-muted-foreground font-medium uppercase tracking-widest text-sm mb-4">Backed By the Best</p>
                    <div className="flex justify-center flex-wrap gap-8 opacity-50 grayscale select-none">
                        <div className="text-2xl font-bold tracking-tighter">Django</div>
                        <div className="text-2xl font-bold tracking-tighter">React</div>
                        <div className="text-2xl font-bold tracking-tighter">Redis Labs</div>
                        <div className="text-2xl font-bold tracking-tighter">PostgreSQL</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
