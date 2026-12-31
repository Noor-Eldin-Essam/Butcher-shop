import { useState } from 'react'
import type { SavedAddress } from '../../api/addresses.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { AddressFields } from './AddressFields.tsx'
import { NEW_ADDRESS } from './addressChoice.ts'
import styles from './Choice.module.css'

/** An address from an order before this one, or a new one. The first order has only the fields. */
export function AddressChoice({ saved }: { saved: SavedAddress[] }) {
  const { texts } = useLanguage()
  const [chosenId, setChosenId] = useState(saved[0]?.id ?? null)
  const labels = texts.addressParts

  if (saved.length === 0) return <AddressFields title={texts.address} />
  return (
    <>
      <fieldset className={styles.choice}>
        <legend>{texts.address}</legend>
        {saved.map(({ id, ...address }) => (
          <label key={id}>
            <input
              type="radio"
              name="savedAddress"
              value={JSON.stringify(address)}
              checked={id === chosenId}
              onChange={() => setChosenId(id)}
            />
            <span>
              <bdi>
                {address.area}
                {texts.listSeparator}
                {address.street}
              </bdi>
              <small>
                {(['building', 'floor', 'apartment', 'landmark'] as const)
                  .filter((part) => address[part])
                  .map((part) => `${labels[part]}: ${address[part]}`)
                  .join(texts.listSeparator)}
              </small>
            </span>
          </label>
        ))}
        <label>
          <input
            type="radio"
            name="savedAddress"
            value={NEW_ADDRESS}
            checked={chosenId === null}
            onChange={() => setChosenId(null)}
          />
          <span>
            {texts.newAddress}
            <small>{texts.newAddressHint}</small>
          </span>
        </label>
      </fieldset>
      {chosenId === null && <AddressFields title={texts.newAddress} />}
    </>
  )
}
