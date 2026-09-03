import { getHeroSlides, getHomeCategories, getSection3, getSection4, getSection5, getSection6, getSection7, getSection8 } from "./Home/actions"
import HeroSection from "./Home/HeroSection"
import CategoriesSection from "./Home/CategoriesSection"
import Section3 from "./Home/Section3"
import Section4 from "./Home/Section4"
import Section5 from "./Home/Section5"
import Section6 from "./Home/Section6"
import Section7 from "./Home/Section7"
import Section8 from "./Home/Section8"
import Link from "next/link";


export default async function Home() {
  const [slides, categories, section3, section4, section5, section6, section7, section8] = await Promise.all([
    getHeroSlides(),
    getHomeCategories(),
    getSection3(),
    getSection4(),
    getSection5(),
    getSection6(),
    getSection7(),
    getSection8(),
  ])

  return (
    <main>
      <div className="sr-only">
        {slides.map((slide, i) => (
          <div key={slide.id}>
            {i === 0
              ? <h1 dangerouslySetInnerHTML={{ __html: slide.header }} />
              : <h2 dangerouslySetInnerHTML={{ __html: slide.header }} />}
            <Link href={slide.buttonHref ?? "#"}>{slide.buttonLabel}</Link>
            {slide.buttonLabel && slide.buttonHref && (
              <a href={slide.buttonHref}>{slide.buttonLabel}</a>
            )}
            {slide.products.map(sp => (
              <a key={sp.id} href={`/boutique/${sp.product.slug}`}>{sp.product.title}</a>
            ))}
          </div>
        ))}
        {categories.map(cat => (
          <div key={cat.id}>
            <h2><a href={`/boutique?category=${cat.slug}`}>{cat.name}</a></h2>
            {cat.description && <p>{cat.description}</p>}
          </div>
        ))}
        {section3 && (
          <div>
            <h2>{section3.header}</h2>
            {section3.description && <p>{section3.description}</p>}
            {section3.product1 && <a href={`/boutique/${section3.product1.slug}`}>{section3.product1.title}</a>}
            {section3.product2 && <a href={`/boutique/${section3.product2.slug}`}>{section3.product2.title}</a>}
            {section3.featuredProducts.map(fp => (
              <a key={fp.id} href={`/boutique/${fp.product.slug}`}>{fp.product.title}</a>
            ))}
          </div>
        )}
        {section4 && (
          <div>
            {section4.category && <h2>{section4.category.name}</h2>}
            {section4.products.map(p => (
              <a key={p.id} href={`/boutique/${p.slug}`}>{p.title}</a>
            ))}
          </div>
        )}
        {section5 && (
          <div>
            {section5.products.map(sp => (
              <a key={sp.id} href={`/boutique/${sp.product.slug}`}>{sp.product.title}</a>
            ))}
          </div>
        )}
        {section6 && section6.category && (
          <div>
            <h2>{section6.category.name}</h2>
            {section6.products.map(p => (
              <a key={p.id} href={`/boutique/${p.slug}`}>{p.title}</a>
            ))}
          </div>
        )}
        {section7 && (
          <div>
            {section7.title1 && <p>{section7.title1}</p>}
            {section7.title2 && <p>{section7.title2}</p>}
            <a href={section7.type === "flash" ? "/ventes-flash" : "/promotions"}>Voir nos offres</a>
          </div>
        )}
      </div>
      <HeroSection slides={slides} />
      <CategoriesSection categories={categories} />
      {section3 && <Section3 data={section3} />}
      {section4 && <Section4 data={section4} />}
      {section5 && <Section5 data={section5} />}
      <Section6 data={section6} />
      {section7 && <Section7 data={section7} />}
      <Section8 images={section8} />
    </main>
  )
}