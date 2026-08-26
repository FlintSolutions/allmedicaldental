"use client"
import Link from "next/link"
import { motion } from "framer-motion"
import { ChevronLeft } from "lucide-react"
import type { LegalPage } from "./actions"

type Props = { page: LegalPage }

export default function LegalPageComponent({ page }: Props) {
  const fmt = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })

  return (
    <div className="min-h-screen bg-white pt-14 lg:pt-16 pb-20 lg:pb-0">
      <div className="border-b border-gray-100 bg-white">
        <div className="w-[90%] mx-auto py-4">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-gray-900 transition-colors group">
            <ChevronLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-[90%] mx-auto pt-10 pb-20"
      >
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-4">
            {page.title}
          </h1>
          <p className="text-xs text-gray-400 mb-12 pb-8 border-b border-gray-100">
            Dernière mise à jour : {fmt(page.updatedAt)}
          </p>

          <style>{`
            .legal-prose { color: #374151; font-size: 1rem; line-height: 1.85; }
            .legal-prose h1 { font-size: 1.875rem; font-weight: 700; margin: 2.5rem 0 1rem; color: #111827; line-height: 1.2; }
            .legal-prose h2 { font-size: 1.375rem; font-weight: 700; margin: 2.5rem 0 0.875rem; color: #1f2937; border-top: 1px solid #f3f4f6; padding-top: 2rem; }
            .legal-prose h3 { font-size: 1.125rem; font-weight: 600; margin: 2rem 0 0.625rem; color: #374151; }
            .legal-prose p { margin: 1rem 0; }
            .legal-prose ul { list-style: none; padding: 0; margin: 1.25rem 0; }
            .legal-prose ul li { padding-left: 1.25rem; position: relative; margin: 0.5rem 0; }
            .legal-prose ul li::before { content: "—"; position: absolute; left: 0; color: #9ca3af; }
            .legal-prose ol { list-style: decimal; padding-left: 1.5rem; margin: 1.25rem 0; }
            .legal-prose ol li { margin: 0.5rem 0; }
            .legal-prose blockquote { border-left: 3px solid #111827; padding: 0.25rem 0 0.25rem 1.5rem; margin: 2rem 0; }
            .legal-prose blockquote p { font-style: italic; color: #6b7280; margin: 0; }
            .legal-prose a { color: #103D67; text-decoration: underline; text-underline-offset: 3px; }
            .legal-prose a:hover { color: #0c2e4e; }
            .legal-prose strong { font-weight: 700; color: #111827; }
            .legal-prose em { font-style: italic; }
            .legal-prose hr { border: none; border-top: 1px solid #e5e7eb; margin: 3rem 0; }
            .legal-prose table { width: 100%; border-collapse: collapse; margin: 1.75rem 0; font-size: 0.9rem; }
            .legal-prose td, .legal-prose th { border: 1px solid #e5e7eb; padding: 0.625rem 0.875rem; }
            .legal-prose th { background: #f9fafb; font-weight: 600; }
          `}</style>

          <div className="legal-prose" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      </motion.div>
    </div>
  )
}