import { useState } from 'react'
import { useActionData } from 'react-router'

/**
 * What the last sent form came back with. useActionData forgets it when the page loads again by itself, which happens
 * with every new order: a customer's new password would leave the screen before anybody has read it.
 */
export function useActionResult<Action>() {
  const latest = useActionData<Action>()
  const [kept, setKept] = useState(latest)
  if (latest !== undefined && latest !== kept) setKept(latest)
  return latest ?? kept
}
