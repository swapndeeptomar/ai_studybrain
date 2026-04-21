import { useState, useEffect } from "react"
import { Brain, Sun, Moon, LogOut } from "lucide-react"
import { Button } from "../ui/button"
import { useTheme } from "../theme-provider"
import { useAuth } from "../../context/AuthContext"
import { Link, useNavigate } from "react-router-dom"

export function Navbar() {
    const { theme, setTheme } = useTheme()
    const { isAuthenticated, user, logout } = useAuth()
    const [scrolled, setScrolled] = useState(false)
    const navigate = useNavigate()

    // Add scroll listener for sticky nav styling
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20)
        }
        window.addEventListener("scroll", handleScroll)
        return () => window.removeEventListener("scroll", handleScroll)
    }, [])

    // Add logic to hide navbar completely on Auth pages using window.location for simplicity
    const isAuthPage = typeof window !== 'undefined' &&
        (window.location.pathname === '/login' || window.location.pathname === '/register');

    if (isAuthPage) return null;

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    return (
        <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? "bg-background/80 backdrop-blur-md border-b shadow-sm py-3" : "bg-transparent py-5"}`}>
            <div className="container mx-auto px-4 flex items-center justify-between">
                {/* Left: Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="bg-primary p-2 rounded-lg group-hover:bg-primary/90 transition-colors">
                        <Brain className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">AI StudyBrain</span>
                </Link>
                {/* Middle: Navigation Links (Desktop only) */}
                <nav className="hidden md:flex items-center gap-8 font-medium text-muted-foreground">
                    <Link to="/#hero" className="hover:text-primary transition-colors">Home</Link>
                    <a href="/#features" className="hover:text-primary transition-colors">Features</a>
                    <a href="/#pricing" className="hover:text-primary transition-colors">Pricing</a>
                    <Link to="/how-it-works" className="hover:text-primary transition-colors">How it Works</Link>
                    <Link to="/documentation" className="hover:text-primary transition-colors">Documentation</Link>
                    <Link to="/support2" className="hover:text-primary transition-colors">Support</Link>
                </nav>

                {/* Right: Actions */}
                <div className="flex items-center gap-4">
                    {/* Theme Toggle */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                        className="rounded-full"
                    >
                        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                    </Button>

                    <div className="hidden sm:flex items-center gap-2">
                        {isAuthenticated ? (
                            <>
                                <div className="text-sm font-medium mr-2 text-muted-foreground hidden lg:block">
                                    Credits: <span className="text-foreground font-bold">{user?.credits || 0}</span>
                                </div>
                                <Link to="/dashboard">
                                    <Button variant="ghost" className="font-medium">Dashboard</Button>
                                </Link>
                                <Button onClick={handleLogout} className="rounded-full gap-2 px-6 shadow-md transition-transform hover:scale-105 active:scale-95" variant="destructive">
                                    Logout <LogOut className="w-4 h-4" />
                                </Button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">
                                    <Button variant="ghost" className="font-medium">Login</Button>
                                </Link>
                                <Link to="/register">
                                    <Button className="rounded-full px-6 shadow-md transition-transform hover:scale-105 active:scale-95">Get Started</Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}
