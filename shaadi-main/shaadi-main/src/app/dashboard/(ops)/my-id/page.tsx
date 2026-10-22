'use client'

/**
 * Guest module — Govt ID Upload & Verification (guest.self.id.upload).
 * Synchronized with backend /api/v1/portal/documents.
 */

import { useEffect, useState } from 'react'
import { FileText, ShieldAlert, ShieldCheck, UploadCloud, X } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ForbiddenPanel, RbacLoading } from '@/components/auth/gates'
import { useApi } from '@/hooks/useApi'
import { backendClient } from '@/lib/api/backendClient'

interface DocumentItem {
  id: string
  file_name: string
  file_type: string
  file_size_kb: number
  purpose: string
  created_at: string
}

export default function MyIdPage() {
  const { can, loading: authLoading, context } = useAuth()
  const { data, loading, reload } = useApi<{
    available: boolean
    guest?: { hasGovtId: boolean; govtIdType: string | null }
  }>(authLoading || !can('guest.self.id.upload') ? null : '/api/guest-self')

  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [govtIdType, setGovtIdType] = useState('AADHAAR')
  const [govtIdNumber, setGovtIdNumber] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null)

  // Load documents from backend
  useEffect(() => {
    async function loadDocs() {
      try {
        const res = await backendClient.portal.getDocuments().catch(() => [])
        if (Array.isArray(res)) {
          setDocuments(res)
        }
      } catch {
        // ignore
      }
    }
    if (!authLoading) {
      void loadDocs()
    }
  }, [authLoading])

  async function upload() {
    if (!govtIdNumber.trim()) {
      setNotice({ type: 'error', text: 'Please enter your document number.' })
      return
    }
    setBusy(true)
    setNotice(null)

    try {
      // The backend is the only place an ID may be stored. Until it accepts
      // uploads it answers 503, and the number is not sent anywhere else.
      await backendClient.portal.uploadDocument({
        file_name: `${govtIdType}_${govtIdNumber.slice(-4)}.pdf`,
        file_type: 'application/pdf',
        purpose: 'guest_id_proof',
      })
      setNotice({ type: 'success', text: 'Document saved. It will be verified at the hospitality desk on arrival.' })
      setGovtIdNumber('')
      void reload()
    } catch (err: any) {
      if (err.status === 503) {
        setNotice({
          type: 'info',
          text: err.detail || 'Online ID upload is not available yet. Please show your ID at the hospitality desk.',
        })
      } else {
        setNotice({ type: 'error', text: err.detail || err.message || 'Could not save the document. Please try again.' })
      }
    } finally {
      setBusy(false)
    }
  }

  if (authLoading) return <RbacLoading />
  if (!can('guest.self.id.upload') && !context?.isGuest) return <ForbiddenPanel permission="guest.self.id.upload" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#281327]">Govt ID &amp; Hotel Check-In</h1>
        <p className="mt-0.5 text-sm text-[#7D7992]">
          Required for hotel security clearance. Only you and authorized hospitality coordinators can view it.
        </p>
      </div>

      {notice && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800'
              : notice.type === 'info'
              ? 'border-amber-500/30 bg-amber-50 text-amber-900'
              : 'border-red-500/30 bg-red-50 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notice.type === 'success' ? (
              <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <ShieldAlert size={16} className="text-amber-600 shrink-0" />
            )}
            <p>{notice.text}</p>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="opacity-60 hover:opacity-100">
            <X size={15} />
          </button>
        </div>
      )}

      {loading ? (
        <RbacLoading />
      ) : (
        <>
          <div className="rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#D97387]" />
              <p className="text-sm leading-relaxed text-[#7D7992]">
                {data?.guest?.hasGovtId
                  ? `Your ${data.guest.govtIdType ?? 'document'} is on file. Every access by the hospitality team is encrypted and recorded in the audit trail.`
                  : 'No document on file yet. Hotel security requires an approved government ID for room key collection.'}
              </p>
            </div>
          </div>

          {documents.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold tracking-tight text-[#281327]">Uploaded Documents</h2>
              <div className="space-y-2">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between rounded-xl border border-[#E5E0E2] bg-[#FFFDFD] p-3 text-xs shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <FileText size={15} className="text-emerald-600" />
                      <span className="font-semibold text-[#281327]">{doc.file_name}</span>
                      <span className="text-[#7D7992]">({doc.file_size_kb} KB)</span>
                    </div>
                    <span className="rounded-md border border-[#E5E0E2] bg-[#FFF2F0] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5E3D5C]">
                      {doc.purpose}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E5E0E2] bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold tracking-tight text-[#281327]">
              {data?.guest?.hasGovtId ? 'Replace Document' : 'Record Document Details'}
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="id-type" className="text-xs font-semibold text-[#5E3D5C]">
                  Document Type
                </label>
                <select
                  id="id-type"
                  value={govtIdType}
                  onChange={(e) => setGovtIdType(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                >
                  {['AADHAAR', 'PASSPORT', 'PAN', 'DRIVING_LICENSE', 'VOTER_ID'].map((t) => (
                    <option key={t} value={t}>
                      {t.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="id-number" className="text-xs font-semibold text-[#5E3D5C]">
                  Document Number
                </label>
                <input
                  id="id-number"
                  value={govtIdNumber}
                  onChange={(e) => setGovtIdNumber(e.target.value)}
                  placeholder="e.g. 5432-8765-4321 or Passport #"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#E5E0E2] bg-[#FFF9F9] px-4 text-sm text-[#281327] placeholder:text-[#7D7992]/60 focus:border-[#D97387] focus:outline-none focus:ring-2 focus:ring-[#D97387]/20"
                />
              </div>

              <button
                type="button"
                disabled={busy || !govtIdNumber.trim()}
                onClick={() => void upload()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D97387] to-[#C45A6F] py-3 text-sm font-semibold text-white shadow-md shadow-[#D97387]/20 transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-40"
              >
                <UploadCloud size={15} />
                <span>{busy ? 'Saving…' : 'Save Document'}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
