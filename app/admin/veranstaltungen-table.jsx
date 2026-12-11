'use client'

import { useState, useRef, useTransition, useEffect } from 'react'
import { useAdminT } from './admin-i18n'
import { softDeleteVeranstaltung, createVeranstaltung, updateVeranstaltung, toggleVeranstaltungVeroeffentlicht } from './actions'

const COLUMNS = [
  { key: 'veroeffentlicht', label: 'col.status' },
  { key: 'quelle',          label: 'col.source' },
  { key: 'erstellt_von',     label: 'col.createdBy' },
  { key: 'created_at',       label: 'col.createdAt' },
  { key: 'aktualisiert_von', label: 'col.updatedBy' },
  { key: 'updated_at',       label: 'col.updatedAt' },
  { key: 'termin',         label: 'col.date' },
  { key: 'termin_ende',   label: 'col.dateEnd' },
  { key: 'ganztaegig',    label: 'col.allDay' },
  { key: 'dauer_stunden', label: 'col.duration' },
  { key: 'titel',          label: 'col.title' },
  { key: 'spielart',       label: 'col.discipline' },
  { key: 'kategorie',      label: 'col.category' },
  { key: 'staffel',        label: 'col.league' },
  { key: 'spieltag',       label: 'col.matchday' },
  { key: 'heimmannschaft', label: 'col.home' },
  { key: 'gastmannschaft', label: 'col.away' },
  { key: 'austragungsort', label: 'col.venue' },
]

function toDatetimeLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function DeleteModal({ row, onConfirm, onCancel, isPending }) {
  const { t } = useAdminT()
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: 'var(--ink-100)',
        border: '1px solid var(--ink-300)',
        borderRadius: '12px',
        padding: '32px',
        maxWidth: '420px',
        width: '100%',
        margin: '0 16px',
      }}>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          color: 'var(--bone-100)',
          fontSize: '1.25rem',
          marginBottom: '16px',
        }}>
          {t('ev.deleteQ')}
        </h3>
        <p style={{
          color: 'var(--bone-300)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          background: 'var(--ink-200)',
          padding: '10px 12px',
          borderRadius: '6px',
          marginBottom: '24px',
        }}>
          {row.titel ?? row.id}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            className="btn btn-ghost"
            style={{ fontSize: '0.875rem' }}
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              cursor: isPending ? 'not-allowed' : 'pointer',
              opacity: isPending ? 0.6 : 1,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.875rem',
            }}
          >
            {isPending ? t('common.deleting') : t('common.yesDelete')}
          </button>
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', background: 'var(--ink-300)',
  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px',
  padding: '8px 12px', color: 'var(--bone-100)', fontSize: '0.875rem',
  boxSizing: 'border-box', fontFamily: 'inherit',
}
const labelStyle = {
  display: 'block', color: 'var(--bone-300)', fontSize: '0.8rem', marginBottom: '4px',
}

const STAFFEL_LABELS = { LL: 'Landesliga', BL: 'Bezirksliga', VL: 'Verbandsliga', OL: 'Oberliga' }

function VeranstaltungModal({ row, onClose, onSuccess, onError, isPending, startTransition }) {
  const { t } = useAdminT()
  const isEdit = row != null
  const [saveError, setSaveError] = useState(null)
  const [ganztaegig, setGanztaegig] = useState(row?.ganztaegig ?? false)
  const [terminValue, setTerminValue] = useState(toDatetimeLocal(row?.termin) ?? '')
  const formRef = useRef(null)
  const [titelValue, setTitelValue] = useState(row?.titel ?? '')

  function konstruiereTitel() {
    const fd = new FormData(formRef.current)
    const spielart  = fd.get('spielart') || ''
    const kategorie = fd.get('kategorie') || ''
    const staffel   = fd.get('staffel') || ''
    const spieltag  = fd.get('spieltag') || ''
    const heim      = fd.get('heimmannschaft') || ''
    const gast      = fd.get('gastmannschaft') || ''

    let title = [spielart, kategorie].filter(Boolean).join(' ')
    if (staffel) title += ' ' + (STAFFEL_LABELS[staffel] || staffel)
    if (spieltag) title += ` | ${spieltag}. Spieltag`
    if (heim && gast) title += `: ${heim} vs. ${gast}`
    else if (heim)    title += `: ${heim}`

    setTitelValue(title)
  }

  const maxDauer = terminValue ? (() => {
    const d = new Date(terminValue)
    const totalMinutes = 24 * 60 - (d.getHours() * 60 + d.getMinutes())
    return Math.floor((totalMinutes / 60) * 2) / 2
  })() : 23.5

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    setSaveError(null)
    startTransition(async () => {
      const result = isEdit
        ? await updateVeranstaltung(row.id, formData)
        : await createVeranstaltung(formData)
      if (result?.error) {
        console.error('[Veranstaltung save error]', result.error)
        setSaveError(t('common.saveFailed'))
        onError()
      } else {
        onSuccess()
      }
    })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflowY: 'auto', padding: '24px 16px',
    }}>
      <div style={{
        background: 'var(--ink-100)', border: '1px solid var(--ink-300)',
        borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '520px',
      }}>
        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--bone-100)', fontSize: '1.25rem', marginBottom: '24px' }}>
          {isEdit ? t('ev.editTitle') : t('ev.createTitle')}
        </h3>

        <form onSubmit={handleSubmit} key={row?.id ?? 'create'} ref={formRef}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>{t('ev.titleLabel')}</label>
              <input name="titel" type="text" required style={inputStyle}
                placeholder={t('ev.titlePh')}
                value={titelValue} onChange={e => setTitelValue(e.target.value)} />
              <p style={{ color: 'var(--bone-500)', fontSize: '0.75rem', margin: '4px 0 6px', lineHeight: 1.6 }}>
                {t('ev.patternIntro')}<br />
                <span style={{ color: 'var(--bone-400)' }}>&lt;Spielart&gt; &lt;Kategorie&gt; &lt;Staffel&gt; | &lt;x&gt;. Spieltag: &lt;Heim&gt; vs. &lt;Gast&gt;</span><br />
                <span style={{ color: 'var(--bone-600)' }}>Pool Heimspiel Landesliga | 1. Spieltag: BC Frankfurt 1912 e.V. 1 vs. Gegnerverein</span>
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={konstruiereTitel}
                    disabled={titelValue !== ''}
                    className="btn-konstruieren"
                    style={{ ...inputStyle, width: 'auto', fontSize: '0.875rem', whiteSpace: 'nowrap', flexShrink: 0 }}
                  >
                    {t('ev.buildTitle')}
                  </button>
                  <span style={{ fontSize: '0.75rem', color: 'var(--bone-600)', lineHeight: 1.5 }}>
                    {t('ev.buildUses')}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label style={labelStyle}>{t('col.discipline')}</label>
              <select name="spielart" style={inputStyle} defaultValue={row?.spielart ?? ''}>
                <option value="">{t('common.none')}</option>
                <option value="Pool">Pool</option>
                <option value="Snooker">Snooker</option>
                <option value="Karambol GB">Karambol GB</option>
                <option value="Karambol KB">Karambol KB</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>{t('ev.categoryLabel')}</label>
              <select name="kategorie" required style={inputStyle} defaultValue={row?.kategorie ?? ''}>
                <option value="" disabled>{t('common.none')}</option>
                <option value="Heimspiel">Heimspiel</option>
                <option value="Internes Vereinsturnier">Internes Vereinsturnier</option>
                <option value="Öffentliches Hausturnier">Öffentliches Hausturnier</option>
                <option value="Mitgliederversammlung">Mitgliederversammlung</option>
                <option value="Mannschaftstraining">Mannschaftstraining</option>
                <option value="Training Anfänger">Training Anfänger</option>
                <option value="Training Fortgeschritten">Training Fortgeschritten</option>
                <option value="Sonstiges">Sonstiges</option>
              </select>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>{t('ev.dateLabel')}</label>
              <input name="termin" type="datetime-local" required style={inputStyle}
                value={terminValue}
                onChange={e => setTerminValue(e.target.value)} />
            </div>

            <div>
              <label style={{ ...labelStyle, color: ganztaegig ? 'var(--bone-600)' : 'var(--bone-300)' }}>
                {t('ev.durationLabel')}
              </label>
              <input
                name="dauer_stunden"
                type="number"
                min="0.5"
                max={maxDauer}
                step="0.5"
                required={!ganztaegig}
                disabled={ganztaegig}
                style={{ ...inputStyle, opacity: ganztaegig ? 0.4 : 1, cursor: ganztaegig ? 'not-allowed' : 'auto' }}
                defaultValue={row?.dauer_stunden ?? ''}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '20px' }}>
              <input
                type="checkbox"
                id="ganztaegig-cb"
                name="ganztaegig"
                checked={ganztaegig}
                onChange={e => setGanztaegig(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--brass-500)' }}
              />
              <label htmlFor="ganztaegig-cb" style={{ ...labelStyle, marginBottom: 0, cursor: 'pointer', color: 'var(--bone-200)' }}>
                {t('col.allDay')}
              </label>
            </div>

            <div>
              <label style={labelStyle}>{t('col.league')}</label>
              <select name="staffel" style={inputStyle} defaultValue={row?.staffel ?? ''}>
                <option value="">{t('common.none')}</option>
                <option value="LL">LL — Landesliga</option>
                <option value="BL">BL — Bezirksliga</option>
                <option value="VL">VL — Verbandsliga</option>
                <option value="OL">OL — Oberliga</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>{t('col.matchday')}</label>
              <input name="spieltag" type="number" min="1" style={inputStyle}
                placeholder={t('ev.matchdayPh')} defaultValue={row?.spieltag ?? ''} />
            </div>

            <div>
              <label style={labelStyle}>{t('ev.homeTeam')}</label>
              <input name="heimmannschaft" type="text" style={inputStyle}
                defaultValue={row?.heimmannschaft ?? ''} />
            </div>

            <div>
              <label style={labelStyle}>{t('ev.awayTeam')}</label>
              <input name="gastmannschaft" type="text" style={inputStyle}
                defaultValue={row?.gastmannschaft ?? ''} />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>{t('ev.venueLabel')}</label>
              <input name="austragungsort" type="text" required style={inputStyle}
                defaultValue={row?.austragungsort ?? 'BC Frankfurt 1912 e.V.'} />
            </div>

            <div>
              <label style={labelStyle}>{t('col.status')}</label>
              <select name="veroeffentlicht" style={inputStyle} defaultValue={row?.veroeffentlicht === true ? 'true' : 'false'}>
                <option value="true">{t('common.published')}</option>
                <option value="false">{t('common.draft')}</option>
              </select>
            </div>

          </div>

          {saveError && (
            <p style={{
              color: '#f87171', background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '6px', padding: '10px 12px',
              fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginBottom: '12px',
            }}>
              {t('common.error')}: {saveError}
            </p>
          )}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ fontSize: '0.875rem' }}>
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn btn-brass"
              style={{ fontSize: '0.875rem', opacity: isPending ? 0.6 : 1 }}
            >
              {isPending ? t('common.saving') : isEdit ? t('common.saveChanges') : t('ev.createBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const DATA_COL_COUNT = COLUMNS.filter(c => c.key !== 'veroeffentlicht').length

export function VeranstaltungenTable({ rows: initialRows, userMap = {} }) {
  const { t, formatDateTime: formatTermin } = useAdminT()
  const [rows, setRows] = useState(initialRows)
  useEffect(() => { setRows(initialRows) }, [initialRows])
  const [sortCol, setSortCol] = useState('termin')
  const [sortDir, setSortDir] = useState('asc')
  const [deleteRow, setDeleteRow] = useState(null)
  const [editRow, setEditRow] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  const [isPending, startTransition] = useTransition()
  const topRef = useRef(null)
  const bottomRef = useRef(null)
  const tableRef = useRef(null)

  if (rows.length === 0) {
    return (
      <p style={{ color: 'var(--bone-500)', fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>
        {t('common.noEntries')}
      </p>
    )
  }

  const sorted = [...rows].sort((a, b) => {
    const av = a[sortCol]
    const bv = b[sortCol]
    if (av === null) return 1
    if (bv === null) return -1
    const cmp = av < bv ? -1 : av > bv ? 1 : 0
    return sortDir === 'asc' ? cmp : -cmp
  })

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortCol(col)
      setSortDir('asc')
    }
  }

  const handleConfirmDelete = () => {
    const id = deleteRow.id
    startTransition(async () => {
      const result = await softDeleteVeranstaltung(id)
      if (result?.error) {
        console.error('[Delete error]', result.error)
        setToast({ type: 'error', text: t('common.deleteFailed') })
      } else {
        setRows(prev => prev.filter(r => r.id !== id))
        setToast({ type: 'success', text: t('ev.deleted') })
      }
      setDeleteRow(null)
    })
  }

  const syncTop = () => { if (bottomRef.current) bottomRef.current.scrollLeft = topRef.current.scrollLeft }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--bone-200)', fontSize: '1.4rem', margin: 0 }}>
            {t('ev.heading')}
          </h2>
          {rows.length > 0 && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--bone-500)' }}>
              {rows.length} {rows.length === 1 ? t('common.entry') : t('common.entries')} · {DATA_COL_COUNT} {t('common.attributes')}
            </span>
          )}
        </div>
        <button onClick={() => setShowCreate(true)} className="btn btn-brass" style={{ fontSize: '0.875rem' }}>
          {t('ev.new')}
        </button>
      </div>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.03em', marginBottom: '20px' }}>
        {t('ev.hint1')}<br />
        {t('ev.hint2')}
      </p>

      {toast && (
        <div style={{
          position: 'fixed', bottom: '32px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 100, borderRadius: '8px', padding: '12px 28px',
          fontFamily: 'var(--font-mono)', fontSize: '0.875rem', fontWeight: 600,
          boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
          background: toast.type === 'error' ? 'rgba(220,38,38,0.95)' : 'rgba(22,163,74,0.95)',
          color: '#fff',
          border: toast.type === 'error' ? '1px solid #ef4444' : '1px solid #4ade80',
        }}>
          {toast.text}
        </div>
      )}

      {showCreate && (
        <VeranstaltungModal
          row={null}
          onClose={() => setShowCreate(false)}
          onSuccess={() => { setShowCreate(false); setToast({ type: 'success', text: t('ev.created') }) }}
          onError={() => setToast({ type: 'error', text: t('common.saveFailed') })}
          isPending={isPending}
          startTransition={startTransition}
        />
      )}

      {editRow && (
        <VeranstaltungModal
          row={editRow}
          onClose={() => setEditRow(null)}
          onSuccess={() => { setEditRow(null); setToast({ type: 'success', text: t('common.changesSaved') }) }}
          onError={() => setToast({ type: 'error', text: t('common.saveFailed') })}
          isPending={isPending}
          startTransition={startTransition}
        />
      )}

      {deleteRow && (
        <DeleteModal
          row={deleteRow}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteRow(null)}
          isPending={isPending}
        />
      )}

      {/* Obere Scrollbar */}
      <div ref={topRef} onScroll={syncTop} className="admin-scroll" style={{ overflowX: 'auto', overflowY: 'hidden', marginBottom: '4px' }}>
        <div ref={tableRef} style={{ height: '1px' }} />
      </div>

      {/* Tabelle */}
      <div ref={bottomRef} style={{ overflowX: 'hidden' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            color: 'var(--bone-300)',
          }}
          ref={el => {
            if (el && tableRef.current) {
              tableRef.current.style.width = el.scrollWidth + 'px'
            }
          }}
        >
          <thead>
            <tr>
              <th style={{ padding: '8px 12px', borderBottom: '1px solid var(--ink-300)' }} />
              {COLUMNS.map(({ key, label }) => {
                const active = sortCol === key
                return (
                  <th
                    key={key}
                    onClick={() => handleSort(key)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderBottom: '1px solid var(--ink-300)',
                      color: active ? 'var(--bone-200)' : 'var(--bone-500)',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    {t(label)} {active ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.id} style={{ borderBottom: '1px solid var(--ink-200)' }}>
                <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => setEditRow(row)}
                      title={t('common.edit')}
                      style={{
                        color: 'var(--bone-500)',
                        background: 'var(--ink-200)',
                        border: '1px solid var(--ink-300)',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        padding: '5px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        lineHeight: 1,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setDeleteRow(row)}
                      title={t('common.delete')}
                      style={{
                        color: 'var(--bone-500)',
                        background: 'var(--ink-200)',
                        border: '1px solid var(--ink-300)',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        padding: '5px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        lineHeight: 1,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                      </svg>
                    </button>
                  </div>
                </td>
                {COLUMNS.map(({ key }) => (
                  <td key={key} style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                    {key === 'veroeffentlicht'
                      ? <button
                          onClick={() => {
                            const next = !row.veroeffentlicht
                            setRows(prev => prev.map(r => r.id === row.id ? { ...r, veroeffentlicht: next } : r))
                            startTransition(async () => {
                              const result = await toggleVeranstaltungVeroeffentlicht(row.id, row.veroeffentlicht)
                              if (result?.error) {
                                setRows(prev => prev.map(r => r.id === row.id ? { ...r, veroeffentlicht: row.veroeffentlicht } : r))
                                setToast({ type: 'error', text: t('common.statusError') })
                              } else {
                                setToast({ type: 'success', text: next ? t('common.published') : t('common.savedAsDraft') })
                              }
                            })
                          }}
                          style={{ background: row.veroeffentlicht ? 'rgba(22,163,74,0.15)' : 'rgba(255,255,255,0.06)', color: row.veroeffentlicht ? '#4ade80' : 'var(--bone-500)', border: `1px solid ${row.veroeffentlicht ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '4px', padding: '2px 6px', fontSize: '0.65rem', fontFamily: 'var(--font-mono)', cursor: 'pointer', lineHeight: 1.4 }}
                        >
                          {row.veroeffentlicht ? t('common.published') : t('common.draft')}
                        </button>
                      : key === 'termin_ende'
                        ? row[key]
                          ? <span style={{ color: 'var(--bone-500)', fontStyle: 'italic' }}>{formatTermin(row[key])}</span>
                          : <span style={{ color: 'var(--bone-600)' }}>—</span>
                      : key === 'termin' || key === 'created_at' || key === 'updated_at'
                      ? key === 'updated_at' && row.updated_at !== row.created_at
                        ? <span style={{
                            background: 'rgba(255,255,255,0.10)',
                            color: 'var(--bone-300)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                          }}>{formatTermin(row.updated_at)}</span>
                        : formatTermin(row[key])
                      : key === 'aktualisiert_von'
                        ? row.aktualisiert_von == null
                          ? <span style={{ color: 'var(--bone-600)' }}>—</span>
                          : row.aktualisiert_von !== row.erstellt_von
                            ? <span style={{ background: 'rgba(255,255,255,0.10)', color: 'var(--bone-300)', padding: '2px 6px', borderRadius: '4px' }}>{userMap[row.aktualisiert_von] ?? row.aktualisiert_von}</span>
                            : <span style={{ color: 'var(--bone-400)' }}>{userMap[row.aktualisiert_von] ?? row.aktualisiert_von}</span>
                      : key === 'erstellt_von'
                        ? <span>{userMap[row[key]] ?? row[key] ?? <span style={{ color: 'var(--bone-600)' }}>—</span>}</span>
                      : key === 'ganztaegig'
                        ? row[key]
                          ? <span style={{ color: '#4ade80', fontSize: '0.9rem' }}>✓</span>
                          : <span style={{ color: '#f87171', fontSize: '0.9rem' }}>✕</span>
                      : key === 'dauer_stunden'
                        ? row[key] != null
                          ? <span style={{ fontFamily: 'var(--font-mono)' }}>{row[key]} h</span>
                          : <span style={{ color: 'var(--bone-600)' }}>—</span>
                      : key === 'spielart' && row[key]
                        ? <span style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            ...(row[key] === 'Pool'          ? { background: 'rgba(60,120,200,0.2)',  color: '#6fa3e0', border: '1px solid rgba(60,120,200,0.3)' }  :
                                row[key] === 'Snooker'       ? { background: 'rgba(60,180,100,0.2)',  color: '#6dc98a', border: '1px solid rgba(60,180,100,0.3)' }  :
                                row[key] === 'Karambol KB'   ? { background: 'rgba(210,60,90,0.15)',  color: '#e87a8e', border: '1px solid rgba(210,60,90,0.25)' }   :
                                                               { background: 'rgba(200,70,70,0.2)',   color: '#e08080', border: '1px solid rgba(200,70,70,0.3)' }),
                          }}>{row[key]}</span>
                      : key === 'quelle'
                        ? <span style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: row[key] === 'Manuell' ? 'rgba(180,140,60,0.2)' : 'rgba(60,120,200,0.2)',
                            color: row[key] === 'Manuell' ? '#c8a84b' : '#6fa3e0',
                            border: `1px solid ${row[key] === 'Manuell' ? 'rgba(180,140,60,0.3)' : 'rgba(60,120,200,0.3)'}`,
                          }}>{row[key]}</span>
                      : row[key] === null
                        ? <span style={{ color: 'var(--bone-600)' }}>—</span>
                        : String(row[key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
