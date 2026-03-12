import React from 'react';
import { X, ExternalLink, Download } from 'lucide-react';
import { Button } from './button';

export default function PdfViewerModal({ isOpen, onClose, pdfUrl, pdfName }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-10">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative bg-card w-full h-full max-w-6xl rounded-2xl shadow-2xl border border-border overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-muted/30">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                            <span className="font-bold text-xs">PDF</span>
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-bold text-sm sm:text-base truncate pr-4">{pdfName || 'Document Viewer'}</h3>
                            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mr-4">Preview Mode</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-muted-foreground hover:text-foreground hidden sm:flex"
                            onClick={() => window.open(pdfUrl, '_blank')}
                            title="Open in new tab"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </Button>
                        <a
                            href={pdfUrl}
                            download
                            className="hidden sm:flex"
                            title="Download PDF"
                        >
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                                <Download className="w-4 h-4" />
                            </Button>
                        </a>
                        <div className="w-px h-6 bg-border mx-2 hidden sm:block"></div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-10 w-10 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </Button>
                    </div>
                </div>

                {/* PDF Content Area */}
                <div className="flex-1 bg-muted/20 overflow-hidden relative group">
                    <iframe
                        src={pdfUrl}
                        className="w-full h-full border-none shadow-inner bg-white"
                        title={pdfName}
                    />
                </div>

                {/* Footer / Status Bar */}
                <div className="px-6 py-3 border-t bg-muted/10 flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground font-medium italic">
                        Secured AI Document Preview
                    </p>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={onClose}
                        className="text-xs font-bold"
                    >
                        Close Preview
                    </Button>
                </div>
            </div>
        </div>
    );
}
