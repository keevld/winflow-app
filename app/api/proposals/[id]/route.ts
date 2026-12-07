import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'

// Borra una propuesta (enviada o no) con todo lo que depende de ella: aperturas, seguimientos, partidas de precio y sus PDFs.
// Una propuesta borrada deja de contar en las estadísticas y su enlace público deja de abrir. No se puede deshacer.
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Propuesta no válida' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('client_id, role').eq('id', user.id).single()
  if (!profile?.client_id) return NextResponse.json({ error: 'No agency assigned to this user' }, { status: 403 })

  // RLS filtra a la agencia de quien llama; después se revisa explícitamente.
  const { data: proposal } = await supabase
    .from('proposals')
    .select('id, client_id, created_by, status, pdf_url')
    .eq('id', id)
    .single()
  if (!proposal || proposal.client_id !== profile.client_id) {
    return NextResponse.json({ error: 'Proposal not found or access denied' }, { status: 403 })
  }
  if (profile.role === 'seller' && proposal.created_by !== user.id) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }
  if (proposal.status === 'sending') {
    return NextResponse.json({ error: 'La propuesta se está enviando en este momento. Espera un minuto e inténtalo de nuevo.' }, { status: 409 })
  }

  const service = await createServiceClient()
  // Aperturas, seguimientos y partidas de precio se borran en cascada; las llamadas ligadas quedan sin propuesta.
  const { error } = await service.from('proposals').delete().eq('id', id).eq('client_id', profile.client_id)
  if (error) return NextResponse.json({ error: 'No se pudo borrar la propuesta' }, { status: 500 })

  // Limpieza de archivos (si falla, la propuesta ya está borrada y los archivos quedan sin enlace).
  try {
    const bucket = service.storage.from('proposals')
    const paths = new Set<string>()
    if (proposal.pdf_url) paths.add(proposal.pdf_url)
    for (const prefix of [id, `commercial-pdf/${id}`]) {
      const { data: files } = await bucket.list(prefix, { limit: 100 })
      for (const f of files ?? []) if (f.name) paths.add(`${prefix}/${f.name}`)
    }
    if (paths.size) await bucket.remove([...paths])
  } catch { /* sin consecuencias para quien borra */ }

  return NextResponse.json({ ok: true })
}
