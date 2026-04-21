import { useState, useEffect, useRef } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import {
    LayoutDashboard,
    FileText,
    CheckSquare,
    Mic,
    BarChart2,
    Settings,
    HelpCircle,
    Search,
    Zap,
    Bell,
    Brain,
    BookOpen,
    LogOut,
    ListTree,
    Layers,
    FileEdit,
    MessageSquare,
    Video
} from "lucide-react"
import { Button } from "../ui/button"
import { useAuth } from "../../context/AuthContext"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { useRazorpay } from "../../hooks/useRazorpay"
import api from "../../services/api"

export default function DashboardLayout({ children }) {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const { processPayment, isProcessing } = useRazorpay()
    const [isSubscribed, setIsSubscribed] = useState(false)
    const [showToast, setShowToast] = useState(false)

    // Search States
    const [searchQuery, setSearchQuery] = useState("")
    const [documents, setDocuments] = useState([])
    const [searchResults, setSearchResults] = useState([])
    const [isSearchFocused, setIsSearchFocused] = useState(false)
    const searchRef = useRef(null)

    useEffect(() => {
        const fetchDocuments = async () => {
            try {
                const response = await api.get('/documents/')
                setDocuments(response.data)
            } catch (error) {
                console.error("Failed to fetch documents for search:", error)
            }
        }
        fetchDocuments()
    }, [])

    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([])
            return
        }

        const filtered = documents.filter(doc =>
            doc.file_name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        setSearchResults(filtered)
    }, [searchQuery, documents])

    // Close search results when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setIsSearchFocused(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const handleResultClick = (docId) => {
        setSearchQuery("")
        setIsSearchFocused(false)
        navigate(`/documents`) // Or navigate specifically if viewing is supported
    }

    const handleSubscribeToggle = () => {
        setIsSubscribed(prev => !prev)
        setShowToast(true)
        setTimeout(() => setShowToast(false), 3000) // Auto-hide the message
    }

    const navItems = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Documents", href: "/documents", icon: FileText },
        { name: "Summary", href: "/summary", icon: ListTree },
        { name: "Flashcards", href: "/flashcards", icon: Layers },
        { name: "Notes", href: "/notes", icon: FileEdit },
        { name: "Quizzes", href: "/quizzes", icon: CheckSquare },
        { name: "Chat with PDF", href: "/chat", icon: MessageSquare },
        { name: "Visual Aid", href: "/visual-aid", icon: Video },
        { name: "Interviews", href: "/interviews", icon: Mic },
        { name: "Analytics", href: "/analytics", icon: BarChart2 },
    ]

    const bottomNavItems = [
        { name: "Settings", href: "/settings", icon: Settings },
        { name: "Documentation", href: "/documentation", icon: BookOpen },
        { name: "Support", href: "/support", icon: HelpCircle },
    ]

    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar */}
            <aside className="w-64 border-r bg-card hidden md:flex flex-col">
                <div className="p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg">
                            <Brain className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg leading-tight"><a href="/">AI Study Brain</a></h2>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{user?.subscription_plan || 'Free'} Plan</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.href}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                                }`
                            }
                        >
                            <item.icon className="w-5 h-5" />
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 mt-auto space-y-1 border-t">
                    {bottomNavItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.href}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground font-medium"
                                }`
                            }
                        >
                            <item.icon className="w-5 h-5" />
                            {item.name}
                        </NavLink>
                    ))}

                    {/* User Profile Snippet in Sidebar (Optional but matching some mockups) */}
                    <div className="flex items-center gap-3 px-3 py-3 mt-4">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.username || 'user'}`} />
                            <AvatarFallback>{user?.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-sm font-medium truncate">{user?.username || 'User'}</p>
                            <p className="text-xs text-muted-foreground truncate">{user?.email || 'Student'}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Topbar */}
                <header className="h-16 border-b bg-background flex items-center justify-between px-6 shrink-0">
                    <div className="flex-1 max-w-xl" ref={searchRef}>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => setIsSearchFocused(true)}
                                placeholder="Search resources, documents, or insights..."
                                className="w-full h-10 pl-10 pr-4 rounded-full bg-muted/50 border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm"
                            />

                            {/* Search Results Dropdown */}
                            {isSearchFocused && searchQuery.trim() && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-card border rounded-xl shadow-xl z-50 overflow-hidden max-h-80 overflow-y-auto">
                                    <div className="p-2 border-b bg-muted/30">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-2">
                                            Search Results ({searchResults.length})
                                        </p>
                                    </div>
                                    {searchResults.length > 0 ? (
                                        <div className="py-1">
                                            {searchResults.map((doc) => (
                                                <button
                                                    key={doc.id}
                                                    onClick={() => handleResultClick(doc.id)}
                                                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted text-left transition-colors group"
                                                >
                                                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                        <FileText className="w-4 h-4" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium truncate">{doc.file_name}</p>
                                                        <p className="text-[10px] text-muted-foreground uppercase tracking-tight">Document</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center bg-card">
                                            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                                                <Search className="w-6 h-6 text-muted-foreground" />
                                            </div>
                                            <p className="text-sm font-medium text-muted-foreground">No matches found for "{searchQuery}"</p>
                                            <p className="text-xs text-muted-foreground mt-1">Try searching for keywords or filenames</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto">
                        <Button
                            variant="secondary"
                            className="h-9 rounded-full px-4 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary font-semibold text-xs border-0"
                            onClick={() => processPayment('BASIC')}
                            disabled={isProcessing}
                        >
                            <Zap className={`w-3.5 h-3.5 mr-1.5 fill-current ${isProcessing ? 'animate-pulse' : ''}`} />
                            {isProcessing ? 'Processing...' : `${user?.credits ?? 0} Credits`}
                        </Button>

                        <button
                            onClick={handleSubscribeToggle}
                            className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <Bell className={`w-5 h-5 ${isSubscribed ? 'fill-current text-primary' : ''}`} />
                            {showToast && (
                                <span className="absolute -bottom-10 right-0 bg-zinc-900 border border-border text-white text-[11px] font-bold tracking-wide px-3 py-1.5 rounded-md shadow-xl whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-300 z-50">
                                    {isSubscribed ? 'Subscribed successfully!' : 'Unsubscribed successfully!'}
                                </span>
                            )}
                        </button>

                        <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>

                        <div className="flex items-center gap-3 cursor-pointer pl-1 group relative">
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-semibold leading-none">{user?.username || 'User'}</p>
                                <p className="text-xs text-muted-foreground mt-1 text-right uppercase tracking-wider">{user?.subscription_plan || 'Student'}</p>
                            </div>
                            <Avatar className="h-9 w-9 border border-border">
                                <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.username || 'user'}`} />
                                <AvatarFallback>{user?.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                            </Avatar>

                            {/* Simple Dropdown for Logout */}
                            <div className="absolute right-0 top-full mt-2 w-48 bg-card border rounded-lg shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-50 overflow-hidden">
                                <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-destructive hover:bg-muted text-left font-medium">
                                    <LogOut className="w-4 h-4" />
                                    Sign out
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content Outlet */}
                <div className="flex-1 overflow-auto p-6 md:p-8">
                    {children || <Outlet />}
                </div>
            </main>
        </div>
    )
}
