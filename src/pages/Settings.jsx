import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { useTheme } from "../components/theme-provider"
import { Link } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Settings as SettingsIcon, Moon, Sun, Monitor, CreditCard, Shield, User, Bell, ChevronRight, CheckCircle2, Zap, AlertCircle } from "lucide-react"

export default function Settings() {
    const { user } = useAuth()
    const { theme, setTheme } = useTheme()

    // Local state for dummy toggles to make UI feel interactive
    const [emailAlerts, setEmailAlerts] = useState(true)
    const [weeklyReport, setWeeklyReport] = useState(false)

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header Area */}
            <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-3">
                    <SettingsIcon className="w-8 h-8 text-primary" />
                    Account Settings
                </h1>
                <p className="text-muted-foreground max-w-2xl text-base leading-relaxed">
                    Manage your preferences, appearance, and subscription details to customize your AI Study Brain experience.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Preferences & Appearance */}
                <div className="lg:col-span-1 space-y-8">

                    {/* Appearance Section */}
                    <Card className="border-border/50 shadow-sm bg-card/40 overflow-hidden">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Sun className="w-5 h-5 text-primary" /> Appearance
                            </CardTitle>
                            <CardDescription>Customize the application theme</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    onClick={() => setTheme("light")}
                                    className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border-2 transition-all ${theme === "light"
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border/50 hover:bg-muted text-muted-foreground hover:border-border"
                                        }`}
                                >
                                    <Sun className="w-6 h-6 mb-2" />
                                    <span className="text-xs font-semibold">Light</span>
                                </button>
                                <button
                                    onClick={() => setTheme("dark")}
                                    className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border-2 transition-all ${theme === "dark"
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border/50 hover:bg-muted text-muted-foreground hover:border-border"
                                        }`}
                                >
                                    <Moon className="w-6 h-6 mb-2" />
                                    <span className="text-xs font-semibold">Dark</span>
                                </button>
                                <button
                                    onClick={() => setTheme("system")}
                                    className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border-2 transition-all ${theme === "system"
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border/50 hover:bg-muted text-muted-foreground hover:border-border"
                                        }`}
                                >
                                    <Monitor className="w-6 h-6 mb-2" />
                                    <span className="text-xs font-semibold">System</span>
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Notifications Section */}
                    <Card className="border-border/50 shadow-sm bg-card/40 overflow-hidden">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Bell className="w-5 h-5 text-blue-500" /> Notifications
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-sm font-semibold">Email Alerts</p>
                                    <p className="text-xs text-muted-foreground">Receive updates on new AI features.</p>
                                </div>
                                <button
                                    onClick={() => setEmailAlerts(!emailAlerts)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${emailAlerts ? 'bg-primary' : 'bg-slate-700'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${emailAlerts ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5">
                                    <p className="text-sm font-semibold">Weekly Summary</p>
                                    <p className="text-xs text-muted-foreground">Get a digest of your study progress.</p>
                                </div>
                                <button
                                    onClick={() => setWeeklyReport(!weeklyReport)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${weeklyReport ? 'bg-primary' : 'bg-slate-700'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${weeklyReport ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        </CardContent>
                    </Card>

                </div>

                {/* Right Column: Profile & Subscription */}
                <div className="lg:col-span-2 space-y-8">

                    {/* User Profile Card */}
                    <Card className="border-border/50 shadow-sm bg-card/40 overflow-hidden">
                        <CardHeader className="pb-4 border-b border-border/30 bg-muted/20">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <User className="w-5 h-5 text-indigo-500" /> User Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                                <div className="w-24 h-24 rounded-full bg-indigo-500/20 flex items-center justify-center text-4xl font-bold text-indigo-500 border-4 border-indigo-500/30 overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.username || 'user'}`} alt="avatar" className="w-full h-full object-cover bg-white" />
                                </div>
                                <div className="space-y-1 flex-1">
                                    <h3 className="text-2xl font-bold">{user?.username || 'Guest User'}</h3>
                                    <p className="text-muted-foreground">{user?.email || 'Not provided'}</p>
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-2 bg-indigo-500/10 text-indigo-500 rounded-full text-xs font-semibold border border-indigo-500/20">
                                        <Shield className="w-3.5 h-3.5" />
                                        Verified Account
                                    </div>
                                </div>
                                <Button variant="outline" className="shrink-0 w-full sm:w-auto" asChild>
                                    <Link to="/analytics">Profile Analytics</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Subscription Management */}
                    <Card className="border-border/50 shadow-sm bg-card/40 overflow-hidden relative">
                        {/* subtle gradient accent */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                        <CardHeader className="pb-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <CardTitle className="text-xl flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-emerald-500" /> Subscription Details
                                    </CardTitle>
                                    <CardDescription className="mt-1">Manage your billing and plan limitations</CardDescription>
                                </div>
                                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-sm font-bold border border-emerald-500/20 shadow-sm shadow-emerald-500/5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                    {user?.subscription_plan?.toUpperCase() || 'STUDENT'} PLAN
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-8">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/30">
                                {/* Current Plan Info */}
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Current Usage</h4>
                                        <div className="flex items-end gap-2 text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                                            {user?.credits ?? 0}
                                            <span className="text-sm font-medium text-muted-foreground mb-1.5 line-through">/ 100 Credits</span> {/* dummy max */}
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                        <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: '15%' }}></div>
                                    </div>
                                    <ul className="space-y-2.5 text-sm text-slate-300">
                                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> {user?.upload_limit || 2} Document Uploads / mo</li>
                                        <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Standard AI Processing Engine</li>
                                        <li className="flex items-center gap-2 text-slate-500"><XCircleIcon className="w-4 h-4" /> API Access (Enterprise Plan Only)</li>
                                    </ul>

                                    <div className="pt-4 mt-2 border-t border-border/30">
                                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Upload Limit Usage</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-muted-foreground font-medium">
                                                    {user?.monthly_upload_count || 0} of {user?.upload_limit || 2} Used
                                                </span>
                                                <span className="font-bold">
                                                    {Math.round(((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) * 100)}%
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ease-out ${((user?.monthly_upload_count || 0) >= (user?.upload_limit || 2))
                                                            ? 'bg-destructive'
                                                            : (((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) >= 0.8)
                                                                ? 'bg-orange-500'
                                                                : 'bg-primary'
                                                        }`}
                                                    style={{ width: `${Math.min(((user?.monthly_upload_count || 0) / (user?.upload_limit || 2)) * 100, 100)}%` }}
                                                />
                                            </div>
                                            {((user?.monthly_upload_count || 0) >= (user?.upload_limit || 2)) && (
                                                <p className="text-xs text-destructive font-medium mt-2 flex items-center gap-1.5 animate-in slide-in-from-top-1">
                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Monthly limit reached. Upgrade for more.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Upgrade Pitch */}
                                <div className="bg-slate-900 border border-blue-500/30 rounded-xl p-5 flex flex-col items-start justify-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                    <Zap className="w-8 h-8 text-blue-400 mb-4" />
                                    <h4 className="text-lg font-bold text-white mb-1">Unlock Enterprise Features</h4>
                                    <p className="text-sm text-slate-400 mb-6 leading-relaxed">Upgrade to Enterprise for priority LLM queues, unlimited documents, and 1000 monthly generation credits.</p>
                                    <Button className="w-full bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-900/50 mt-auto">
                                        Coming Soon
                                    </Button>
                                    <p className="text-[10px] text-center w-full mt-3 text-slate-500 font-medium">Secured by Razorpay • Cancel Anytime</p>
                                </div>
                            </div>

                            {/* Payment Methods Map (Dummy UI) */}
                            <div className="space-y-4 pt-6 border-t border-border/30">
                                <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Accepted Payment Methods</h4>
                                <div className="flex flex-wrap gap-3">
                                    {/* Visa */}
                                    <div className="flex items-center justify-center px-4 py-2 bg-slate-100 rounded border font-bold text-blue-900 italic text-lg tracking-wider">
                                        VISA
                                    </div>
                                    {/* Mastercard abstract */}
                                    <div className="flex items-center gap-0.5 justify-center px-4 py-2 bg-slate-900 rounded border border-slate-700">
                                        <div className="w-5 h-5 rounded-full bg-red-500 z-10 shrink-0"></div>
                                        <div className="w-5 h-5 rounded-full bg-amber-500 -ml-2 shrink-0 mix-blend-screen opacity-90"></div>
                                    </div>
                                    {/* UPI Generic */}
                                    <div className="flex items-center justify-center px-4 py-2 bg-slate-900 rounded border border-slate-700 font-bold tracking-widest text-[#2ca736]">
                                        UPI
                                    </div>
                                    <div className="flex items-center justify-center px-4 py-2 bg-slate-900 rounded border border-slate-700 font-bold text-sky-400">
                                        Razorpay
                                    </div>
                                </div>
                            </div>

                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    )
}

function XCircleIcon(props) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
        </svg>
    )
}
