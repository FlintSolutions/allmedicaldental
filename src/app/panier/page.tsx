import CartClient from "./CartClient"
import { getWhatsapp, getShippingThreshold } from "./actions"

export default async function CartPage() {
  const [whatsapp, shippingThreshold] = await Promise.all([
    getWhatsapp(),
    getShippingThreshold(),
  ])
  return <CartClient whatsapp={whatsapp} shippingThreshold={shippingThreshold} />
}