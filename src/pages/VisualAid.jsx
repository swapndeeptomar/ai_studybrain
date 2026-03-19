import { useState, useEffect } from "react"
import { PlayCircle, Video } from "lucide-react"
import api from "../services/api"

export default function VisualAid() {
    const [documents, setDocuments] = useState([])
    const [activeDoc, setActiveDoc] = useState(null)
    const [videos, setVideos] = useState([])
    const [selectedVideo, setSelectedVideo] = useState(null)
    const [isLoadingVideos, setIsLoadingVideos] = useState(false)

    useEffect(() => {
        const fetchDocs = async () => {
            try {
                const response = await api.get('/documents/')
                if (response.data && response.data.length > 0) {
                    setDocuments(response.data)
                    const savedDocId = localStorage.getItem('selected_document_id')
                    const matchedDoc = response.data.find(d => d.id === savedDocId)
                    setActiveDoc(matchedDoc || response.data[0])
                } else {
                    setDocuments([])
                    setActiveDoc(null)
                }
            } catch (error) {
                console.error("Failed to fetch documents:", error)
                try {
                    const docs = JSON.parse(localStorage.getItem('recent_documents') || '[]')
                    if (docs.length > 0) {
                        setDocuments(docs)
                        const savedDocId = localStorage.getItem('selected_document_id')
                        const matchedDoc = docs.find(d => d.id === savedDocId)
                        setActiveDoc(matchedDoc || docs[0])
                    }
                } catch (e) {
                    console.error(e)
                }
            }
        }
        fetchDocs()
    }, [])

    useEffect(() => {
        if (!activeDoc) return;

        const fetchVideos = async () => {
            setIsLoadingVideos(true)
            try {
                const response = await api.get(`/documents/${activeDoc.id}/videos`)
                if (response.data && response.data.videos) {
                    const fetchedVideos = response.data.videos.slice(0, 5)
                    setVideos(fetchedVideos)
                    if (fetchedVideos.length > 0) {
                        setSelectedVideo(fetchedVideos[0])
                    } else {
                        setSelectedVideo(null)
                    }
                }
            } catch (e) {
                console.error("Failed to fetch videos:", e)
                setVideos([])
                setSelectedVideo(null)
            } finally {
                setIsLoadingVideos(false)
            }
        }

        fetchVideos();
    }, [activeDoc])

    const handleDocumentChange = (e) => {
        const selectedId = e.target.value
        const selected = documents.find(d => d.id === selectedId)
        if (selected) {
            setActiveDoc(selected)
            localStorage.setItem('selected_document_id', selected.id)
        }
    }

    return (
        <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
                        <Video className="w-8 h-8 text-primary" />
                        Visual Aid
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Watch recommended videos related to your selected document.
                    </p>
                </div>

                {documents.length > 0 && (
                    <div className="flex items-center gap-3 bg-card border shadow-sm rounded-xl p-2 sm:p-3">
                        <div className="flex shrink-0 items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                        </div>
                        <select
                            className="bg-transparent text-sm font-medium text-slate-900 dark:text-slate-200 outline-none cursor-pointer pr-4 appearance-none hover:text-black dark:hover:text-white transition-colors min-w-[150px] max-w-[200px] sm:max-w-xs truncate"
                            value={activeDoc?.id || ''}
                            onChange={handleDocumentChange}
                        >
                            {documents.map((doc) => (
                                <option key={doc.id} value={doc.id} className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-200">
                                    {doc.file_name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {isLoadingVideos ? (
                <div className="flex justify-center items-center py-20">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : videos.length > 0 && selectedVideo ? (
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Main Video Player Area */}
                    <div className="flex-1">
                        <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-lg border bg-muted">
                            <iframe
                                width="100%"
                                height="100%"
                                src={`https://www.youtube.com/embed/${selectedVideo.video_id}?autoplay=1`}
                                title={selectedVideo.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                            ></iframe>
                        </div>
                        <div className="mt-4">
                            <h2 className="text-2xl font-semibold" dangerouslySetInnerHTML={{ __html: selectedVideo.title }}></h2>
                            <p className="text-muted-foreground mt-1 text-sm">Channel: {selectedVideo.channel}</p>
                        </div>
                    </div>

                    {/* Video Selection List */}
                    <div className="w-full lg:w-80 flex flex-col gap-4">
                        <h3 className="text-lg font-semibold">Related Videos</h3>
                        <div className="flex flex-col gap-4">
                            {videos.map((video) => (
                                <button
                                    key={video.video_id}
                                    onClick={() => setSelectedVideo(video)}
                                    className={`flex gap-3 text-left w-full group rounded-xl transition-all duration-200 ${selectedVideo.video_id === video.video_id ? 'bg-primary/10 ring-1 ring-primary p-2 -mx-2' : 'hover:bg-muted p-2 -mx-2'}`}
                                >
                                    <div className="relative w-32 aspect-video rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                                        <img
                                            src={`https://img.youtube.com/vi/${video.video_id}/maxresdefault.jpg`}
                                            alt={video.title}
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            onError={(e) => {
                                                e.target.src = `https://img.youtube.com/vi/${video.video_id}/hqdefault.jpg`;
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <PlayCircle className="w-8 h-8 text-white drop-shadow-md" />
                                        </div>
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className={`text-sm font-medium line-clamp-2 ${selectedVideo.video_id === video.video_id ? 'text-primary' : 'text-foreground group-hover:text-primary'} transition-colors`} dangerouslySetInnerHTML={{ __html: video.title }}>
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            ) : activeDoc ? (
                <div className="text-center py-16 opacity-60 bg-card rounded-2xl border">
                    <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No videos found for this document.</p>
                </div>
            ) : (
                <div className="text-center py-16 opacity-60 bg-card rounded-2xl border">
                    <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Please select a document to view related videos.</p>
                </div>
            )}
        </div>
    )
}
