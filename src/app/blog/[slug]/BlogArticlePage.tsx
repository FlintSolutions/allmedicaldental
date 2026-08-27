/* eslint-disable @next/next/no-img-element */
"use client"
import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Clock, ChevronLeft, Copy, Check, BookOpen } from "lucide-react"
import type { BlogPost } from "../actions"

type Props = {
    post: BlogPost
    relatedPosts: BlogPost[]
    imgBase: string
}

function FacebookIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
        </svg>
    )
}


function WhatsappIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.558 4.121 1.528 5.849L0 24l6.335-1.652A11.955 11.955 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.006-1.368l-.36-.214-3.726.977.993-3.63-.235-.373A9.818 9.818 0 012.182 12C2.182 6.57 6.57 2.182 12 2.182c5.43 0 9.818 4.388 9.818 9.818 0 5.43-4.388 9.818-9.818 9.818z" />
        </svg>
    )
}


function XIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    )
}

function LinkedinIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    )
}

export default function BlogArticlePage({ post, relatedPosts, imgBase }: Props) {
    const [copied, setCopied] = useState(false)
    const [tooltip, setTooltip] = useState(false)
    const imgBase2 = imgBase

    const fmt = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })

    const handleCopy = async () => {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTooltip(true)
        setTimeout(() => { setCopied(false); setTooltip(false) }, 2000)
    }

    const shareUrl = typeof window !== "undefined" ? window.location.href : `https://allmedical.ma/blog/${post.slug}`
    const shareText = encodeURIComponent(post.title)
    const shareHref = encodeURIComponent(shareUrl)

    return (
        <div className="min-h-screen bg-white pt-[calc(56px+41px)] lg:pt-[calc(64px+41px)] pb-20 lg:pb-0">
            <div className="border-b border-gray-100 bg-white fixed top-14 lg:top-16 left-0 right-0 z-30">
                <div className="w-[90%] mx-auto py-4">
                    <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-gray-900 transition-colors group">
                        <ChevronLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
                        Retour au blog
                    </Link>
                </div>
            </div>

            <div className="w-[90%] mx-auto pt-4 pb-10">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>


                    <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
                        {post.title}
                    </h1>

                    {post.excerpt && (
                        <p className="text-lg sm:text-xl text-gray-500 leading-relaxed mb-8 font-normal">
                            {post.excerpt}
                        </p>
                    )}

                    <div className="flex items-center justify-between flex-wrap gap-4 border-y border-gray-100 py-4">
                        <div className="flex items-center gap-3 text-xs text-gray-400">
                            <span>{fmt(post.createdAt)}</span>
                            {post.readTime > 0 && (
                                <>
                                    <span>·</span>
                                    <span className="flex items-center gap-1.5"><Clock size={11} />{post.readTime} min de lecture</span>
                                </>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <button
                                    onClick={handleCopy}
                                    className="w-8 h-8 flex items-center justify-center  text-gray-400 hover:text-gray-800 hover:border-gray-400 transition-all cursor-pointer"
                                    title="Copier le lien"
                                >
                                    {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
                                </button>
                                {tooltip && (
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-gray-900 text-white text-[10px] font-semibold rounded-full whitespace-nowrap">
                                        Lien copié !
                                    </div>
                                )}
                            </div>

                            <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareHref}`}
                                target="_blank" rel="noopener noreferrer"
                                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-[#1877F2] transition-all cursor-pointer"
                                title="Partager sur Facebook">
                                <FacebookIcon />
                            </a>
                            <a href={`https://wa.me/?text=${shareText}%20${shareHref}`}
                                target="_blank" rel="noopener noreferrer"
                                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-[#25D366] transition-all cursor-pointer"
                                title="Partager sur WhatsApp">
                                <WhatsappIcon />
                            </a>
                            <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareHref}`}
                                target="_blank" rel="noopener noreferrer"
                                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-all cursor-pointer"
                                title="Partager sur X">
                                <XIcon />
                            </a>
                            <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${shareHref}&title=${shareText}`}
                                target="_blank" rel="noopener noreferrer"
                                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-[#0A66C2] transition-all cursor-pointer"
                                title="Partager sur LinkedIn">
                                <LinkedinIcon />
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>

            {post.cover && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="w-[90%] mx-auto mb-14"
                >
                    <div className="aspect-[21/9] overflow-hidden bg-gray-50">
                        <img src={`${imgBase}${post.cover}`} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                </motion.div>
            )}

            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="w-[90%] mx-auto pb-20"
            >
                <style>{`
          .prose { color: #374151; font-size: 1.0625rem; line-height: 1.85; }
          .prose h1 { font-family: var(--font-playfair), Georgia, serif; font-size: 2.25rem; font-weight: 700; margin: 2.5rem 0 1rem; color: #111827; line-height: 1.2; }
          .prose h2 { font-family: var(--font-playfair), Georgia, serif; font-size: 1.625rem; font-weight: 700; margin: 2.5rem 0 0.875rem; color: #1f2937; border-top: 1px solid #f3f4f6; padding-top: 2rem; }
          .prose h3 { font-family: var(--font-playfair), Georgia, serif; font-size: 1.25rem; font-weight: 600; margin: 2rem 0 0.625rem; color: #374151; }
          .prose p { margin: 1.2rem 0; }
          .prose ul { list-style: none; padding: 0; margin: 1.25rem 0; }
          .prose ul li { padding-left: 1.25rem; position: relative; margin: 0.5rem 0; }
          .prose ul li::before { content: "—"; position: absolute; left: 0; color: #9ca3af; }
          .prose ol { list-style: decimal; padding-left: 1.5rem; margin: 1.25rem 0; }
          .prose ol li { margin: 0.5rem 0; }
          .prose blockquote { border-left: 3px solid #111827; padding: 0.25rem 0 0.25rem 1.5rem; margin: 2rem 0; }
          .prose blockquote p { font-style: italic; font-size: 1.25rem; color: #374151; line-height: 1.7; margin: 0; font-family: var(--font-playfair), Georgia, serif; }
          .prose pre { background: #f9fafb; border: 1px solid #e5e7eb; padding: 1.25rem; margin: 1.75rem 0; font-size: 0.875rem; overflow-x: auto; color: #374151; }
          .prose code { font-family: monospace; font-size: 0.875em; background: #f3f4f6; padding: 0.15em 0.4em; color: #374151; }
          .prose pre code { background: none; padding: 0; }
          .prose a { color: #103D67; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: #d1d5db; transition: text-decoration-color 0.2s; }
          .prose a:hover { text-decoration-color: #103D67; }
          .prose img { max-width: 100%; margin: 2.5rem auto; display: block; border-radius: 8px; }
          .prose hr { border: none; border-top: 1px solid #e5e7eb; margin: 3rem 0; }
          .prose strong { font-weight: 700; color: #111827; }
          .prose em { font-style: italic; }
          .prose table { width: 100%; border-collapse: collapse; margin: 1.75rem 0; font-size: 0.9rem; }
          .prose td, .prose th { border: 1px solid #e5e7eb; padding: 0.625rem 0.875rem; }
          .prose th { background: #f9fafb; font-weight: 600; }
          .prose iframe { width: 100%; margin: 2rem 0; aspect-ratio: 16/9; }
        `}</style>
                <div className="prose" dangerouslySetInnerHTML={{ __html: post.content }} />

                {post.tags && (
                    <div className="flex flex-wrap items-center gap-2 mt-16 pt-8 border-t border-gray-100">
                        {post.tags.split(",").map(t => (
                            <span key={t} className="text-[10px] font-bold uppercase tracking-widest text-gray-500 border border-gray-200 px-3 py-1 rounded-full">
                                {t.trim()}
                            </span>
                        ))}
                    </div>
                )}
            </motion.div>

            {relatedPosts.length > 0 && (
                <div className="border-t border-gray-900 bg-gray-900 py-14">
                    <div className="w-[90%] mx-auto">
                        <div className="flex items-center justify-between mb-8">
                            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-500">À lire aussi</p>
                            <Link href="/blog" className="text-xs font-semibold text-gray-500 hover:text-white transition-colors">
                                Tous les articles →
                            </Link>
                        </div>
                        <div className="grid grid-cols-12 gap-6">
                            {relatedPosts.map((p, i) => (
                                <motion.div
                                    key={p.id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: i * 0.07 }}
                                    className="col-span-12 sm:col-span-6 lg:col-span-4"
                                >
                                    <Link href={`/blog/${p.slug}`} className="group block">
                                        <div className="aspect-[16/9] overflow-hidden bg-gray-800 mb-4">
                                            {p.cover ? (
                                                <img src={`${imgBase2}${p.cover}`} alt={p.title} className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-500 opacity-80 group-hover:opacity-100" />
                                            ) : (
                                                <div className="w-full h-auto flex items-center justify-center">
                                                    <BookOpen size={20} className="text-gray-600" />
                                                </div>
                                            )}
                                        </div>
                                        {p.tags && (
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                                                {p.tags.split(",")[0].trim()}
                                            </p>
                                        )}
                                        <h3 className="font-serif text-lg font-bold text-white leading-snug line-clamp-2 group-hover:text-gray-300 transition-colors mb-2">
                                            {p.title}
                                        </h3>
                                        <p className="text-[11px] text-gray-600 flex items-center gap-2">
                                            <span>{fmt(p.createdAt)}</span>
                                            {p.readTime > 0 && (
                                                <>
                                                    <span>·</span>
                                                    <span className="flex items-center gap-1"><Clock size={9} />{p.readTime} min</span>
                                                </>
                                            )}
                                        </p>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}