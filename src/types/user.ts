export type AccountType = "PARTICULIER" | "PROFESSIONNEL"

export type UserProfile = {
  accountType: AccountType
  firstName: string
  lastName: string
  phone: string
  acceptedCGV: boolean
  deliveryAddress: string
  deliveryCity: string
  deliveryPostalCode: string
  raisonSociale?: string
  rc?: string
  siegeAddress?: string
  siegeCity?: string
  siegePostalCode?: string
  siegeSameAsDelivery?: boolean
}

export type User = {
  id: number
  email: string
  step1Complete: boolean
  step2Complete: boolean
  profile: UserProfile | null
}