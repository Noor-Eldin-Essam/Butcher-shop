import { findSavedAddresses } from '../repositories/addresses.ts'
import type { SavedAddressParts } from '../repositories/addresses.ts'
import { BusinessError } from './errors.ts'

/** The first three are null only in orders from before the address had parts, which have all of it in the street. */
export type Address = { [Part in keyof SavedAddressParts]: string | null }

const toOneLine = (text: string) => text.replace(/\s+/g, ' ')
const toOneLineOrNull = (text: string | null) => (text === null ? null : toOneLine(text))

/** Where the driver goes. A villa has no floor or flat, so only the first three must be there. */
export function cleanAddress(input: Address): SavedAddressParts {
  const { area, street, building, floor, apartment, landmark } = input
  if (!area || !street || !building) throw new BusinessError('invalid_address')
  const address = {
    area: toOneLine(area),
    street: toOneLine(street),
    building: toOneLine(building),
    floor: toOneLineOrNull(floor),
    apartment: toOneLineOrNull(apartment),
    landmark: toOneLineOrNull(landmark),
  }
  if (Object.values(address).some((part) => part !== null && /\p{Cc}/u.test(part))) {
    throw new BusinessError('invalid_address')
  }
  return address
}

/** Only the parts of the address, out of a row that has more. */
export const getAddress = ({ area, street, building, floor, apartment, landmark }: Address): Address => ({
  area,
  street,
  building,
  floor,
  apartment,
  landmark,
})

/** What the customer can choose from instead of writing it again, the last one used first. */
export async function getSavedAddresses(userId: number) {
  const addresses = await findSavedAddresses(userId)
  return addresses.map((address) => ({ id: address.id, ...getAddress(address) }))
}
