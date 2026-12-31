/** A text field of a submitted form, or an empty text when it is not there. */
export function readText(form: FormData, name: string): string {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}
