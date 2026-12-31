import { app } from './app.ts'
import { syncAdminAccount } from './services/adminAccount.ts'

const port = Number(process.env.PORT ?? 4000)

try {
  await syncAdminAccount({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })
} catch (error) {
  console.error('Could not prepare the admin account:', error instanceof Error ? error.message : error)
  process.exit(1)
}

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Server running on http://localhost:${port}`)
})
