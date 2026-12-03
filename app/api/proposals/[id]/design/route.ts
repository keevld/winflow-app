import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { isThemeId } from '@/lib/themes'

// Diseño de la propuesta que verá el cliente: formato (diapositivas / documento), tema y movimiento.
// theme = null → «Automático».
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('client_id, role').eq('id', user.id).single()
  if (!profile?.client_id) return NextResponse.json({ error: 'No agency assigned to this user' }, { status: 403 })

  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const patch: Record<string, string | null> = {}
  if ('theme' in body) {
    if (body.theme !== null && !isThemeId(body.theme)) return NextResponse.json({ error: 'Tema no válido' }, { status: 400 })
    patch.design_theme = body.theme as string | null
  }
  if ('motion' in body) {
    if (body.motion !== 'serious' && body.motion !== 'dynamic') return NextResponse.json({ error: 'Movimiento no válido' }, { status: 400 })
    patch.design_motion = body.motion
  }
  if ('format' in body) {
    if (body.format !== 'deck' && body.format !== 'document') return NextResponse.json({ error: 'Formato no válido' }, { status: 400 })
    patch.design_format = body.format
  }
  if (!Object.keys(patch).length) return NextResponse.json({ error: 'Nada que guardar' }, { status: 400 })

  const { data: proposal } = await supabase.from('proposals').select('id, client_id, created_by, status').eq('id', id).single()
  if (!proposal) return NextResponse.json({ error: 'Proposal not found or access denied' }, { status: 403 })
  if (proposal.client_id !== profile.client_id) return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  if (profile.role === 'seller' && proposal.created_by !== user.id) return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  if (proposal.status === 'sent' || proposal.status === 'sending') {
    return NextResponse.json({ error: 'No se puede cambiar el diseño de una propuesta ya enviada' }, { status: 400 })
  }

  const service = await createServiceClient()
  const { error } = await service
    .from('proposals')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('client_id', profile.client_id)
  if (error) return NextResponse.json({ error: 'No se pudo guardar el diseño' }, { status: 500 })

  return NextResponse.json({ ok: true })
}
