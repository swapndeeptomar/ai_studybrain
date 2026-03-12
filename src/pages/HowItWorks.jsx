import { LogIn, CreditCard, FileText, Bot, Database, Network, Key, Zap, BrainCircuit, Activity } from "lucide-react"

export default function HowItWorks() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 flex flex-col items-center bg-background">
            <div className="max-w-5xl w-full text-center mb-20">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
                    How <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">AI StudyBrain</span> Works
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                    A deep dive into the architecture powering your superhuman learning speeds, from secure authentication to sub-millisecond document caching.
                </p>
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
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group -mt-6 pb-12">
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
    )
}
