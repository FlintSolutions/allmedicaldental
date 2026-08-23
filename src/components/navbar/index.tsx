import { getNavUser, getNavCategories } from "./navbar.actions"
import Navbar from "./navbar"
import MobNavbar from "./mobnavbar"

export default async function NavbarWrapper() {
  const [user, categories] = await Promise.all([getNavUser(), getNavCategories()])

  return (
    <>
      <Navbar user={user} categories={categories} />
      <MobNavbar user={user} categories={categories} />
    </>
  )
}