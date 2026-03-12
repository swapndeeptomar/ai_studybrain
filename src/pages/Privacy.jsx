import { Shield } from "lucide-react"

export default function Privacy() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-3xl mx-auto space-y-10">
                <div className="space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                        <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Privacy Policy</h1>
                    <p className="text-muted-foreground text-lg">Last updated: March 2, 2026</p>
                </div>

                <div className="prose dark:prose-invert max-w-none prose-slate space-y-8 text-slate-900 dark:text-slate-300 leading-relaxed md:text-lg">
                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">1. Introduction</h2>
                        <p>
                            At AI StudyBrain , we respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our application and tell you about your privacy rights and how the law protects you.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">2. Information We Collect</h2>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Identity Data:</strong> includes username, email address, and profile picture.</li>
                            <li><strong>Transaction Data:</strong> includes details about payments to and from you and other details of products and services you have purchased from us, processed securely via Razorpay.</li>
                            <li><strong>Document Data:</strong> text extracted from PDFs securely processed by our Document Service. We do not use your personal documents to train base AI models.</li>
                            <li><strong>Technical Data:</strong> includes internet protocol (IP) address, login data, browser type and version.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">3. How We Use Your Data</h2>
                        <p>
                            We use your data specifically to provide the AI learning services you've requested. The SBERT model analyzes your inputs during quizzes and interviews strictly in-memory to provide real-time grading and feedback. Your active session context is heavily cached using Redis to ensure blazing-fast generation times, and these temporary caches are cleared when your session expires or when explicitly wiped.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">4. Third-Party Services</h2>
                        <p>
                            We employ external endpoints (such as Google OAuth for login, Cloudinary for secure file storage, and Razorpay for payment processing). We do not control these third-party websites and are not responsible for their privacy statements.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 tracking-tight">5. Data Security</h2>
                        <p>
                            We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way. All communications between the client and our Django backend are encrypted using HTTPS.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
