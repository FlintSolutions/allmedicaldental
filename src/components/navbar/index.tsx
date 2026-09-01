import { getNavUser, getNavCategories, hasLivePromotion, isFlashVenteActive } from "./navbar.actions"
import Navbar from "./navbar"
import MobNavbar from "./mobnavbar"

export default async function NavbarWrapper({ shippingThreshold }: { shippingThreshold: number }) {
  const [user, categories, showPromo, showFlash] = await Promise.all([
    getNavUser(),
    getNavCategories(),
    hasLivePromotion(),
    isFlashVenteActive(),
  ])
  return (
    <>
      <Navbar user={user} categories={categories} showPromo={showPromo} showFlash={showFlash} shippingThreshold={shippingThreshold} />
      <MobNavbar user={user} categories={categories} showPromo={showPromo} showFlash={showFlash} shippingThreshold={shippingThreshold} />
    </>
  )
}