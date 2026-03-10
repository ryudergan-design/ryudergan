"use client"

import { useState, useEffect, useTransition, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { createTicket } from "@/actions/tickets"
import { getSignedUploadUrl } from "@/actions/storage"
import { sanitizeFilename } from "@/lib/utils/sanitize-filename"
import { getTenantId } from "@/lib/get-tenant-id"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

/* ══════════════════════════════
   Design tokens
══════════════════════════════ */
const K = {
  void_: "#020F1A", z1: "#031824", z2: "#041F2E", z3: "#052840", z4: "#063250",
  chrome: "#03DDDD", silver: "#83FFE7", steel: "rgba(232,244,255,0.55)", iron: "rgba(232,244,255,0.30)", dim: "rgba(232,244,255,0.16)",
  hi: "#E8F4FF",
  t100: "#FFFFFF",
  t88: "rgba(232,244,255,0.88)",
  t65: "rgba(232,244,255,0.65)",
  t45: "rgba(232,244,255,0.55)",
  t28: "rgba(232,244,255,0.30)",
  t18: "rgba(232,244,255,0.16)",
  t10: "rgba(3,221,221,0.07)",
  t06: "rgba(3,221,221,0.07)",
  t03: "rgba(3,221,221,0.04)",
  red: "#F87171", green: "#4ADE80",
  f: "var(--font-dm-sans), 'DM Sans', sans-serif",
  fd: "var(--font-sora), 'Sora', sans-serif",
  fm: "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
}

const PMAP: Record<string, { c: string; label: string }> = {
  critical: { c: "#F87171", label: "Crítica" },
  urgent:   { c: "#F87171", label: "Urgente" },
  high:     { c: "#F59E0B", label: "Alta" },
  medium:   { c: "rgba(232,244,255,0.55)", label: "Média" },
  low:      { c: "rgba(232,244,255,0.22)", label: "Baixa" },
}

const SMAP: Record<string, { label: string; c: string }> = {
  open:             { label: "Aberto",       c: "rgba(232,244,255,0.50)" },
  in_progress:      { label: "Em andamento", c: "#E8F4FF" },
  awaiting_client:  { label: "Aguardando",   c: "#888890" },
  resolved:         { label: "Resolvido",    c: "#3A9E68" },
  closed:           { label: "Fechado",      c: "#606068" },
}

/* ══════════════════════════════
   Types
══════════════════════════════ */
interface PortalTicket {
  id: string
  title: string
  status: string
  priority: string
  updated_at: string
  category: string | null
}

interface PortalArticle {
  id: string
  title: string
  slug: string
  category: string
  views: number
}

interface Props {
  fullName: string
  role: string
  tickets: PortalTicket[]
  categories: { id: string; name: string }[]
  articles: PortalArticle[]
}

/* ══════════════════════════════
   Micro components
══════════════════════════════ */
function Pip({ c, blink }: { c: string; blink?: boolean }) {
  return (
    <span style={{
      width: 7, height: 7, borderRadius: "50%", background: c,
      flexShrink: 0, display: "inline-block",
      animation: blink ? "portalBlink 1.8s ease infinite" : "none",
    }} />
  )
}

function Av({ name, sz = 32 }: { name: string; sz?: number }) {
  const init = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
  return (
    <div style={{
      width: sz, height: sz, borderRadius: "50%", flexShrink: 0,
      background: "rgba(8,8,8,0.70)", backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid rgba(232,244,255,0.22)",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 2px 12px rgba(0,0,0,0.50)",
    }}>
      <span style={{
        fontFamily: K.fd, fontWeight: 700, fontSize: Math.floor(sz * 0.36),
        letterSpacing: "-.04em", color: K.chrome,
      }}>{init}</span>
    </div>
  )
}

function SkeletonLoader() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, animation: "portalFadeIn .4s ease both" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(232,244,255,0.10)", borderRadius: 14,
          padding: 24, position: "relative", overflow: "hidden",
        }}>
          <div style={{ height: 10, width: "50%", marginBottom: 14, borderRadius: 6,
            background: "linear-gradient(90deg,rgba(232,244,255,0.04) 25%,rgba(232,244,255,0.09) 50%,rgba(232,244,255,0.04) 75%)",
            backgroundSize: "600px 100%", animation: "portalShimmer 1.8s infinite" }} />
          <div style={{ height: 30, width: "32%", marginBottom: 10, borderRadius: 6,
            background: "linear-gradient(90deg,rgba(232,244,255,0.04) 25%,rgba(232,244,255,0.09) 50%,rgba(232,244,255,0.04) 75%)",
            backgroundSize: "600px 100%", animation: "portalShimmer 1.8s infinite" }} />
          <div style={{ height: 10, width: "60%", borderRadius: 6,
            background: "linear-gradient(90deg,rgba(232,244,255,0.04) 25%,rgba(232,244,255,0.09) 50%,rgba(232,244,255,0.04) 75%)",
            backgroundSize: "600px 100%", animation: "portalShimmer 1.8s infinite" }} />
        </div>
      ))}
    </div>
  )
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "72px 32px", textAlign: "center", animation: "portalFadeUp .5s ease both",
    }}>
      <div style={{
        width: 86, height: 86, borderRadius: 24, marginBottom: 26,
        background: "rgba(8,8,8,0.60)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(232,244,255,0.10)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 32, animation: "portalFloat 4s ease infinite",
        boxShadow: "0 16px 48px rgba(0,0,0,0.60)",
      }}>🎫</div>
      <h3 style={{ fontFamily: K.fd, fontSize: 20, fontWeight: 600, color: K.t100, letterSpacing: "-.03em", marginBottom: 10 }}>
        Nenhum chamado encontrado
      </h3>
      <p style={{ fontFamily: K.f, fontSize: 14, color: K.t45, lineHeight: 1.7, maxWidth: 300, marginBottom: 28 }}>
        Você ainda não possui chamados abertos.<br />Crie um para começar.
      </p>
      <button onClick={onCreate} style={{
        background: "#03DDDD", color: "#050F14", border: "none",
        fontFamily: K.f, fontWeight: 600, fontSize: 13.5,
        padding: "11px 24px", borderRadius: 10, cursor: "pointer",
        letterSpacing: ".02em", position: "relative", overflow: "hidden",
        boxShadow: "0 0 28px rgba(3,221,221,0.22)",
      }}>+ Novo Chamado</button>
    </div>
  )
}

/* ══════════════════════════════
   Modal — Novo Chamado
══════════════════════════════ */
function NovoChamadoModal({
  open, onClose, categories,
}: {
  open: boolean
  onClose: () => void
  categories: { id: string; name: string }[]
}) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "")
  const [sistema, setSistema] = useState("")
  const [empresa, setEmpresa] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [isPending, startTransition] = useTransition()
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isSubmitting = isPending || isUploading

  const resetForm = useCallback(() => {
    setTitle(""); setDescription(""); setSistema(""); setEmpresa(""); setError("")
    setFiles([])
    setCategoryId(categories[0]?.id || "")
  }, [categories])

  const handleClose = useCallback(() => { resetForm(); onClose() }, [resetForm, onClose])

  // Escape key closes modal
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose() }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [open, handleClose])

  if (!open) return null

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files
    if (!selected) return
    const newFiles = Array.from(selected)
    // Limit 5 files, 10MB each
    for (const f of newFiles) {
      if (f.size > 10 * 1024 * 1024) {
        setError(`Arquivo "${f.name}" excede 10MB.`)
        e.target.value = ""
        return
      }
    }
    setFiles(prev => {
      const total = [...prev, ...newFiles]
      if (total.length > 5) { setError("Máximo de 5 arquivos."); return prev }
      return total
    })
    e.target.value = ""
  }

  function removeFile(index: number) {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  async function uploadFiles(ticketId: string): Promise<string[]> {
    if (files.length === 0) return []
    setIsUploading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      const tenantId = user ? await getTenantId(supabase, user.id) : null
      if (!tenantId) throw new Error("Tenant não encontrado.")

      const paths: string[] = []
      for (const file of files) {
        const sanitized = sanitizeFilename(file.name)
        const storagePath = `${tenantId}/tickets/${ticketId}/${sanitized}`
        const { token } = await getSignedUploadUrl(storagePath)
        const { error: upErr } = await supabase.storage
          .from("attachments")
          .uploadToSignedUrl(storagePath, token, file)
        if (upErr) throw new Error(`Erro ao enviar "${file.name}": ${upErr.message}`)
        paths.push(storagePath)
      }
      return paths
    } finally {
      setIsUploading(false)
    }
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  function handleSubmit() {
    setError("")
    if (title.length < 5) { setError("Título deve ter pelo menos 5 caracteres."); return }
    if (description.length < 10) { setError("Descrição deve ter pelo menos 10 caracteres."); return }
    if (categories.length > 0 && !categoryId) { setError("Selecione uma categoria."); return }
    if (!sistema) { setError("Selecione um sistema."); return }
    if (!empresa) { setError("Selecione uma empresa."); return }

    startTransition(async () => {
      try {
        const result = await createTicket({
          title,
          description,
          category_id: categoryId || undefined,
          sistema: sistema as "N-HUB" | "ELEVATER" | "ADSCALE",
          empresa: empresa as "ELEVATE" | "NEXT",
        })

        // next-safe-action returns errors in the result, not via throw
        if (result?.serverError) {
          setError(result.serverError)
          return
        }
        if (result?.validationErrors) {
          const msgs = Object.values(result.validationErrors).flat().filter(Boolean)
          setError(msgs.join(". ") || "Dados inválidos. Verifique os campos.")
          return
        }

        const ticketId = result?.data?.ticketId
        if (!ticketId) {
          setError("Erro inesperado ao criar chamado.")
          return
        }

        // Upload attachments after ticket creation
        if (files.length > 0) {
          try {
            await uploadFiles(ticketId)
          } catch (uploadErr: unknown) {
            // Ticket was created, but attachments failed — don't block
            console.error("Attachment upload failed:", uploadErr)
          }
        }

        // Success
        resetForm()
        onClose()
        router.refresh()
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro ao criar chamado.")
      }
    })
  }

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(8,8,8,0.82)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        animation: "portalFadeIn .2s ease both",
      }}
      onClick={e => { if (e.target === e.currentTarget) handleClose() }}
    >
      <div style={{
        width: 520, maxWidth: "90vw",
        background: "rgba(10,10,10,0.90)", backdropFilter: "blur(32px)", WebkitBackdropFilter: "blur(32px)",
        border: "1px solid rgba(232,244,255,0.12)", borderRadius: 16,
        padding: "36px 36px 32px", boxShadow: "0 32px 80px rgba(0,0,0,0.70)",
        animation: "portalFadeUp .3s ease both", position: "relative", overflow: "hidden",
      }}>
        {/* Shimmer */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1,
          background: "linear-gradient(90deg,transparent,rgba(232,244,255,0.20),transparent)", pointerEvents: "none" }} />

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <p style={{ fontFamily: K.f, fontSize: 9.5, fontWeight: 600, color: K.steel,
              letterSpacing: ".20em", textTransform: "uppercase", marginBottom: 6 }}>i9 Desk · Portal</p>
            <h2 style={{ fontFamily: K.fd, fontSize: 22, fontWeight: 700, color: K.t100, letterSpacing: "-.04em" }}>Abrir Chamado</h2>
          </div>
          <button onClick={handleClose} style={{
            width: 32, height: 32, borderRadius: 9,
            border: "1px solid rgba(232,244,255,0.10)", background: "rgba(232,244,255,0.04)",
            cursor: "pointer", fontSize: 16, color: K.t45,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>×</button>
        </div>

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
              letterSpacing: ".10em", textTransform: "uppercase", marginBottom: 7 }}>Título</p>
            <div style={{ background: "rgba(8,8,8,0.52)", border: "1px solid rgba(232,244,255,0.10)", borderRadius: 10, padding: "12px 14px" }}>
              <input
                placeholder="Descreva o problema em uma linha…"
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={{ background: "none", border: "none", outline: "none", width: "100%",
                  color: K.t88, fontFamily: K.f, fontSize: 13.5 }}
              />
            </div>
          </div>
          <div>
            <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
              letterSpacing: ".10em", textTransform: "uppercase", marginBottom: 7 }}>Descrição</p>
            <textarea
              placeholder="Quando ocorreu, erros, passos para reproduzir…"
              rows={4}
              value={description}
              onChange={e => setDescription(e.target.value)}
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 10, resize: "vertical",
                background: "rgba(8,8,8,0.52)", border: "1px solid rgba(232,244,255,0.10)",
                color: K.t88, fontFamily: K.f, fontSize: 13.5, outline: "none", lineHeight: 1.6,
              }}
            />
          </div>
          {categories.length > 0 && (
            <div>
              <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
                letterSpacing: ".10em", textTransform: "uppercase", marginBottom: 7 }}>Categoria</p>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10,
                  background: "rgba(8,8,8,0.52)", border: "1px solid rgba(232,244,255,0.10)",
                  color: K.t88, fontFamily: K.f, fontSize: 13.5, outline: "none",
                }}
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id} style={{ background: "#041F2E", color: "#E8F4FF" }}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
                letterSpacing: ".10em", textTransform: "uppercase", marginBottom: 7 }}>Sistema</p>
              <select
                value={sistema}
                onChange={e => setSistema(e.target.value)}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10,
                  background: "rgba(8,8,8,0.52)", border: "1px solid rgba(232,244,255,0.10)",
                  color: sistema ? K.t88 : K.steel, fontFamily: K.f, fontSize: 13.5, outline: "none",
                }}
              >
                <option value="" style={{ background: "#041F2E", color: "rgba(232,244,255,0.55)" }}>Selecione…</option>
                {["N-HUB", "ELEVATER", "ADSCALE"].map(s => (
                  <option key={s} value={s} style={{ background: "#041F2E", color: "#E8F4FF" }}>{s}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
                letterSpacing: ".10em", textTransform: "uppercase", marginBottom: 7 }}>Empresa</p>
              <select
                value={empresa}
                onChange={e => setEmpresa(e.target.value)}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10,
                  background: "rgba(8,8,8,0.52)", border: "1px solid rgba(232,244,255,0.10)",
                  color: empresa ? K.t88 : K.steel, fontFamily: K.f, fontSize: 13.5, outline: "none",
                }}
              >
                <option value="" style={{ background: "#041F2E", color: "rgba(232,244,255,0.55)" }}>Selecione…</option>
                {["ELEVATE", "NEXT"].map(e => (
                  <option key={e} value={e} style={{ background: "#041F2E", color: "#E8F4FF" }}>{e}</option>
                ))}
              </select>
            </div>
          </div>

          {/* File upload */}
          <div>
            <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
              letterSpacing: ".10em", textTransform: "uppercase", marginBottom: 7 }}>
              Anexos <span style={{ fontWeight: 400, color: K.iron, letterSpacing: ".04em", textTransform: "none" }}>(opcional, máx. 5 arquivos · 10MB cada)</span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.rar"
              onChange={handleFileSelect}
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                display: "flex", alignItems: "center", gap: 8, width: "100%",
                padding: "12px 14px", borderRadius: 10, cursor: "pointer",
                background: "rgba(8,8,8,0.52)", border: "1px dashed rgba(232,244,255,0.14)",
                color: K.t45, fontFamily: K.f, fontSize: 13, transition: "border-color .15s",
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(232,244,255,0.28)")}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(232,244,255,0.14)")}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
              Anexar arquivos…
            </button>

            {/* File list */}
            {files.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>
                {files.map((file, i) => (
                  <div key={`${file.name}-${i}`} style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
                    borderRadius: 8, background: "rgba(232,244,255,0.04)",
                    border: "1px solid rgba(232,244,255,0.08)",
                  }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                      stroke={K.steel} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                      style={{ flexShrink: 0 }}>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <span style={{
                      flex: 1, fontFamily: K.f, fontSize: 12.5, color: K.t65,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>{file.name}</span>
                    <span style={{ fontFamily: K.fm, fontSize: 10, color: K.steel, flexShrink: 0 }}>
                      {formatFileSize(file.size)}
                    </span>
                    <button onClick={() => removeFile(i)} style={{
                      width: 22, height: 22, borderRadius: 6, border: "none", cursor: "pointer",
                      background: "rgba(200,64,64,0.10)", color: K.red, fontSize: 13,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      transition: "background .12s",
                    }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(200,64,64,0.22)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(200,64,64,0.10)")}
                    >×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {error && <p style={{ fontFamily: K.f, fontSize: 12, color: K.red, marginTop: 12 }}>{error}</p>}

        <div style={{ display: "flex", gap: 10, marginTop: 28 }}>
          <button onClick={handleClose} style={{
            flex: 1, background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)",
            color: K.t45, border: "1px solid rgba(232,244,255,0.10)",
            fontFamily: K.f, fontWeight: 500, fontSize: 13, padding: "9px 18px",
            borderRadius: 10, cursor: "pointer",
          }}>Cancelar</button>
          <button onClick={handleSubmit} disabled={isSubmitting} style={{
            flex: 2, background: "#03DDDD", color: "#050F14", border: "none",
            fontFamily: K.f, fontWeight: 600, fontSize: 14, padding: 12,
            borderRadius: 10, cursor: "pointer", position: "relative", overflow: "hidden",
            opacity: isSubmitting ? 0.6 : 1,
          }}>{isUploading ? "Enviando anexos…" : isPending ? "Criando chamado…" : "Enviar Chamado →"}</button>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════
   MAIN PORTAL
══════════════════════════════ */
export function PortalClient({ fullName, role, tickets, categories, articles }: Props) {
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState(0)
  const [modal, setModal] = useState(false)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [kbQuery, setKbQuery] = useState("")
  const searchRef = useRef<HTMLInputElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(t)
  }, [])

  // Ctrl+K / Cmd+K focuses search, Escape closes dropdowns
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        searchRef.current?.focus()
      }
      if (e.key === "Escape") {
        setNotifOpen(false)
        setUserMenuOpen(false)
      }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false)
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  const firstName = fullName.split(" ")[0]
  const roleLabel = role === "admin" ? "Administrador" : role === "atendente" ? "Atendente" : "Solicitante"
  const shortName = `${firstName}${fullName.split(" ")[1]?.[0] ? ` ${fullName.split(" ")[1][0]}.` : ""}`

  const filtered = tickets.filter(t => {
    const matchQuery = t.title.toLowerCase().includes(query.toLowerCase()) || t.id.toLowerCase().includes(query.toLowerCase())
    if (!matchQuery) return false
    if (!statusFilter) return true
    if (statusFilter === "open") return t.status !== "resolved" && t.status !== "closed"
    if (statusFilter === "in_progress") return t.status === "in_progress"
    if (statusFilter === "resolved") return t.status === "resolved" || t.status === "closed"
    return true
  })
  const nAbertos = tickets.filter(t => t.status !== "resolved" && t.status !== "closed").length
  const nAtend = tickets.filter(t => t.status === "in_progress").length
  const nResolvidos = tickets.filter(t => t.status === "resolved" || t.status === "closed").length

  function fmtDate(d: string) {
    try { return formatDistanceToNow(new Date(d), { addSuffix: true, locale: ptBR }) } catch { return d }
  }
  function fmtId(id: string) { return `CHM-${id.slice(0, 4).toUpperCase()}` }

  const FAQ_FALLBACK = [
    { id: "1", title: "Como abrir um chamado urgente?", slug: "", category: "Chamados", views: 234 },
    { id: "2", title: "Qual o SLA para bugs críticos?", slug: "", category: "SLA", views: 187 },
    { id: "3", title: "Como acompanhar o status em tempo real?", slug: "", category: "Portal", views: 156 },
    { id: "4", title: "Onde vejo o histórico de chamados?", slug: "", category: "Portal", views: 142 },
  ]
  const faqItems = articles.length > 0 ? articles : FAQ_FALLBACK

  return (
    <>
      <NovoChamadoModal open={modal} onClose={() => setModal(false)} categories={categories} />

      {/* ═══════ TOPBAR ═══════ */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100, height: 62,
        background: "linear-gradient(180deg, rgba(18,19,21,0.97) 0%, rgba(12,13,15,0.95) 100%)",
        backdropFilter: "blur(32px)", WebkitBackdropFilter: "blur(32px)",
        borderBottom: "1px solid rgba(232,244,255,0.06)",
        display: "flex", alignItems: "center", padding: "0 32px", gap: 0,
        boxShadow: "0 1px 32px rgba(0,0,0,0.45)",
      }}>
        {/* Shimmer line */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, pointerEvents: "none",
          background: "linear-gradient(90deg, transparent 5%, rgba(3,221,221,0.12) 25%, rgba(3,221,221,0.24) 50%, rgba(3,221,221,0.12) 75%, transparent 95%)" }} />

        {/* ── LOGO ── */}
        <div onClick={() => { router.push("/portal"); window.scrollTo({ top: 0, behavior: "smooth" }) }}
          style={{ display: "flex", alignItems: "center", gap: 10, marginRight: 0, flexShrink: 0, cursor: "pointer" }}>
          <div style={{
            width: 36, height: 36, borderRadius: 11, flexShrink: 0,
            background: "linear-gradient(145deg, #052840 0%, #031824 100%)",
            border: "1px solid rgba(3,221,221,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 14px rgba(0,0,0,0.55), 0 1px 0 rgba(3,221,221,0.05) inset",
          }}>
            <span style={{
              fontFamily: K.fd, fontWeight: 700, fontSize: 17, lineHeight: 1, letterSpacing: "-.06em",
              background: "linear-gradient(145deg, #FFFFFF 0%, rgba(3,221,221,0.65) 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>i9</span>
          </div>
          <div style={{ flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 2, lineHeight: 1, marginBottom: 3 }}>
              <span style={{ fontFamily: K.fd, fontWeight: 200, fontSize: 13.5,
                color: "rgba(232,244,255,0.88)", letterSpacing: "-.015em" }}>Automations</span>
              <span style={{ fontFamily: K.fd, fontWeight: 200, fontSize: 13.5,
                color: "#03DDDD" }}>.</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 16, height: 1,
                background: "linear-gradient(90deg, rgba(3,221,221,0.28), transparent)" }} />
              <span style={{ fontFamily: K.f, fontSize: 9, fontWeight: 700,
                color: "rgba(3,221,221,0.32)", letterSpacing: ".18em", textTransform: "uppercase" }}>Desk</span>
            </div>
          </div>
        </div>

        {/* ── Separator ── */}
        <div style={{ width: 1, height: 28, flexShrink: 0, margin: "0 18px",
          background: "linear-gradient(180deg, transparent, rgba(232,244,255,0.10), transparent)" }} />

        {/* ── SEARCH ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: 9, width: 244, flexShrink: 0,
          background: searchFocused ? "rgba(3,221,221,0.06)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${searchFocused ? "rgba(232,244,255,0.16)" : "rgba(232,244,255,0.08)"}`,
          borderRadius: 10, padding: "9px 14px",
          transition: "border-color 0.18s, background 0.18s",
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke="rgba(3,221,221,0.30)" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={searchRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setTab(0); setStatusFilter(null) }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Buscar chamados…"
            style={{ background: "none", border: "none", outline: "none",
              fontFamily: K.f, fontSize: 13, color: K.t88, flex: 1, letterSpacing: "-.01em",
              minWidth: 0 }}
          />
          <div style={{
            display: "flex", alignItems: "center", gap: 2, padding: "2px 6px", borderRadius: 5, flexShrink: 0,
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(232,244,255,0.07)",
          }}>
            <span style={{ fontFamily: K.fm, fontSize: 9, color: "rgba(3,221,221,0.28)" }}>⌃K</span>
          </div>
        </div>

        {/* ── RIGHT SIDE ── */}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>

          {/* Badge OPERACIONAL */}
          <div style={{
            display: "flex", alignItems: "center", gap: 7, padding: "6px 13px", borderRadius: 999,
            background: "linear-gradient(135deg, rgba(58,158,104,0.12), rgba(40,120,80,0.07))",
            border: "1px solid rgba(58,158,104,0.24)",
            boxShadow: "0 0 18px rgba(58,158,104,0.08)",
          }}>
            <Pip c={K.green} blink />
            <span style={{ fontFamily: K.f, fontSize: 10.5, fontWeight: 700,
              color: K.green, letterSpacing: ".07em" }}>OPERACIONAL</span>
          </div>

          {/* Sep */}
          <div style={{ width: 1, height: 26, flexShrink: 0, margin: "0 4px",
            background: "linear-gradient(180deg, transparent, rgba(232,244,255,0.09), transparent)" }} />

          {/* Notifications */}
          <div ref={notifRef} style={{ position: "relative", flexShrink: 0 }}>
            <div onClick={() => setNotifOpen(v => !v)}
              onMouseEnter={e => { if (!notifOpen) { e.currentTarget.style.borderColor = "rgba(232,244,255,0.20)"; e.currentTarget.style.background = "linear-gradient(145deg, rgba(36,38,40,0.98), rgba(18,20,22,1))" } }}
              onMouseLeave={e => { if (!notifOpen) { e.currentTarget.style.borderColor = "rgba(232,244,255,0.09)"; e.currentTarget.style.background = "linear-gradient(145deg, rgba(28,30,32,0.95), rgba(14,16,18,1))" } }}
              style={{
                width: 36, height: 36, borderRadius: 10, cursor: "pointer", position: "relative",
                background: "linear-gradient(145deg, rgba(28,30,32,0.95), rgba(14,16,18,1))",
                border: `1px solid ${notifOpen ? "rgba(232,244,255,0.20)" : "rgba(232,244,255,0.09)"}`,
                boxShadow: "0 1px 0 rgba(3,221,221,0.04) inset",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.15s",
              }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="rgba(3,221,221,0.50)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {!notifOpen && (
                <div style={{
                  position: "absolute", top: 8, right: 8, width: 6, height: 6, borderRadius: "50%",
                  background: "#C84040", border: "1.5px solid #0D0E10",
                  boxShadow: "0 0 8px rgba(200,64,64,0.70)",
                }} />
              )}
            </div>
            {notifOpen && (
              <div style={{
                position: "absolute", top: "100%", right: 0, marginTop: 8, zIndex: 200,
                width: 300, borderRadius: 14, overflow: "hidden",
                background: "linear-gradient(145deg, #052840, #031824)",
                border: "1px solid rgba(3,221,221,0.14)",
                boxShadow: "0 16px 48px rgba(0,0,0,0.60)",
                animation: "portalFadeIn .15s ease both",
              }}>
                {/* Header */}
                <div style={{ padding: "14px 18px 10px", borderBottom: "1px solid rgba(232,244,255,0.07)",
                  display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <p style={{ fontFamily: K.fd, fontSize: 13, fontWeight: 700, color: K.t88,
                    letterSpacing: "-.02em", margin: 0 }}>Notificações</p>
                  <span style={{ fontFamily: K.f, fontSize: 10, color: K.steel, fontWeight: 600,
                    letterSpacing: ".06em" }}>0 novas</span>
                </div>
                {/* Empty state */}
                <div style={{
                  display: "flex", flexDirection: "column", alignItems: "center", padding: "28px 18px 22px",
                }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, marginBottom: 14,
                    background: "rgba(232,244,255,0.04)", border: "1px solid rgba(232,244,255,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                      stroke="rgba(3,221,221,0.25)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                  </div>
                  <p style={{ fontFamily: K.f, fontSize: 13, fontWeight: 500, color: K.t45, margin: "0 0 4px 0" }}>
                    Tudo em dia
                  </p>
                  <p style={{ fontFamily: K.f, fontSize: 11.5, color: K.steel, textAlign: "center", margin: 0, lineHeight: 1.5 }}>
                    Nenhuma notificação no momento.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Theme */}
          <div title="Em breve"
            onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(232,244,255,0.20)"; e.currentTarget.style.background = "linear-gradient(145deg, rgba(36,38,40,0.98), rgba(18,20,22,1))" }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(232,244,255,0.09)"; e.currentTarget.style.background = "linear-gradient(145deg, rgba(28,30,32,0.95), rgba(14,16,18,1))" }}
            style={{
              width: 36, height: 36, borderRadius: 10, cursor: "not-allowed", flexShrink: 0,
              background: "linear-gradient(145deg, rgba(28,30,32,0.95), rgba(14,16,18,1))",
              border: "1px solid rgba(232,244,255,0.09)",
              boxShadow: "0 1px 0 rgba(3,221,221,0.04) inset",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s", opacity: 0.5,
            }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
              stroke="rgba(3,221,221,0.50)" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          </div>

          {/* Sep */}
          <div style={{ width: 1, height: 26, flexShrink: 0, margin: "0 4px",
            background: "linear-gradient(180deg, transparent, rgba(232,244,255,0.09), transparent)" }} />

          {/* ── User pill + dropdown ── */}
          <div ref={userMenuRef} style={{ position: "relative", flexShrink: 0 }}>
            <div onClick={() => setUserMenuOpen(v => !v)}
              onMouseEnter={e => { if (!userMenuOpen) { e.currentTarget.style.borderColor = "rgba(232,244,255,0.22)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.40), 0 1px 0 rgba(3,221,221,0.06) inset" } }}
              onMouseLeave={e => { if (!userMenuOpen) { e.currentTarget.style.borderColor = "rgba(232,244,255,0.10)"; e.currentTarget.style.boxShadow = "0 1px 0 rgba(3,221,221,0.04) inset" } }}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "5px 14px 5px 5px", borderRadius: 999, cursor: "pointer",
                background: "linear-gradient(135deg, rgba(28,30,32,0.95), rgba(14,16,18,0.98))",
                border: `1px solid ${userMenuOpen ? "rgba(232,244,255,0.22)" : "rgba(232,244,255,0.10)"}`,
                boxShadow: userMenuOpen
                  ? "0 4px 20px rgba(0,0,0,0.40), 0 1px 0 rgba(3,221,221,0.06) inset"
                  : "0 1px 0 rgba(3,221,221,0.04) inset",
                transition: "all 0.16s",
              }}>
              {/* Avatar monograma */}
              <div style={{
                width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
                background: "linear-gradient(145deg, rgba(40,42,44,0.95), rgba(20,22,24,1))",
                border: "1px solid rgba(3,221,221,0.20)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <span style={{
                  fontFamily: K.fd, fontWeight: 700, fontSize: 11,
                  letterSpacing: "-.04em", color: K.chrome,
                }}>{fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</span>
              </div>
              <div style={{ lineHeight: 1, whiteSpace: "nowrap" }}>
                <p style={{ fontFamily: K.f, fontSize: 13, fontWeight: 600,
                  color: K.t88, letterSpacing: "-.015em", margin: "0 0 2px 0" }}>{shortName}</p>
                <p style={{ fontFamily: K.f, fontSize: 9, fontWeight: 700,
                  color: "rgba(3,221,221,0.32)", letterSpacing: ".16em", textTransform: "uppercase", margin: 0 }}>{roleLabel}</p>
              </div>
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                stroke="rgba(3,221,221,0.28)" strokeWidth="2.5" strokeLinecap="round"
                style={{ transition: "transform .2s", transform: userMenuOpen ? "rotate(180deg)" : "none", flexShrink: 0 }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
            {userMenuOpen && (
              <div style={{
                position: "absolute", top: "100%", right: 0, marginTop: 8, zIndex: 200,
                minWidth: 210, padding: 6, borderRadius: 14, overflow: "hidden",
                background: "linear-gradient(145deg, #052840, #031824)",
                border: "1px solid rgba(3,221,221,0.14)",
                boxShadow: "0 16px 48px rgba(0,0,0,0.60)",
                animation: "portalFadeIn .15s ease both",
              }}>
                {/* User info header */}
                <div style={{ padding: "10px 14px 8px", borderBottom: "1px solid rgba(232,244,255,0.07)", marginBottom: 4 }}>
                  <p style={{ fontFamily: K.f, fontSize: 13, fontWeight: 600, color: K.t88, margin: "0 0 2px 0" }}>{fullName}</p>
                  <p style={{ fontFamily: K.f, fontSize: 11, color: K.steel, margin: 0 }}>{roleLabel}</p>
                </div>
                {[
                  { label: "Meus chamados", icon: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 5h6", action: () => { setTab(0); setUserMenuOpen(false) } },
                ].map(item => (
                  <button key={item.label} onClick={item.action} style={{
                    display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
                    fontFamily: K.f, fontSize: 13, fontWeight: 500, color: K.t88,
                    padding: "9px 14px", borderRadius: 9,
                    border: "none", background: "none", cursor: "pointer",
                    transition: "background .12s",
                  }}
                    onMouseEnter={e => (e.currentTarget.style.background = "rgba(232,244,255,0.06)")}
                    onMouseLeave={e => (e.currentTarget.style.background = "none")}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={K.steel} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d={item.icon} />
                    </svg>
                    {item.label}
                  </button>
                ))}
                <div style={{ height: 1, margin: "4px 10px",
                  background: "linear-gradient(90deg, transparent, rgba(232,244,255,0.10), transparent)" }} />
                <button onClick={handleSignOut} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
                  fontFamily: K.f, fontSize: 13, fontWeight: 500, color: K.red,
                  padding: "9px 14px", borderRadius: 9,
                  border: "none", background: "none", cursor: "pointer",
                  transition: "background .12s",
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(200,64,64,0.08)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "none")}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke={K.red} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══════ PAGE CONTENT ═══════ */}
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "48px 32px 80px", position: "relative", zIndex: 2 }}>

        {/* PAGE HEADER */}
        <div style={{
          display: "flex", alignItems: "flex-end", justifyContent: "space-between",
          marginBottom: 32, animation: "portalFadeUp .5s ease both",
        }}>
          <div>
            <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
              letterSpacing: ".22em", textTransform: "uppercase", marginBottom: 10, margin: "0 0 10px 0" }}>
              Portal do Solicitante
            </p>
            <h1 style={{ fontFamily: K.fd, fontSize: 36, fontWeight: 700,
              color: K.t100, letterSpacing: "-.055em", lineHeight: 1, marginBottom: 8, margin: "0 0 8px 0" }}>
              Olá, {firstName}.
            </h1>
            <p style={{ fontFamily: K.f, fontSize: 14, color: K.t45, lineHeight: 1.6, margin: 0 }}>
              Acompanhe seus chamados e encontre respostas<br />na base de conhecimento.
            </p>
          </div>
          <button onClick={() => setModal(true)} style={{
            display: "flex", alignItems: "center", gap: 9, padding: "13px 26px", fontSize: 14, borderRadius: 10,
            background: "#03DDDD", color: "#050F14", border: "none",
            fontFamily: K.f, fontWeight: 600, cursor: "pointer",
            letterSpacing: ".02em", position: "relative", overflow: "hidden", flexShrink: 0,
            boxShadow: "0 0 28px rgba(3,221,221,0.22)",
          }}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>Novo Chamado
          </button>
        </div>

        {/* STAT PILLS */}
        <div style={{ display: "flex", gap: 10, marginBottom: 28, animation: "portalFadeUp .5s ease .1s both" }}>
          {[
            { label: "Abertos", v: nAbertos, c: K.chrome, filter: "open" },
            { label: "Em andamento", v: nAtend, c: K.chrome, filter: "in_progress" },
            { label: "Resolvidos", v: nResolvidos, c: K.green, filter: "resolved" },
          ].map(s => {
            const active = statusFilter === s.filter && tab === 0
            return (
              <div key={s.label} onClick={() => {
                setTab(0)
                setStatusFilter(prev => prev === s.filter ? null : s.filter)
              }} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "11px 20px", borderRadius: 13, cursor: "pointer",
                background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
                border: active ? "1px solid rgba(232,244,255,0.24)" : "1px solid rgba(232,244,255,0.10)",
                transition: "all .18s",
                boxShadow: active ? "0 0 16px rgba(232,244,255,0.05)" : "none",
              }}>
                <span style={{ fontFamily: K.fd, fontSize: 28, fontWeight: 700,
                  color: s.c, letterSpacing: "-.06em", lineHeight: 1 }}>{s.v}</span>
                <span style={{ fontFamily: K.f, fontSize: 12.5, fontWeight: 500, color: active ? K.t88 : K.t45 }}>{s.label}</span>
              </div>
            )
          })}
        </div>

        {/* QUICK ACTIONS */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12,
          marginBottom: 32, animation: "portalFadeUp .5s ease .2s both" }}>

          {/* CARD 1 — ABRIR CHAMADO */}
          <div onClick={() => setModal(true)} style={{
            cursor: "pointer", borderRadius: 16, overflow: "hidden", position: "relative", padding: "28px 26px 26px",
            background: "linear-gradient(160deg, #063250 0%, #052840 28%, #041F2E 58%, #031824 100%)",
            border: "1px solid rgba(3,221,221,0.22)",
            boxShadow: "0 10px 48px rgba(0,0,0,0.50), 0 1px 0 rgba(3,221,221,0.07) inset",
            transition: "all .22s",
          }}>
            {/* Shimmer top */}
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, pointerEvents: "none",
              background: "linear-gradient(90deg,transparent 5%,rgba(232,244,255,0.28) 40%,rgba(255,255,255,0.38) 50%,rgba(232,244,255,0.28) 60%,transparent 95%)" }} />
            {/* Reflection */}
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
              background: "linear-gradient(118deg,rgba(232,244,255,0.04) 0%,transparent 40%,rgba(232,244,255,0.03) 70%,transparent 100%)" }} />
            {/* Glow */}
            <div style={{ position: "absolute", top: "-50%", right: "-25%", width: "90%", height: "90%",
              borderRadius: "50%", pointerEvents: "none",
              background: "radial-gradient(circle, rgba(3,221,221,0.08) 0%, transparent 65%)" }} />
            <div style={{ position: "relative", zIndex: 2 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 13, marginBottom: 18,
                background: "linear-gradient(145deg,rgba(3,221,221,0.14) 0%,rgba(3,221,221,0.06) 100%)",
                border: "1px solid rgba(3,221,221,0.18)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                boxShadow: "0 4px 18px rgba(0,0,0,0.35), 0 1px 0 rgba(3,221,221,0.08) inset",
              }}>🎫</div>
              <p style={{ fontFamily: K.fd, fontSize: 16, fontWeight: 700,
                color: K.t100, letterSpacing: "-.035em", marginBottom: 6, margin: "0 0 6px 0" }}>Abrir Chamado</p>
              <p style={{ fontFamily: K.f, fontSize: 13, color: "rgba(232,244,255,0.50)",
                lineHeight: 1.55, marginBottom: 22, margin: "0 0 22px 0" }}>
                Relatar um problema ou solicitar suporte técnico
              </p>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 7,
                padding: "7px 15px", borderRadius: 999,
                background: "linear-gradient(135deg,rgba(3,221,221,0.12),rgba(3,221,221,0.06))",
                border: "1px solid rgba(3,221,221,0.18)",
                boxShadow: "0 1px 0 rgba(3,221,221,0.06) inset",
              }}>
                <span style={{ fontFamily: K.f, fontSize: 12, fontWeight: 600, color: K.chrome, letterSpacing: ".02em" }}>Criar chamado</span>
                <span style={{ fontSize: 11, color: K.steel }}>→</span>
              </div>
            </div>
          </div>

          {/* CARD 2 — BASE DE CONHECIMENTO */}
          <div onClick={() => setTab(1)} style={{
            cursor: "pointer", borderRadius: 16, overflow: "hidden", position: "relative", padding: "28px 26px 26px",
            background: "linear-gradient(160deg, #052840 0%, #041F2E 35%, #031824 70%, #020F1A 100%)",
            border: "1px solid rgba(3,221,221,0.12)",
            boxShadow: "0 6px 32px rgba(0,0,0,0.40), 0 1px 0 rgba(3,221,221,0.04) inset",
            transition: "all .22s",
          }}>
            {/* Shimmer */}
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, pointerEvents: "none",
              background: "linear-gradient(90deg,transparent 10%,rgba(3,221,221,0.16) 45%,rgba(3,221,221,0.22) 50%,rgba(3,221,221,0.16) 55%,transparent 90%)" }} />
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
              background: "linear-gradient(118deg,rgba(3,221,221,0.03) 0%,transparent 45%,rgba(3,221,221,0.02) 80%,transparent 100%)" }} />
            <div style={{ position: "absolute", bottom: "-40%", left: "-20%", width: "80%", height: "80%",
              borderRadius: "50%", pointerEvents: "none",
              background: "radial-gradient(circle, rgba(3,221,221,0.06) 0%, transparent 65%)" }} />
            <div style={{ position: "relative", zIndex: 2 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 13, marginBottom: 18,
                background: "linear-gradient(145deg,rgba(3,221,221,0.09) 0%,rgba(3,221,221,0.04) 100%)",
                border: "1px solid rgba(3,221,221,0.12)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                boxShadow: "0 4px 18px rgba(0,0,0,0.30)",
              }}>📖</div>
              <p style={{ fontFamily: K.fd, fontSize: 16, fontWeight: 700,
                color: K.t88, letterSpacing: "-.035em", marginBottom: 6, margin: "0 0 6px 0" }}>Base de Conhecimento</p>
              <p style={{ fontFamily: K.f, fontSize: 13, color: "rgba(232,244,255,0.42)",
                lineHeight: 1.55, marginBottom: 22, margin: "0 0 22px 0" }}>
                Tutoriais, FAQs e documentação técnica
              </p>
              <div style={{ display: "flex", gap: 6 }}>
                {["Guias", "FAQ", "SLA"].map(tag => (
                  <span key={tag} style={{
                    fontFamily: K.f, fontSize: 10, fontWeight: 600, letterSpacing: ".07em",
                    padding: "3px 10px", borderRadius: 999,
                    background: "linear-gradient(135deg,rgba(3,221,221,0.07),rgba(3,221,221,0.03))",
                    border: "1px solid rgba(3,221,221,0.12)",
                    color: "rgba(3,221,221,0.48)",
                  }}>{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div style={{ height: 1, background: "linear-gradient(90deg,transparent,rgba(232,244,255,0.12),transparent)", marginBottom: 22 }} />

        {/* TABS */}
        <div style={{ display: "flex", alignItems: "center",
          borderBottom: "1px solid rgba(232,244,255,0.08)", marginBottom: 16 }}>
          {["Meus Chamados", "Base de Conhecimento"].map((t, i) => {
            const on = tab === i
            return (
              <button key={t} onClick={() => setTab(i)} style={{
                padding: "8px 16px 10px", fontFamily: K.f, fontSize: 13, cursor: "pointer",
                border: "none", background: "none",
                color: on ? K.hi : K.t45, fontWeight: on ? 600 : 500,
                borderBottom: on ? `2px solid ${K.chrome}` : "2px solid transparent",
                paddingBottom: 10, marginBottom: -1,
                display: "inline-flex", alignItems: "center", gap: 7,
                letterSpacing: "-.01em",
              }}>
                {t}
              </button>
            )
          })}
          {tab === 0 && (
            <div style={{
              marginLeft: "auto", display: "flex", alignItems: "center", gap: 8,
              background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(232,244,255,0.10)",
              borderRadius: 9, padding: "6px 13px", marginBottom: 1,
            }}>
              <span style={{ fontSize: 12, color: K.steel }}>⌕</span>
              <input
                placeholder="Filtrar chamados…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{ background: "none", border: "none", outline: "none",
                  fontFamily: K.f, fontSize: 12.5, color: K.t88, width: 150 }}
              />
            </div>
          )}
        </div>

        {/* TAB 0 — MEUS CHAMADOS */}
        {tab === 0 && (
          <div style={{ animation: "portalFadeIn .3s ease both" }}>
            {loading ? (
              <SkeletonLoader />
            ) : filtered.length === 0 ? (
              <EmptyState onCreate={() => setModal(true)} />
            ) : (
              <div style={{
                background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(232,244,255,0.10)",
                borderRadius: 14, overflow: "hidden", position: "relative",
              }}>
                {/* Shimmer */}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1,
                  background: "linear-gradient(90deg,transparent,rgba(232,244,255,0.14),transparent)", pointerEvents: "none" }} />
                {/* Header */}
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 100px 130px 110px",
                  padding: "10px 22px", borderBottom: "1px solid rgba(232,244,255,0.07)",
                }}>
                  {["Chamado", "Prioridade", "Status", "Atualizado"].map(h => (
                    <p key={h} style={{ fontFamily: K.f, fontSize: 9.5, fontWeight: 600,
                      color: K.steel, letterSpacing: ".10em", textTransform: "uppercase", margin: 0 }}>{h}</p>
                  ))}
                </div>
                {/* Rows */}
                {filtered.map((t, i) => {
                  const pr = PMAP[t.priority] || PMAP.medium
                  const st = SMAP[t.status] || SMAP.open
                  return (
                    <div key={t.id}
                      onClick={() => router.push(`/portal/tickets/${t.id}`)}
                      style={{
                        display: "grid", gridTemplateColumns: "1fr 100px 130px 110px",
                        alignItems: "center", padding: "0 22px", height: 54,
                        borderBottom: "1px solid rgba(232,244,255,0.07)",
                        cursor: "pointer", transition: "background .12s",
                        animation: "portalFadeUp .3s ease both",
                        animationDelay: `${i * 45}ms`,
                        borderLeft: (t.priority === "critical" || t.priority === "urgent") && t.status !== "resolved"
                          ? `2px solid ${K.red}` : "2px solid transparent",
                      }}>
                      <div style={{ overflow: "hidden" }}>
                        <p style={{
                          fontFamily: K.f, fontSize: 13.5, fontWeight: 500, color: K.t88,
                          marginBottom: 3, margin: "0 0 3px 0", overflow: "hidden", textOverflow: "ellipsis",
                          whiteSpace: "nowrap", paddingRight: 16,
                        }}>{t.title}</p>
                        <span style={{ fontFamily: K.fm, fontSize: 10, color: K.steel }}>{fmtId(t.id)}</span>
                      </div>
                      <div>
                        <span style={{
                          fontFamily: K.f, fontSize: 10.5, fontWeight: 600,
                          padding: "3px 10px", borderRadius: 999,
                          background: `${pr.c}18`, color: pr.c, border: `1px solid ${pr.c}32`,
                          letterSpacing: ".03em",
                        }}>{pr.label}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <span style={{
                          width: 6, height: 6, borderRadius: "50%", background: st.c,
                          display: "inline-block", flexShrink: 0,
                          animation: t.status === "in_progress" ? "portalBlink 2s ease infinite" : "none",
                        }} />
                        <span style={{ fontFamily: K.f, fontSize: 13, fontWeight: 500, color: st.c }}>{st.label}</span>
                      </div>
                      <span style={{ fontFamily: K.f, fontSize: 12.5, color: K.t45 }}>{fmtDate(t.updated_at)}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 1 — BASE DE CONHECIMENTO */}
        {tab === 1 && (
          <div style={{ animation: "portalFadeIn .3s ease both" }}>
            {/* Hero search */}
            <div style={{
              padding: 38, textAlign: "center", marginBottom: 12,
              background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(232,244,255,0.10)", borderRadius: 14,
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1,
                background: "linear-gradient(90deg,transparent,rgba(232,244,255,0.18),transparent)", pointerEvents: "none" }} />
              <p style={{ fontFamily: K.f, fontSize: 10, fontWeight: 600, color: K.steel,
                letterSpacing: ".22em", textTransform: "uppercase", marginBottom: 8, margin: "0 0 8px 0" }}>Base de Conhecimento</p>
              <h2 style={{ fontFamily: K.fd, fontSize: 26, fontWeight: 700, color: K.t100,
                letterSpacing: "-.04em", marginBottom: 8, margin: "0 0 8px 0" }}>Como podemos ajudar?</h2>
              <p style={{ fontFamily: K.f, fontSize: 14, color: K.t45, marginBottom: 24, margin: "0 0 24px 0" }}>
                Tutoriais, documentação e respostas para as dúvidas mais comuns.
              </p>
              <div style={{
                maxWidth: 440, margin: "0 auto", display: "flex", alignItems: "center", gap: 8,
                background: "rgba(8,8,8,0.52)", border: "1px solid rgba(232,244,255,0.12)",
                borderRadius: 12, padding: "12px 18px",
              }}>
                <span style={{ fontSize: 16, color: K.steel }}>⌕</span>
                <input
                  value={kbQuery}
                  onChange={e => setKbQuery(e.target.value)}
                  placeholder="Buscar na base de conhecimento…"
                  style={{ background: "none", border: "none", outline: "none",
                    fontFamily: K.f, fontSize: 14, color: K.t88, flex: 1 }}
                />
              </div>
            </div>
            {/* FAQ cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {faqItems.filter(a => !kbQuery || a.title.toLowerCase().includes(kbQuery.toLowerCase()) || a.category.toLowerCase().includes(kbQuery.toLowerCase())).map((item, i) => (
                <div key={item.id} onClick={() => router.push(`/portal/knowledge/${item.id}`)} style={{
                  background: "rgba(8,8,8,0.52)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
                  border: "1px solid rgba(232,244,255,0.10)", borderRadius: 14,
                  padding: 24, cursor: "pointer", position: "relative", overflow: "hidden",
                  transition: "all .20s",
                  animation: "portalFadeUp .4s ease both",
                  animationDelay: `${i * 60}ms`,
                }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1,
                    background: "linear-gradient(90deg,transparent,rgba(232,244,255,0.14),transparent)", pointerEvents: "none" }} />
                  <span style={{
                    fontFamily: K.f, fontSize: 9.5, fontWeight: 600, letterSpacing: ".12em",
                    textTransform: "uppercase", padding: "3px 9px", borderRadius: 999, marginBottom: 12,
                    display: "inline-block", background: "rgba(232,244,255,0.05)", color: K.steel,
                    border: "1px solid rgba(232,244,255,0.10)",
                  }}>{item.category}</span>
                  <p style={{ fontFamily: K.f, fontSize: 15, fontWeight: 600, color: K.t88,
                    lineHeight: 1.4, marginBottom: 14, margin: "0 0 14px 0" }}>{item.title}</p>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: K.f, fontSize: 12, color: K.t45 }}>{item.views} visualizações</span>
                    <span style={{ fontSize: 14, color: K.steel }}>→</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
