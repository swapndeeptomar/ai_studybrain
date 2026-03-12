import { useState } from "react"
import { useNavigate, Link, useLocation } from "react-router-dom"
import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Button } from "../components/ui/button"
import { useAuth } from "../context/AuthContext"
import { Brain, Eye, EyeOff, Loader2 } from "lucide-react"
import { GoogleLogin } from "@react-oauth/google"
import { useRef } from 'react';

export default function Register() {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [useEmailAsUsername, setUseEmailAsUsername] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")

    const { register, socialLogin, githubLogin } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const hasProcessedCode = useRef(false);

    // Handle GitHub OAuth Redirect Code
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');

        // 2. Only run if there is a code AND we haven't processed it yet
        if (code && !hasProcessedCode.current) {

            // Instantly lock the gate so no other re-renders can run this
            hasProcessedCode.current = true;

            // 3. Silently erase the ?code=... from the browser URL
            window.history.replaceState({}, document.title, window.location.pathname);

            // 4. Send the code to Django
            githubLogin(code)
                .then(() => {
                    console.log("GitHub Login Complete!");
                    navigate('/dashboard');
                })
                .catch((error) => {
                    console.error("Actual GitHub Login Error:", error);
                });
        }
    }, [githubLogin, navigate]);

    // Handle Google Login inside the component JSX

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setIsLoading(true)

        try {
            if (password !== confirmPassword) {
                setError("Passwords do not match")
                setIsLoading(false)
                return
            }

            const finalUsername = useEmailAsUsername ? email : username
            if (!finalUsername) {
                setError("Username is required")
                setIsLoading(false)
                return
            }

            const result = await register(finalUsername, email, password)
            if (result.success && result.status === 201) {
                // Redirect to login with a success message
                navigate("/login", { state: { message: "Registration successful! Please login." } })
            } else {
                // Try to extract specific field errors
                const data = result.errorData || {}
                const specificError = data.email?.[0] || data.username?.[0] || data.password?.[0] || result.error || "Failed to create account"
                setError(specificError)
            }
        } catch (err) {
            setError("An unexpected error occurred. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleEmailChange = (e) => {
        setEmail(e.target.value)
        if (useEmailAsUsername) {
            setUsername(e.target.value)
        }
    }

    const toggleEmailUsername = () => {
        const newValue = !useEmailAsUsername
        setUseEmailAsUsername(newValue)
        if (newValue) {
            setUsername(email)
        } else {
            setUsername("")
        }
    }

    const handleSocialLogin = (provider) => {
        if (provider === 'github') {
            const githubClientId = import.meta.env.VITE_GITHUB_CLIENT_ID
            const redirectUri = `${import.meta.env.VITE_FRONTEND_URL}/login`
            window.location.href = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&redirect_uri=${redirectUri}&scope=user:email`
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-8">
            <Link to="/" className="flex flex-col items-center gap-2 mb-8 group">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg group-hover:scale-105 transition-transform">
                    <Brain className="w-6 h-6" />
                </div>
                <div className="text-center">
                    <h1 className="text-2xl font-bold tracking-tight">AI StudyBrain</h1>
                    <p className="text-sm text-muted-foreground mt-1">Join the future of learning</p>
                </div>
            </Link>

            <Card className="w-full max-w-[420px] shadow-2xl border-border/50 bg-card">
                <CardHeader className="space-y-1 pb-4">
                    <div className="flex bg-muted/50 p-1 rounded-lg mb-4">
                        <Link to="/login" className="flex-1">
                            <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
                                Login
                            </Button>
                        </Link>
                        <Link to="/register" className="flex-1">
                            <Button variant="ghost" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground shadow-sm">
                                Sign Up
                            </Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="p-3 text-sm bg-destructive/15 text-destructive border border-destructive/20 rounded-md">
                                {error}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@company.com"
                                required
                                value={email}
                                onChange={handleEmailChange}
                                className="h-11 bg-muted/40"
                            />
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="username" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Username</Label>
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="Your unique username"
                                    required={!useEmailAsUsername}
                                    disabled={useEmailAsUsername}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="h-11 bg-muted/40 disabled:opacity-50"
                                />
                            </div>


                        </div>

                        <div className="flex items-center space-x-2 pt-1 pb-2">
                            <input
                                type="checkbox"
                                id="use-email"
                                checked={useEmailAsUsername}
                                onChange={toggleEmailUsername}
                                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary backdrop-blur-sm bg-background/50 accent-primary"
                            />
                            <label htmlFor="use-email" className="text-sm font-medium leading-none text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                                Use email as username
                            </label>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Password (min 8 characters)</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        required
                                        minLength={8}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="h-11 bg-muted/40 pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Confirm Password</Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        required
                                        minLength={8}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="h-11 bg-muted/40 pr-10"
                                    />
                                </div>
                            </div>
                        </div>

                        <Button type="submit" className="w-full h-12 text-md font-semibold mt-6 shadow-md" disabled={isLoading}>
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
                        </Button>

                        <p className="text-xs text-center text-muted-foreground">
                            By signing up, you agree to our Terms of Service and Privacy Policy.
                        </p>
                    </form>

                    <div className="relative pt-4 pb-2">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-border/60" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-3 text-muted-foreground font-semibold tracking-wider">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex justify-center w-full overflow-hidden rounded-md border border-border/50 shadow-sm hover:border-border transition-colors">
                            <GoogleLogin
                                onSuccess={async (credentialResponse) => {
                                    setIsLoading(true)
                                    setError("")
                                    const result = await socialLogin('google', credentialResponse.credential)
                                    if (result.success) {
                                        navigate("/dashboard")
                                    } else {
                                        setError(result.error || "Failed to authenticate with Google")
                                    }
                                    setIsLoading(false)
                                }}
                                onError={() => {
                                    setError("Google Login was cancelled or failed.")
                                }}
                                useOneTap
                                width="100%"
                            />
                        </div>
                        <Button variant="outline" type="button" className="h-[44px] w-full bg-background shadow-sm border-border/50 hover:bg-muted" onClick={() => handleSocialLogin('github')}>
                            <svg className="mr-2 h-4 w-4 text-foreground" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="github" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 496 512">
                                <path fill="currentColor" d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"></path>
                            </svg>
                            Continue with GitHub
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground font-medium">
                <Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link>
                <Link to="/terms" className="hover:text-foreground">Terms of Service</Link>
                <Link to="/support" className="hover:text-foreground">Support</Link>
            </div>
        </div>
    )
}
