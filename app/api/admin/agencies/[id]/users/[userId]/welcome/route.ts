import { NextRequest, NextResponse } from 'next/server'
import { getPlatformAdmin } from '@/lib/platform-admin'
import { appOrigin } from '@/lib/app-url'
import { sendWelcomeEmail } from '@/lib/welcome-email'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Reenvía el correo de bienvenida a un usuario de una agencia (por ejemplo, si nunca entró).
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; userId: string }> }) {
  const admin = await getPlatformAdmin()
  if (!admin) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const { id, userId } = await params
  if (!UUID.test(id) || !UUID.test(userId)) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { service } = admin
  const [{ data: profile }, { data: client }, { data: authUser }] = await Promise.all([
    service.from('profiles').select('role, full_name').eq('id', userId).eq('client_id', id).maybeSingle(),
    service.from('clients').select('company_name').eq('id', id).maybeSingle(),
    service.auth.admin.getUserById(userId),
  ])
  const email = authUser?.user?.email?.toLowerCase()
  if (!profile || !client || !email) return NextResponse.json({ error: 'Usuario no encontrado en esa agencia' }, { status: 404 })

  const ok = await sendWelcomeEmail({
    to: email,
    name: profile.full_name,
    agency: client.company_name,
    role: profile.role === 'admin' ? 'admin' : 'seller',
    origin: appOrigin(req.nextUrl.origin),
  })
  if (!ok) return NextResponse.json({ error: 'No se pudo enviar el correo. Revisa el flujo de envío en n8n.' }, { status: 502 })
  return NextResponse.json({ ok: true })
}
