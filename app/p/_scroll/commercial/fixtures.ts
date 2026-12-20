import type { World } from '@/lib/art'
import type { CommercialContent, PriceItem, PriceOption } from '@/lib/commercial'
import { groupOptions } from '@/lib/commercial'

// Datos de prueba de la propuesta comercial por industria (empresas ficticias). Solo para la ruta /p/preview.

export interface CommercialFixture {
  agencyName: string
  prospectName: string
  prospectTitle: string
  prospectCompany: string
  color: string
  content: CommercialContent
  options: PriceOption[]
}

const item = (key: string, label: string, rec: boolean, pos: number, description: string, unit: number, period: string | null, notes: string | null = null): PriceItem => ({
  option_key: key, option_label: label, is_recommended: rec, position: pos, product_id: null, pricing_id: null,
  description, quantity: 1, unit_price: unit, currency: 'MXN', billing_period: period, discount_pct: 0, notes,
})

const OPTIONS = (names: [string, string, string], items: [string, string, string, string, string]): PriceOption[] => groupOptions([
  item('esencial', names[0], false, 1, items[0], 18000, 'mensual'),
  item('esencial', names[0], false, 2, 'Puesta en marcha', 6500, 'una vez', 'Configuración y arranque guiado.'),
  item('crecimiento', names[1], true, 3, items[1], 32000, 'mensual'),
  item('crecimiento', names[1], true, 4, items[2], 9000, 'mensual'),
  item('crecimiento', names[1], true, 5, 'Puesta en marcha', 6500, 'una vez'),
  item('integral', names[2], false, 6, items[3], 54000, 'mensual'),
  item('integral', names[2], false, 7, items[4], 14000, 'mensual'),
  item('integral', names[2], false, 8, 'Puesta en marcha', 6500, 'una vez'),
])

function content(title: string, summary: string, sector: string): CommercialContent {
  return {
    title,
    summary,
    situation: `Hoy ${sector} depende de procesos que se arman a mano cada vez: lo que se platica en una llamada tarda días en convertirse en algo que el cliente pueda aprobar, y cada persona lo hace a su manera. Eso frena decisiones y cansa al equipo.`,
    objectives: [
      'Responder a cada cliente con una propuesta clara el mismo día',
      'Unificar el tono y el formato de todo lo que se envía',
      'Saber cuándo y cuánto se revisó cada propuesta',
      'Liberar tiempo del equipo para atender mejor a los clientes',
      'Dar seguimiento ordenado sin depender de la memoria de nadie',
    ],
    solution: [
      { title: 'Propuestas con la voz de la casa', body: 'Cada propuesta se escribe a partir de lo que se habló en la llamada y de la información que ustedes cargan, con su marca y su tono.' },
      { title: 'Página propia y PDF', body: 'El cliente abre una página limpia desde cualquier dispositivo, elige el paquete que prefiere y puede descargar el PDF.' },
      { title: 'Revisión antes de enviar', body: 'Una segunda revisión comprueba que cifras, plazos y afirmaciones coincidan con lo cargado. Su equipo aprueba cada propuesta.' },
      { title: 'Seguimiento por correo', body: 'Recordatorios con el ritmo que ustedes definan, hasta que el cliente responda.' },
    ],
    deliverables: [
      'Perfil de marca y tono cargado y revisado', 'Plantilla de propuesta lista para usar', 'Página de propuesta con su logo y colores',
      'Descarga en PDF', 'Seguimiento automático por correo', 'Capacitación inicial para el equipo',
    ],
    timeline: [
      { phase: 'Arranque', duration: 'Semana 1', description: 'Cargamos su marca, servicios y precios, y revisamos el tono juntos.' },
      { phase: 'Primeras propuestas', duration: 'Semanas 2 y 3', description: 'Su equipo envía propuestas reales con nuestro acompañamiento.' },
      { phase: 'Ajustes', duration: 'Semana 4', description: 'Afinamos el tono, los paquetes y el ritmo de seguimiento con lo aprendido.' },
    ],
    proof: [
      { company: 'Cliente del sector', result: 'Propuestas tardaban dos días → Propuesta lista el mismo día de la llamada → Más tiempo del equipo para conversar con clientes' },
    ],
    faq: [
      { q: '¿Puedo editar lo que escribe la IA?', a: 'Sí. Cada propuesta pasa por su equipo antes de enviarse.' },
      { q: '¿Qué pasa si no elijo un paquete hoy?', a: 'Puedes volver a abrir esta página hasta la fecha de vigencia.' },
    ],
    terms: ['Precios en pesos mexicanos más IVA.', 'La vigencia de esta propuesta aparece en la sección de inversión.', 'Cambios de alcance se cotizan por separado.'],
    next_steps: ['Elige el paquete que prefieras y continúa desde esta página.', 'Te enviamos el contrato para firma.', 'Agendamos el arranque.'],
  }
}

const BASE_COMMERCIAL: Partial<Record<World, CommercialFixture>> = {
  bank: {
    agencyName: 'Estudio Brújula', prospectName: 'Vanessa Ortega', prospectTitle: 'Directora Comercial', prospectCompany: 'Fiduciaria Norte', color: '#1f3a5f',
    content: content('Propuestas comerciales para el equipo de gestión patrimonial', 'Una forma de que cada conversación con un cliente termine en una propuesta sólida, con la marca de la casa, el mismo día.', 'el equipo de gestión patrimonial'),
    options: OPTIONS(['Esencial', 'Crecimiento', 'Integral'], ['Plan base', 'Plan crecimiento', 'Seguimiento avanzado', 'Plan integral', 'Acompañamiento mensual']),
  },
  retail: {
    agencyName: 'Estudio Brújula', prospectName: 'Mariana Ruiz', prospectTitle: 'Gerente de Ventas', prospectCompany: 'Calzado Charly', color: '#e0572b',
    content: content('Cotizaciones de mayoreo en minutos', 'Cada pedido de mayoreo recibe una cotización con la voz de Charly antes de que el cliente se enfríe.', 'el área de mayoreo'),
    options: OPTIONS(['Básico', 'Pro', 'Total'], ['Plan base', 'Plan pro', 'Seguimiento de pedidos', 'Plan total', 'Acompañamiento mensual']),
  },
  hospitality: {
    agencyName: 'Estudio Brújula', prospectName: 'Lucía Fernández', prospectTitle: 'Directora de Eventos', prospectCompany: 'Casa Maíz', color: '#b8452b',
    content: content('Propuestas para eventos y banquetes', 'Que cada cliente de banquetes reciba una propuesta con el sabor de la casa antes de que termine el día.', 'el área de eventos'),
    options: OPTIONS(['Mesa chica', 'Mesa grande', 'Banquete'], ['Plan base', 'Plan mesa grande', 'Seguimiento de eventos', 'Plan banquete', 'Acompañamiento mensual']),
  },
  construction: {
    agencyName: 'Estudio Brújula', prospectName: 'Ing. Roberto Salas', prospectTitle: 'Director de Proyectos', prospectCompany: 'Grupo Cimiento', color: '#d9480f',
    content: content('Propuestas de obra con alcance claro', 'Cada propuesta de obra sale con alcance, etapas y precio claros, el mismo día de la visita.', 'el área de proyectos'),
    options: OPTIONS(['Etapa 1', 'Etapas 1 y 2', 'Proyecto completo'], ['Plan base', 'Plan etapas', 'Seguimiento de obra', 'Plan completo', 'Acompañamiento mensual']),
  },
  health: {
    agencyName: 'Estudio Brújula', prospectName: 'Dra. Paula Méndez', prospectTitle: 'Directora', prospectCompany: 'Clínica Sonríe', color: '#12a3a0',
    content: content('Planes de tratamiento con propuesta clara', 'Que cada paciente reciba un plan claro, con precios y pasos, en cuanto termina su consulta.', 'la clínica'),
    options: OPTIONS(['Esencial', 'Completo', 'Premium'], ['Plan base', 'Plan completo', 'Seguimiento de pacientes', 'Plan premium', 'Acompañamiento mensual']),
  },
}

const MORE: [World, string, string, string, string, string, string, string][] = [
  ['tech', 'Camila Torres', 'CTO', 'Nubia Labs', '#6d5dfc', 'Propuestas comerciales para demos de software', 'Que cada demo termine en una propuesta clara el mismo día.', 'el equipo comercial'],
  ['education', 'Laura Méndez', 'Directora académica', 'Instituto Aurora', '#e8590c', 'Propuestas para familias y empresas', 'Que cada familia reciba una propuesta clara después de su visita.', 'el área de admisiones'],
  ['professional', 'Lic. Andrea Reyes', 'Socia directora', 'Reyes & Asociados', '#1c5d99', 'Propuestas de servicios profesionales', 'Que cada primera reunión termine con una propuesta formal y ordenada.', 'el despacho'],
  ['mobility', 'Andrés Salinas', 'Gerente comercial', 'Ruta Norte Logística', '#f08c00', 'Cotizaciones de transporte y almacenaje', 'Que cada solicitud de cotización reciba respuesta con tarifas claras el mismo día.', 'el área comercial'],
  ['beauty', 'Valeria Ortiz', 'Directora', 'Lumen Studio', '#c2255c', 'Planes y paquetes de bienestar', 'Que cada clienta reciba un plan claro, con la delicadeza de la casa.', 'el estudio'],
  ['industrial', 'Ing. Luis Castro', 'Director de ventas', 'Metalúrgica Delta', '#e8590c', 'Cotizaciones de manufactura a medida', 'Que cada requerimiento técnico reciba una cotización exacta y rápida.', 'el área de ventas'],
  ['green', 'Marcela Ríos', 'Directora comercial', 'Solaris Energía', '#2f9e44', 'Propuestas de energía solar para empresas', 'Que cada visita técnica termine en una propuesta con ahorros y plazos claros.', 'el área comercial'],
  ['minimal', 'Camila Duarte', 'Fundadora', 'Atelier Norte', '#2b50ff', 'Propuesta de servicios', 'Una propuesta clara y sin ruido, el mismo día de la reunión.', 'el estudio'],
  ['swiss', 'Jorge Lozano', 'Director general', 'Grupo Meridiano', '#e03131', 'Propuesta de servicios corporativos', 'Cada propuesta con la misma estructura, el mismo día de la reunión.', 'la dirección comercial'],
  ['aurora', 'Sofía Vidal', 'Directora creativa', 'Orbital Studio', '#7c5cff', 'Propuesta de proyecto creativo', 'Una propuesta que destaca tanto como el trabajo, enviada el mismo día.', 'el estudio'],
  ['bauhaus', 'Mateo Fuentes', 'Socio', 'Forma Estudio', '#1971c2', 'Propuesta de diseño y estructura', 'Una propuesta con composición clara, enviada el mismo día.', 'el estudio'],
  ['manifesto', 'Renata Cruz', 'Directora', 'Taller Brava', '#f03e3e', 'Propuesta, sin rodeos', 'Una propuesta directa, enviada el mismo día de la reunión.', 'la agencia'],
]

export const COMMERCIAL_FIXTURES = Object.fromEntries([
  ...Object.entries(BASE_COMMERCIAL),
  ...MORE.map(([world, name, title, company, color, proposalTitle, summary, sector]) => [world, {
    agencyName: 'Estudio Brújula', prospectName: name, prospectTitle: title, prospectCompany: company, color,
    content: content(proposalTitle, summary, sector),
    options: OPTIONS(['Esencial', 'Crecimiento', 'Integral'], ['Plan base', 'Plan crecimiento', 'Seguimiento avanzado', 'Plan integral', 'Acompañamiento mensual']),
  } satisfies CommercialFixture]),
]) as Record<World, CommercialFixture>
