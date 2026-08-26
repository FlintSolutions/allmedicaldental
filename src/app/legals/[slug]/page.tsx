import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getLegalPage, getAllLegalPages } from "./actions"
import LegalPageComponent from "./LegalPage"

// const BASE_URL = process.env.FRONTEND_URL!

export async function generateStaticParams() {
  const pages = await getAllLegalPages()
  return pages.map(p => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const page = await getLegalPage(slug)
  if (!page) return {}
  return {
    title: page.title,
    alternates: { canonical: `/legals/${page.slug}` },
  }
}

export default async function LegalSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await getLegalPage(slug)
  if (!page) notFound()
  return <LegalPageComponent page={page} />
}