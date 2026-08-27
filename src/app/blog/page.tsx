import type { Metadata } from "next"
import { getBlogPosts } from "./actions"
import BlogClient from "./BlogClient"

const BASE_URL = process.env.FRONTEND_URL!
const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

export const metadata: Metadata = {
  title: "Blog",
  description: "Découvrez nos articles sur le matériel dentaire, les dernières innovations et conseils pour les professionnels de santé au Maroc.",
  openGraph: {
    title: "Blog All Medical",
    description: "Articles et conseils sur le matériel dentaire au Maroc.",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Blog All Medical" }],
  },
  alternates: { canonical: "/blog" },
}

export default async function BlogPage() {
  const data = await getBlogPosts({ limit: 20 })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            "name": "Blog All Medical",
            "url": `${BASE_URL}/blog`,
            "description": "Articles sur le matériel dentaire au Maroc",
            "blogPost": data.posts.map(p => ({
              "@type": "BlogPosting",
              "headline": p.title,
              "url": `${BASE_URL}/blog/${p.slug}`,
              "datePublished": p.createdAt,
              "image": p.cover ? `${IMG_BASE}${p.cover}` : undefined,
              "description": p.excerpt ?? undefined,
            })),
          }),
        }}
      />

      <div className="sr-only">
        <h1>Blog All Medical — Matériel Dentaire au Maroc</h1>
        <p>Découvrez nos articles sur le matériel dentaire, les innovations et conseils professionnels.</p>
        <ul>
          {data.posts.map(p => (
            <li key={p.id}>
              <h2><a href={`/blog/${p.slug}`}>{p.title}</a></h2>
              {p.excerpt && <p>{p.excerpt}</p>}
              {p.tags && <p>Tags : {p.tags}</p>}
            </li>
          ))}
        </ul>
      </div>

      <BlogClient initialData={data} imgBase={IMG_BASE} />
    </>
  )
}