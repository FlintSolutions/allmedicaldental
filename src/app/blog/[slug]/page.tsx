import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getBlogPost, getBlogPosts } from "../actions"
import BlogArticlePage from "./BlogArticlePage"

const BASE_URL = process.env.FRONTEND_URL!
const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params
    const post = await getBlogPost(slug)
    if (!post) return {}
    return {
        title: post.seoTitle || post.title,
        description: post.seoDesc || post.excerpt || undefined,
        keywords: post.seoKeywords || post.tags || undefined,
        openGraph: {
            title: post.seoTitle || post.title,
            description: post.seoDesc || post.excerpt || undefined,
            type: "article",
            publishedTime: post.createdAt,
            images: post.cover ? [{ url: `${IMG_BASE}${post.cover}`, width: 1200, height: 630, alt: post.title }] : [],
        },
        twitter: {
            card: "summary_large_image",
            title: post.seoTitle || post.title,
            description: post.seoDesc || post.excerpt || undefined,
            images: post.cover ? [`${IMG_BASE}${post.cover}`] : [],
        },
        alternates: { canonical: `/blog/${post.slug}` },
    }
}

export default async function BlogSlugPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    const [post, related] = await Promise.all([
        getBlogPost(slug),
        getBlogPosts({ limit: 4 }),
    ])
    if (!post) notFound()

    const relatedPosts = related.posts.filter(p => p.slug !== slug).slice(0, 3)

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "BlogPosting",
                        "headline": post.title,
                        "description": post.excerpt ?? undefined,
                        "image": post.cover ? `${IMG_BASE}${post.cover}` : undefined,
                        "datePublished": post.createdAt,
                        "dateModified": post.updatedAt,
                        "url": `${BASE_URL}/blog/${post.slug}`,
                        "publisher": { "@type": "Organization", "name": "All Medical", "url": BASE_URL },
                        "keywords": post.tags ?? undefined,
                    }),
                }}
            />
            <div className="sr-only">
                <h1>{post.title}</h1>
                {post.excerpt && <p>{post.excerpt}</p>}
                {post.tags && <p>Tags : {post.tags}</p>}
                {post.readTime > 0 && <p>Temps de lecture : {post.readTime} minutes</p>}
                <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </div>
            <BlogArticlePage post={post} relatedPosts={relatedPosts} imgBase={IMG_BASE} />
        </>
    )
}