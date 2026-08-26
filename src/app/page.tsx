import { getHeroSlides, getHomeCategories, getSection3, getSection4, getSection5, getRandomProducts, getSection7, getSection8 } from "./Home/actions"
import HeroSection from "./Home/HeroSection"
import CategoriesSection from "./Home/CategoriesSection"
import Section3 from "./Home/Section3"
import Section4 from "./Home/Section4"
import Section5 from "./Home/Section5"
import Section6 from "./Home/Section6"
import Section7 from "./Home/Section7"
import Section8 from "./Home/Section8"

export default async function Home() {
  const [slides, categories, section3, section4, section5, randomProducts, section7, section8] = await Promise.all([
    getHeroSlides(),
    getHomeCategories(),
    getSection3(),
    getSection4(),
    getSection5(),
    getRandomProducts(),
    getSection7(),
    getSection8(),
  ])
  return (
    <main>
      <HeroSection slides={slides} />
      <CategoriesSection categories={categories} />
      {section3 && <Section3 data={section3} />}
      {section4 && <Section4 data={section4} />}
      {section5 && <Section5 data={section5} />}
      <Section6 products={randomProducts} />
      {section7 && <Section7 data={section7} />}
      <Section8 images={section8} />
    </main>
  )
}