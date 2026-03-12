import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { HelpCircle, Mail, MessageSquare, Phone, MapPin, Send, ChevronDown, BookOpen, ExternalLink, Activity } from "lucide-react"

export default function Support2() {
    const [openFaq, setOpenFaq] = useState(0)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    const faqs = [
        {
            question: "How does the AI Summary tool work?",
            answer: "Our AI engine safely reads your uploaded documents and uses state-of-the-art LLMs to extract core concepts, definitions, and key takeaways, structuring them into an easy-to-read markdown format."
        },
        {
            question: "Are my uploaded documents private?",
            answer: "Absolutely. Documents are only accessible to your authenticated session. We never use your personal study materials to train public AI models."
        },
        {
            question: "What happens when I run out of credits?",
            answer: "Free tier users receive a set number of credits per month. If you run out, you can wait for the reset at the beginning of the next billing cycle, or upgrade to our Elite plan for increased limits."
        },
        {
            question: "Can I export my flashcards?",
            answer: "Currently, flashcards are natively integrated into the Study Brain ecosystem for spaced-repetition testing. Export functionality (like CSV to Anki) is on our roadmap for Q3."
        }
    ]

    const handleSubmit = (e) => {
        e.preventDefault()
        setIsSubmitting(true)
        // Dummy timeout to simulate API call
        setTimeout(() => {
            setIsSubmitting(false)
            setSubmitted(true)
            setTimeout(() => setSubmitted(false), 5000)
        }, 1500)
    }

    return (
        <div className="max-w-6xl mx-auto px-4 pt-24 md:pt-28 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-3">
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-3">
                        <HelpCircle className="w-8 h-8 text-primary" />
                        Help & Support
                    </h1>
                    <p className="text-muted-foreground max-w-2xl text-base leading-relaxed">
                        Need assistance? Browse our FAQs, check system status, or drop us a direct message. Our team is here to help you maximize your study sessions.
                    </p>
                </div>
            </div>

            {/* Quick Link Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-border/50 bg-card/40 hover:bg-card/60 transition-colors cursor-pointer group">
                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Documentation</h3>
                            <p className="text-sm text-muted-foreground mt-1">Read detailed guides on utilizing the AI.</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-border/50 bg-card/40 hover:bg-card/60 transition-colors cursor-pointer group">
                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <MessageSquare className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Community Forum</h3>
                            <p className="text-sm text-muted-foreground mt-1">Join the Discord and study together.</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-border/50 bg-card/40 hover:bg-card/60 transition-colors cursor-pointer group">
                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">System Status</h3>
                            <p className="text-sm text-muted-foreground mt-1">All engines operational (100% Uptime).</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-4">

                {/* Left Column: Direct Contact Form */}
                <div className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold mb-2">Send us a message</h2>
                        <p className="text-muted-foreground">Fill out the form below and our support team will get back to you within 24 hours.</p>
                    </div>

                    <Card className="border-border/50 shadow-sm bg-card/20">
                        <CardContent className="p-6 sm:p-8">
                            {submitted ? (
                                <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-in zoom-in-95 duration-300">
                                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mb-2">
                                        <Send className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-emerald-500">Message Sent!</h3>
                                    <p className="text-muted-foreground">Thanks for reaching out. We've received your query and will be in touch shortly.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="space-y-2">
                                        <label htmlFor="name" className="text-sm font-medium">Name</label>
                                        <input
                                            id="name"
                                            type="text"
                                            required
                                            className="w-full h-11 px-4 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="email" className="text-sm font-medium">Email Address</label>
                                        <input
                                            id="email"
                                            type="email"
                                            required
                                            className="w-full h-11 px-4 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="subject" className="text-sm font-medium">Subject</label>
                                        <select
                                            id="subject"
                                            className="w-full h-11 px-4 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all cursor-pointer appearance-none"
                                        >
                                            <option value="general">General Inquiry</option>
                                            <option value="billing">Billing Issue</option>
                                            <option value="bug">Report a Bug</option>
                                            <option value="feature">Feature Request</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="message" className="text-sm font-medium">Message</label>
                                        <textarea
                                            id="message"
                                            required
                                            rows="5"
                                            className="w-full p-4 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                                            placeholder="How can we help you today?"
                                        ></textarea>
                                    </div>
                                    <Button
                                        type="submit"
                                        className="w-full h-12 text-base font-bold shadow-lg mt-2"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                Send Message <Send className="w-4 h-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>

                    {/* Direct Contact Info */}
                    <div className="flex flex-col sm:flex-row gap-6 pt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                                <Mail className="w-5 h-5 text-slate-400" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">Email</p>
                                <p className="text-sm text-muted-foreground">support@studybrain.ai</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                                <MapPin className="w-5 h-5 text-slate-400" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">Office</p>
                                <p className="text-sm text-muted-foreground">Indore, India</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: FAQs */}
                <div className="space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold mb-2">Frequently Asked Questions</h2>
                        <p className="text-muted-foreground">Quick answers to common questions about using the platform.</p>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <div
                                key={idx}
                                className={`rounded-xl border transition-all duration-300 overflow-hidden ${openFaq === idx ? 'bg-card border-primary/50 shadow-md transform scale-[1.01]' : 'bg-card/20 border-border/50 hover:border-slate-700'}`}
                            >
                                <button
                                    onClick={() => setOpenFaq(idx === openFaq ? -1 : idx)}
                                    className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                                >
                                    <span className="font-semibold pr-8">{faq.question}</span>
                                    <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-300 shrink-0 ${openFaq === idx ? 'rotate-180 text-primary' : ''}`} />
                                </button>

                                <div
                                    className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${openFaq === idx ? 'max-h-48 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}
                                >
                                    <p className="text-slate-400 leading-relaxed text-sm">
                                        {faq.answer}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Still need help callout */}
                    <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/20 text-center space-y-4">
                        <h4 className="text-lg font-bold text-indigo-50">Still can't find your answer?</h4>
                        <p className="text-indigo-200/70 text-sm max-w-sm mx-auto">
                            Our team monitors the discord server 24/7. Jump into the community and ask the founders directly!
                        </p>
                        <Button variant="outline" className="mt-2 bg-transparent hover:bg-indigo-500/20 border-indigo-500/30 text-indigo-300 transition-colors">
                            Join Discord <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                    </div>

                </div>
            </div>
        </div>
    )
}
