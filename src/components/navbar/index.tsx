import { getNavUser, getNavCategories, hasLivePromotion, isFlashVenteActive } from "./navbar.actions"
import Navbar from "./navbar"
import MobNavbar from "./mobnavbar"

export default async function NavbarWrapper() {
  const [user, categories, showPromo, showFlash] = await Promise.all([
    getNavUser(),
    getNavCategories(),
    hasLivePromotion(),
    isFlashVenteActive(),
  ])
  return (
    <>
      <Navbar user={user} categories={categories} showPromo={showPromo} showFlash={showFlash} />
      <MobNavbar user={user} categories={categories} showPromo={showPromo} showFlash={showFlash} />
    </>
  )
}