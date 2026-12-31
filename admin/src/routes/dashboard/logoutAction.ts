import { redirect } from 'react-router'
import { logOut } from '../../api/auth.ts'

export async function logoutAction() {
  await logOut()
  return redirect('/login')
}
