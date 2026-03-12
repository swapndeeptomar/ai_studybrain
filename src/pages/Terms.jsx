import { FileText } from "lucide-react"

export default function Terms() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-3xl mx-auto space-y-10">
                <div className="space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                        <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Terms of Service</h1>
                    <p className="text-muted-foreground text-lg">Effective Date: March 2, 2026</p>
                </div>

                <div className="prose dark:prose-invert max-w-none prose-slate space-y-8 text-slate-900 dark:text-slate-300 leading-relaxed md:text-lg">
                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">1. Acceptance of Terms</h2>
                        <p>
                            By registering an account with AI StudyBrain, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you do not have permission to access the Service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">2. Credits & Subscriptions</h2>
                        <p>
                            Our service utilizes a credit-based system. Credits are consumed when utilizing our AI generation services (Summary, Notes, Flashcards, and Graded Interviews).
                        </p>
                        <ul className="list-disc pl-5 space-y-2 mt-4">
                            <li>Payments made via Razorpay are final and non-refundable unless explicitly mandated by local regulations.</li>
                            <li>Upgrading to a "Pro" plan grants an immediate allocation of credits alongside elevated queue priority for the LLM Engine Worker.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">3. User Conduct</h2>
                        <p>
                            You agree not to upload any documents that contain strictly confidential corporate data, illegally obtained content, or malicious payloads designed to subvert the Document Service parsing logic. The SBERT scoring algorithm and AI Grader models are proprietary; attempting to reverse-engineer these endpoints is strictly prohibited.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">4. Service Availability</h2>
                        <p>
                            While we heavily utilize Redis caching to provide near 99.9% uptime and instantaneous responses, AI StudyBrain is provided "AS IS". We do not guarantee that the LLM engine will never experience latency spikes during peak academic hours.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
