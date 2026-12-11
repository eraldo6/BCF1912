'use client'

import { useState, useRef, useTransition, useEffect } from 'react'
import { createClient } from '../../lib/supabase/client'
import { useAdminT } from './admin-i18n'
import { createBeitrag, updateBeitrag, softDeleteBeitrag, toggleBeitragVeroeffentlicht } from './beitraege-actions'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL

const COLUMNS = [
  { key: 'veroeffentlicht', label: 'col.status' },
  { key: 'quelle_info',       label: 'col.createdBy' },
  { key: 'created_at',       label: 'col.createdAt' },
  { key: 'aktualisiert_von', label: 'col.updatedBy' },
  { key: 'updated_at',       label: 'col.updatedAt' },
  { key: 'datum',           label: 'col.displayDate' },
  { key: 'titel',           label: 'col.title' },
  { key: 'subtitel',        label: 'col.subtitle' },
  { key: 'inhalt',          label: 'col.content' },
  { key: 'bild_url',        label: 'col.image' },
]

const inputStyle = {
  width: '100%', background: 'var(--ink-300)',
  border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px',
  padding: '8px 12px', color: 'var(--bone-100)', fontSize: '0.875rem',
  boxSizing: 'border-box', fontFamily: 'inherit',
}
const labelStyle = {
  display: 'block', color: 'var(--bone-300)', fontSize: '0.8rem', marginBottom: '4px',
}
const btnStyle = {
  color: 'var(--bone-500)', background: 'var(--ink-200)',
  border: '1px solid var(--ink-300)', borderRadius: '6px',
  cursor: 'pointer', padding: '5px 8px',
  display: 'flex', alignItems: 'center', lineHeight: 1,
}

function TitelCounter({ name, max, initialLen = 0 }) {
  const [len, setLen] = useState(initialLen)
  const ref = useRef(null)
  useEffect(() => {
    const form = ref.current?.closest('form')
    const input = form?.elements[name]
    if (!input) return
    setLen(input.value.length)
    const handler = () => setLen(input.value.length)
    input.addEventListener('input', handler)
    return () => input.removeEventListener('input', handler)
  }, [name])
  return (
    <span ref={ref} style={{ color: len > max * 0.9 ? '#f87171' : 'var(--bone-600)', fontSize: '0.75rem' }}>
      {len}/{max}
    </span>
  )
}

function DeleteModal({ row, onConfirm, onCancel, isPending }) {
  const { t } = useAdminT()
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: 'var(--ink-100)', border: '1px solid var(--ink-300)', borderRadius: '12px', padding: '32px', maxWidth: '420px', width: '100%', margin: '0 16px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--bone-100)', fontSize: '1.25rem', marginBottom: '16px' }}>
          {t('news.deleteQ')}
        </h3>
        <p style={{ color: 'var(--bone-300)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', background: 'var(--ink-200)', padding: '10px 12px', borderRadius: '6px', marginBottom: '24px' }}>
          {row.titel ?? row.id}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button onClick={onCancel} className="btn btn-ghost" style={{ fontSize: '0.875rem' }}>{t('common.cancel')}</button>
          <button onClick={onConfirm} disabled={isPending} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1, fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>
            {isPending ? t('common.deleting') : t('common.yesDelete')}
          </button>
        </div>
      </div>
    </div>
  )
}

function BeitragModal({ row, onClose, onSuccess, onError, isPending, startTransition, userMap }) {
  const { t } = useAdminT()
  const isEdit = row != null
  const [saveError, setSaveError] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(row?.bild_url ?? null)
  const [imageRemoved, setImageRemoved] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    setSaveError(null)

    let bild_url = imageRemoved ? null : (row?.bild_url ?? null)

    if (imageFile) {
      setUploading(true)
      const supabase = createClient()
      const ext = imageFile.name.split('.').pop()
      const path = `beitraege/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(path, imageFile, { upsert: true })

      if (uploadError) {
        console.error('[Image upload error]', uploadError)
        setSaveError(t('common.uploadFailed'))
        setUploading(false)
        onError()
        return
      }
      bild_url = `${SUPABASE_URL}/storage/v1/object/public/media/${path}`
      setUploading(false)
    }

    formData.set('bild_url', bild_url ?? '')

    startTransition(async () => {
      const result = isEdit
        ? await updateBeitrag(row.id, formData)
        : await createBeitrag(formData)

      if (result?.error) {
        console.error('[Beitrag save error]', result.error)
        setSaveError(t('common.saveFailed'))
        onError()
      } else {
        onSuccess()
      }
    })
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', padding: '24px 16px' }}>
      <div style={{ background: 'var(--ink-100)', border: '1px solid var(--ink-300)', borderRadius: '12px', padding: '32px', width: '100%', maxWidth: '560px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--bone-100)', fontSize: '1.25rem', marginBottom: '24px' }}>
          {isEdit ? t('news.editTitle') : t('news.createTitle')}
        </h3>

        <form onSubmit={handleSubmit} key={row?.id ?? 'create'}>
          <div style={{ display: 'grid', gap: '16px', marginBottom: '16px' }}>

            <div>
              <label style={{ ...labelStyle, display: 'flex', justifyContent: 'space-between' }}>
                <span>{t('news.titleLabel')}</span>
                <TitelCounter name="titel" max={55} initialLen={row?.titel?.length ?? 0} />
              </label>
              <input name="titel" type="text" required maxLength={55} pattern=".*\S.*" style={inputStyle} defaultValue={row?.titel ?? ''} placeholder={t('news.titlePh')} />
            </div>

            <div>
              <label style={{ ...labelStyle, display: 'flex', justifyContent: 'space-between' }}>
                <span>{t('news.subtitleLabel')}</span>
                <TitelCounter name="subtitel" max={80} initialLen={row?.subtitel?.length ?? 0} />
              </label>
              <input name="subtitel" type="text" required maxLength={80} pattern=".*\S.*" style={inputStyle} defaultValue={row?.subtitel ?? ''} placeholder={t('news.subtitlePh')} />
            </div>

            <div>
              <label style={labelStyle}>{t('news.displayDateLabel')}</label>
              <input name="datum" type="date" required style={inputStyle} defaultValue={row?.datum ?? ''} />
            </div>

            <div>
              <label style={labelStyle}>{t('col.content')}</label>
              <textarea
                name="inhalt"
                rows={6}
                style={{ ...inputStyle, resize: 'vertical' }}
                defaultValue={row?.inhalt ?? ''}
                placeholder={t('news.contentPh')}
                onInput={e => {
                  const v = e.target.value
                  e.target.setCustomValidity(v.length > 0 && !v.trim() ? t('news.contentBlank') : '')
                }}
              />
            </div>

            <div>
              <label style={labelStyle}>{t('col.image')}</label>
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ color: 'var(--bone-300)', fontSize: '0.875rem' }} />
              {imagePreview && (
                <div style={{ marginTop: '8px', position: 'relative', display: 'inline-block' }}>
                  <img src={imagePreview} alt={t('common.preview')} style={{ display: 'block', maxHeight: '160px', borderRadius: '6px', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={() => { setImagePreview(null); setImageFile(null); setImageRemoved(true) }}
                    style={{ position: 'absolute', top: '6px', right: '6px', background: 'rgba(0,0,0,0.7)', color: '#fff', border: 'none', borderRadius: '4px', padding: '3px 8px', fontSize: '0.75rem', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                  >
                    {t('news.removeImage')}
                  </button>
                </div>
              )}
            </div>

            <div>
              <label style={labelStyle}>{t('col.status')}</label>
              <select name="veroeffentlicht" style={inputStyle} defaultValue={row?.veroeffentlicht === true ? 'true' : 'false'}>
                <option value="false">{t('common.draft')}</option>
                <option value="true">{t('common.published')}</option>
              </select>
            </div>

          </div>

          {saveError && (
            <p style={{ color: '#f87171', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '6px', padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginBottom: '12px' }}>
              {t('common.error')}: {saveError}
            </p>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ fontSize: '0.875rem' }}>{t('common.cancel')}</button>
            <button type="submit" disabled={isPending || uploading} className="btn btn-brass" style={{ fontSize: '0.875rem', opacity: (isPending || uploading) ? 0.6 : 1 }}>
              {uploading ? t('news.uploadingImage') : isPending ? t('common.saving') : isEdit ? t('common.saveChanges') : t('news.createBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const DATA_COL_COUNT = COLUMNS.filter(c => c.key !== 'veroeffentlicht').length

export function BeitraegeTable({ rows: initialRows, userMap = {} }) {
  const { t, formatDateTime: formatDatum, formatDate } = useAdminT()
  const [rows, setRows] = useState(initialRows)
  useEffect(() => { setRows(initialRows) }, [initialRows])
  const [sortCol, setSortCol] = useState('created_at')
  const [sortDir, setSortDir] = useState('desc')
  const [deleteRow, setDeleteRow] = useState(null)
  const [editRow, setEditRow] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [toast, setToast] = useState(null)
  const [isPending, startTransition] = useTransition()
  const topRef = useRef(null)
  const bottomRef = useRef(null)
  const tableRef = useRef(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  const sorted = [...rows].sort((a, b) => {
    const av = a[sortCol], bv = b[sortCol]
    if (av === null) return 1
    if (bv === null) return -1
    const cmp = av < bv ? -1 : av > bv ? 1 : 0
    return sortDir === 'asc' ? cmp : -cmp
  })

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  const handleConfirmDelete = () => {
    const id = deleteRow.id
    startTransition(async () => {
      const result = await softDeleteBeitrag(id)
      if (result?.error) {
        console.error('[Delete error]', result.error)
        setToast({ type: 'error', text: t('common.deleteFailed') })
      } else {
        setRows(prev => prev.filter(r => r.id !== id))
        setToast({ type: 'success', text: t('news.deleted') })
      }
      setDeleteRow(null)
    })
  }

  const syncTop = () => { if (bottomRef.current) bottomRef.current.scrollLeft = topRef.current.scrollLeft }

  return (
    <div>
      {toast && (
        <div style={{ position: 'fixed', bottom: '32px', left: '50%', transform: 'translateX(-50%)', zIndex: 100, borderRadius: '8px', padding: '12px 28px', fontFamily: 'var(--font-mono)', fontSize: '0.875rem', fontWeight: 600, boxShadow: '0 4px 24px rgba(0,0,0,0.5)', background: toast.type === 'error' ? 'rgba(220,38,38,0.95)' : 'rgba(22,163,74,0.95)', color: '#fff', border: toast.type === 'error' ? '1px solid #ef4444' : '1px solid #4ade80' }}>
          {toast.text}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--bone-200)', fontSize: '1.4rem', margin: 0 }}>{t('news.heading')}</h2>
          {rows.length > 0 && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--bone-500)' }}>
              {rows.length} {rows.length === 1 ? t('common.entry') : t('common.entries')} · {DATA_COL_COUNT} {t('common.attributes')}
            </span>
          )}
        </div>
        <button onClick={() => setShowCreate(true)} className="btn btn-brass" style={{ fontSize: '0.875rem' }}>
          {t('news.new')}
        </button>
      </div>

      {showCreate && (
        <BeitragModal
          row={null}
          onClose={() => setShowCreate(false)}
          onSuccess={() => { setShowCreate(false); setToast({ type: 'success', text: t('news.created') }) }}
          onError={() => setToast({ type: 'error', text: t('common.saveFailed') })}
          isPending={isPending}
          startTransition={startTransition}
          userMap={userMap}
        />
      )}

      {editRow && (
        <BeitragModal
          row={editRow}
          onClose={() => setEditRow(null)}
          onSuccess={() => { setEditRow(null); setToast({ type: 'success', text: t('common.changesSaved') }) }}
          onError={() => setToast({ type: 'error', text: t('common.saveFailed') })}
          isPending={isPending}
          startTransition={startTransition}
          userMap={userMap}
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

      {rows.length === 0 ? (
        <p style={{ color: 'var(--bone-500)', fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>{t('news.empty')}</p>
      ) : (
        <>
          <div ref={topRef} onScroll={syncTop} className="admin-scroll" style={{ overflowX: 'auto', overflowY: 'hidden', marginBottom: '4px' }}>
            <div ref={tableRef} style={{ height: '1px' }} />
          </div>
          <div ref={bottomRef} style={{ overflowX: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--bone-300)' }}
              ref={el => { if (el && tableRef.current) tableRef.current.style.width = el.scrollWidth + 'px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '8px 12px', borderBottom: '1px solid var(--ink-300)' }} />
                  {COLUMNS.map(({ key, label }) => {
                    const active = sortCol === key
                    return (
                      <th key={key} onClick={() => handleSort(key)} style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid var(--ink-300)', color: active ? 'var(--bone-200)' : 'var(--bone-500)', whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }}>
                        {t(label)} {active ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {sorted.map(row => (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--ink-200)' }}>
                    <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button onClick={() => setEditRow(row)} title={t('common.edit')} style={btnStyle}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button onClick={() => setDeleteRow(row)} title={t('common.delete')} style={btnStyle}>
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
                                  const result = await toggleBeitragVeroeffentlicht(row.id, row.veroeffentlicht)
                                  if (result?.error) {
                                    setRows(prev => prev.map(r => r.id === row.id ? { ...r, veroeffentlicht: row.veroeffentlicht } : r))
                                    setToast({ type: 'error', text: t('common.statusError') })
                                  } else {
                                    setToast({ type: 'success', text: next ? t('common.published') : t('common.savedAsDraft') })
                                  }
                                })
                              }}
                              style={{ background: row[key] ? 'rgba(22,163,74,0.15)' : 'rgba(255,255,255,0.06)', color: row[key] ? '#4ade80' : 'var(--bone-500)', border: `1px solid ${row[key] ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '4px', padding: '2px 6px', fontSize: '0.65rem', fontFamily: 'var(--font-mono)', cursor: 'pointer', lineHeight: 1.4 }}
                            >
                              {row[key] ? t('common.published') : t('common.draft')}
                            </button>
                          : key === 'aktualisiert_von'
                            ? row.aktualisiert_von == null
                              ? <span style={{ color: 'var(--bone-600)' }}>—</span>
                              : row.aktualisiert_von !== row.erstellt_von
                                ? <span style={{ background: 'rgba(255,255,255,0.10)', color: 'var(--bone-300)', padding: '2px 6px', borderRadius: '4px' }}>{userMap[row.aktualisiert_von] ?? row.aktualisiert_von}</span>
                                : <span style={{ color: 'var(--bone-400)' }}>{userMap[row.aktualisiert_von] ?? row.aktualisiert_von}</span>
                          : key === 'quelle_info'
                            ? <span>{userMap[row.erstellt_von] ?? '—'}</span>
                          : key === 'created_at' || key === 'updated_at'
                            ? key === 'updated_at' && row.updated_at !== row.created_at
                              ? <span style={{ background: 'rgba(255,255,255,0.10)', color: 'var(--bone-300)', padding: '2px 6px', borderRadius: '4px' }}>{formatDatum(row.updated_at)}</span>
                              : formatDatum(row[key])
                          : key === 'datum'
                            ? row[key]
                              ? <span>{formatDate(row[key])}</span>
                              : <span style={{ color: 'var(--bone-600)' }}>—</span>
                          : key === 'bild_url'
                            ? row[key]
                              ? <img src={row[key]} alt="" style={{ height: '32px', width: '48px', objectFit: 'cover', borderRadius: '4px' }} />
                              : <span style={{ color: 'var(--bone-600)' }}>—</span>
                          : key === 'inhalt'
                            ? row[key]
                              ? <span style={{ color: 'var(--bone-500)' }}>{row[key].slice(0, 40)}{row[key].length > 40 ? '…' : ''}</span>
                              : <span style={{ color: 'var(--bone-600)' }}>—</span>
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
        </>
      )}
    </div>
  )
}
