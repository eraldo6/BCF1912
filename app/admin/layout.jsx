import { createClient } from '../../lib/supabase/server'
import { SessionTimeout } from './session-timeout'
import { AdminLangProvider } from './admin-i18n'

export default async function AdminLayout({ children }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <AdminLangProvider>
      {user && <SessionTimeout />}
      {children}
    </AdminLangProvider>
  )
}
