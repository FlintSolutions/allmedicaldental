import { Suspense } from "react"
import BoutiqueContent from "./BoutiqueContent"

export default function BoutiquePage() {
  return (
    <>
      <Suspense>
        <BoutiqueContent />
      </Suspense>
    </>
  )
}