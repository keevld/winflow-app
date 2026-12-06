import { permanentRedirect } from 'next/navigation'

// La landing nueva ya vive en «/». Esta ruta solo redirige para que los enlaces de la vista previa sigan funcionando.
export default function Page() {
  permanentRedirect('/')
}
