'use client'

/* Übersetzung des Admin-Bereichs (nur Oberfläche: Überschriften, Spalten,
   Buttons, Meldungen). Die Texte stehen in lib/admin-translations.js
   (getrennt von der Website, damit Besucher sie nicht mitladen). Datensätze und Auswahlwerte, die in der Datenbank landen
   (z.B. Kategorie „Heimspiel“), bleiben unverändert.
   Die Sprache wird mit der Hauptseite geteilt (localStorage "bcf_lang"). */

import { createContext, useContext } from 'react'
import { usePersistedLang } from '../../lib/use-persisted-lang'
import { ADMIN_TRANSLATIONS } from '../../lib/admin-translations'
import { LangToggleButton } from '../../components/lang-toggle-button'

const AdminLangContext = createContext({ lang: 'DE', setLang: () => {} })

export function AdminLangProvider({ children }) {
  const [lang, setLang] = usePersistedLang()
  return (
    <AdminLangContext.Provider value={{ lang, setLang }}>
      {children}
    </AdminLangContext.Provider>
  )
}

export function useAdminT() {
  const { lang, setLang } = useContext(AdminLangContext)
  const dict = ADMIN_TRANSLATIONS[lang] ?? ADMIN_TRANSLATIONS.DE
  const t = (key) => dict[key] ?? ADMIN_TRANSLATIONS.DE[key] ?? key
  /* Datumsformat bewusst in beiden Sprachen deutsch (11.12.2026, 14:30);
     im Englischen nur ohne „Uhr“ */
  const locale = 'de-DE'
  const formatDateTime = (iso) => {
    if (!iso) return '—'
    const d = new Date(iso)
    return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
      + ', ' + d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) + t('common.oclock')
  }
  const formatDate = (iso) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
  return { t, lang, setLang, formatDateTime, formatDate }
}

/* Sprachumschalter: derselbe Button wie auf der Website */
export function AdminLangToggle() {
  const { lang, setLang } = useAdminT()
  return <LangToggleButton lang={lang} setLang={setLang} />
}

/* Kopfzeile des Dashboards (Client, damit sie übersetzt werden kann) */
export function AdminHeader({ email, signOutAction }) {
  const { t } = useAdminT()
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--bone-100)', fontSize: '2rem', marginBottom: '4px' }}>
          Admin Dashboard
        </h1>
        <p style={{ color: 'var(--bone-500)', fontSize: '0.875rem' }}>
          {t('dash.loggedInAs')} {email}
        </p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <AdminLangToggle />
        <form action={signOutAction}>
          <button type="submit" className="btn btn-ghost">
            {t('dash.logout')}
          </button>
        </form>
      </div>
    </div>
  )
}

/* Fehlermeldung beim Laden einer Tabelle */
export function AdminLoadError({ message }) {
  const { t } = useAdminT()
  return (
    <p style={{ color: '#ef4444', fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>
      {t('common.error')}: {message}
    </p>
  )
}
