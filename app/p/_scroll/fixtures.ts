import type { World } from '@/lib/art'

// Datos de prueba para ver cada mundo sin tocar propuestas reales. LGT es el texto real de la prueba del 6 de diciembre;
// el resto son textos de ejemplo (empresas ficticias) con la misma forma que genera Winflow.

export interface Fixture {
  world: World
  label: string
  color: string
  agencyName: string
  prospectName: string
  prospectTitle: string
  prospectCompany: string
  prospectIndustry: string
  product: string
  text: string
}

const LGT = `Vanessa, LGT lleva años diciéndoles a sus clientes que piensa y actúa en el largo plazo, y esa misma precisión que aplican al construir portafolios de activos alternativos hoy no llega a las propuestas que salen de sus llamadas.

Cuando un miembro de tu equipo termina una conversación con un cliente y empieza a armar una presentación de cero, hay dos costos reales: el tiempo que esa persona deja de dedicar a lo que realmente mueve los negocios de LGT, y el entusiasmo del cliente que se enfría mientras espera ver plasmado lo que se habló. Ninguno de los dos es fácil de medir, pero los dos se acumulan cada semana. Y el proceso manual no solo es lento: cada presentación depende de quién la arme ese día, lo que genera inconsistencias en tono y formato frente a clientes que esperan la misma solidez en cada contacto. Winflow solo usa lo que tu equipo carga y lo que el cliente dijo en la llamada, así que nada se inventa ni se promete de más. Tu equipo revisa la propuesta antes de que salga.

Esto es lo que cambia en la práctica:

- Propuesta lista minutos después de la llamada, con la marca y el tono de LGT, no al día siguiente ni dos días después. Eso significa que el cliente recibe lo acordado mientras todavía está en modo de decisión.
- Página de propuesta con seguimiento de apertura integrado, para que tu equipo sepa exactamente cuándo llamar, en lugar de dar seguimiento a ciegas o esperar sin señales.
- Borradores de seguimiento generados por IA que el equipo revisa antes de enviar. Menos trabajo operativo por persona, más atención en el análisis y en las relaciones con los clientes y los managers, que es donde LGT realmente agrega valor.

El primer mes del piloto fundador de Winflow es completamente gratis, sin tarjeta. La configuración inicial parte de tu sitio web y toma unos 5 minutos. En el piloto te acompañamos desde el arranque. Si hay algo que ajustar al tono o a los servicios de LGT, se hace ahí.

¿Tienes tiempo esta semana para armar tu primera propuesta real con Winflow y verla terminada antes de que acabe la llamada? Cada semana que el equipo sigue armando presentaciones a mano es tiempo que no vuelve.

---METRICAS---
$0 MXN|Costo del piloto
5 min|Config. inicial
1er mes gratis|Sin tarjeta`

const CHARLY = `Mariana, el calzado de Charly se siente cercano a su gente, y esa cercanía debería notarse también en cada propuesta que sale de una llamada con un mayorista o un cliente corporativo.

Hoy, cuando alguien pide una cotización de calzado, el proceso depende de quién la arme ese día: hojas de cálculo, fotos sueltas y mensajes de seguimiento que llegan tarde. El cliente enfría su interés justo cuando estaba listo para decidir. Con Winflow, la propuesta sale con la voz de Charly, con lo que se habló en la llamada y sin prometer de más. Tu equipo la revisa antes de enviarla.

Esto es lo que cambia en la práctica:

- **Propuesta en minutos:** sale al terminar la llamada, con el tono y los colores de Charly, no dos días después.
- **Saber cuándo llamar:** cada propuesta avisa cuándo fue abierta, para que tu equipo dé seguimiento en el momento justo.
- **Seguimiento sin olvidos:** recordatorios automáticos que tu equipo aprueba, para que ningún pedido se quede en el aire.
- **Un estilo por cliente:** cada propuesta se ve distinta y pensada para quien la recibe.

Empezar es sencillo: partimos de tu sitio web, la configuración toma unos 5 minutos y el primer mes del piloto es gratis, sin tarjeta.

¿Armamos esta semana la primera propuesta real y la vemos terminada antes de que acabe la llamada?

---METRICAS---
5 min|Config. inicial
$0 MXN|Primer mes
3x|Seguimientos automáticos`

const MARLEN = `Rodrigo, en Casa Marlén la mesa es lo que convence, y justo por eso una cotización de evento no debería sentirse como un documento más: debería sentirse como la primera cena.

Cuando una empresa o una familia pide cotizar un banquete, el equipo termina la llamada y empieza a armar el documento desde cero: menú, montaje, tiempos, condiciones. Mientras tanto, el cliente sigue comparando con otros salones. Winflow arma la propuesta con lo que se habló en la llamada y con lo que ya existe en tu sitio, sin inventar platillos ni precios. Tu equipo la revisa antes de enviarla.

Esto es lo que cambia en la práctica:

- **Cotización al terminar la llamada:** llega mientras el cliente todavía está imaginando su evento.
- **Aviso de apertura:** sabes cuándo la vieron y llamas en el momento justo.
- **Seguimiento amable:** recordatorios con el tono de la casa, que tu equipo aprueba antes de salir.

La configuración parte de tu sitio web y toma unos 5 minutos. El primer mes del piloto no tiene costo y no pedimos tarjeta.

¿Probamos con el próximo evento que cotices y lo ves terminado antes de colgar?

---METRICAS---
5 min|Config. inicial
$0 MXN|Primer mes
24 h|Primer seguimiento`

const ALTAVISTA = `Ing. Salgado, en Altavista cada proyecto empieza con un cálculo, y la propuesta que acompaña ese cálculo debería tener la misma precisión con la que se construye.

Después de una visita o una llamada con un desarrollador, el equipo reúne alcances, tiempos y condiciones en un documento que se arma a mano y tarda días. Mientras tanto, el cliente sigue recibiendo ofertas de otras constructoras. Winflow arma la propuesta con lo que se habló y con lo que tu equipo ya tiene cargado: nada se inventa, nada se promete de más. Tu equipo la revisa antes de enviarla.

Esto es lo que cambia en la práctica:

- **Propuesta a tiempo:** lista minutos después de la llamada, con la marca y el tono de Altavista.
- **Seguimiento con señales:** sabes cuándo abrieron la propuesta y a quién llamar primero.
- **Borradores de seguimiento:** recordatorios que revisa tu equipo, para que ningún proyecto se enfríe por falta de contacto.
- **Un solo estándar:** todas las propuestas con el mismo rigor, sin importar quién las arme.

La configuración inicial parte de tu sitio web y toma unos 5 minutos. El primer mes del piloto es gratis y sin tarjeta.

¿Armamos esta semana la propuesta de tu próximo proyecto y la ves terminada antes de que acabe la llamada?

---METRICAS---
5 min|Config. inicial
$0 MXN|Primer mes
1 página|Por propuesta`

const CLINICA = `Dra. Velasco, en Clínica Dental Sonrisa Norte cada primera consulta es una promesa de confianza, y la propuesta que sale de una llamada con un paciente nuevo debería sentirse igual de cuidada que el consultorio.

Hoy, cuando alguien pide información sobre ortodoncia, implantes o un blanqueamiento, el equipo termina la llamada y manda un presupuesto armado a mano, o peor, un mensaje suelto por WhatsApp. Mientras tanto, el paciente sigue comparando con otras clínicas. Winflow arma la propuesta con lo que se habló y con lo que ya está en tu sitio: tratamiento, etapas y condiciones claras, sin prometer resultados que no corresponden. Tu equipo la revisa antes de enviarla.

Esto es lo que cambia en la práctica:

- **Presupuesto al terminar la llamada:** llega mientras el paciente todavía está decidiendo, con el tono cálido de la clínica.
- **Aviso de apertura:** sabes cuándo la vieron y a quién conviene llamar primero.
- **Seguimiento amable:** recordatorios que tu equipo aprueba, para que ningún tratamiento se quede en pausa por falta de contacto.
- **Un estilo para cada caso:** cada propuesta se ve cuidada y pensada para quien la recibe.

La configuración parte de tu sitio web y toma unos 5 minutos. El primer mes del piloto es gratis y no pedimos tarjeta.

¿Armamos esta semana el presupuesto de tu próximo paciente y lo ves terminado antes de colgar?

---METRICAS---
5 min|Config. inicial
$0 MXN|Primer mes
24 h|Primer seguimiento`

const BASE_FIXTURES: Partial<Record<World, Fixture>> = {
  bank: {
    world: 'bank', label: 'Banco · LGT (texto real)', color: '#2d6f86', agencyName: 'Winflow',
    prospectName: 'Vanessa', prospectTitle: 'Directora comercial', prospectCompany: 'LGT', prospectIndustry: 'Finanzas',
    product: 'Piloto fundador de Winflow', text: LGT,
  },
  retail: {
    world: 'retail', label: 'Calzado · Charly (ejemplo)', color: '#2b50ff', agencyName: 'Winflow',
    prospectName: 'Mariana', prospectTitle: 'Gerente comercial', prospectCompany: 'Charly', prospectIndustry: 'Calzado',
    product: 'Piloto fundador de Winflow', text: CHARLY,
  },
  hospitality: {
    world: 'hospitality', label: 'Restaurante · Casa Marlén (ejemplo)', color: '#b4532a', agencyName: 'Winflow',
    prospectName: 'Rodrigo', prospectTitle: 'Director de eventos', prospectCompany: 'Casa Marlén', prospectIndustry: 'Restaurantes',
    product: 'Piloto fundador de Winflow', text: MARLEN,
  },
  construction: {
    world: 'construction', label: 'Constructora · Altavista (ejemplo)', color: '#0b6bcb', agencyName: 'Winflow',
    prospectName: 'Ing. Salgado', prospectTitle: 'Director de desarrollo', prospectCompany: 'Constructora Altavista', prospectIndustry: 'Construcción',
    product: 'Piloto fundador de Winflow', text: ALTAVISTA,
  },
  health: {
    world: 'health', label: 'Clínica dental · Sonrisa Norte (ejemplo)', color: '#12a3a0', agencyName: 'Winflow',
    prospectName: 'Dra. Velasco', prospectTitle: 'Directora', prospectCompany: 'Clínica Dental Sonrisa Norte', prospectIndustry: 'Salud dental',
    product: 'Piloto fundador de Winflow', text: CLINICA,
  },
}

// Mundos nuevos: textos de ejemplo (empresas ficticias) con la misma forma que genera Winflow.
const mk = (first: string, company: string, intro: string): string => `${first}, ${intro}

Cuando alguien de tu equipo termina una llamada y empieza la propuesta de cero, hay dos costos: el tiempo que deja de dedicar a lo que mueve a ${company}, y el interés del cliente que se enfría mientras espera. Winflow solo usa lo que tu equipo carga y lo que el cliente dijo en la llamada, así que nada se inventa ni se promete de más. Tu equipo revisa cada propuesta antes de que salga.

Esto es lo que cambia en la práctica:

- Propuesta lista minutos después de la llamada, con la marca y el tono de ${company}, no al día siguiente.
- Página de propuesta con seguimiento de apertura, para saber exactamente cuándo dar seguimiento.
- Borradores de seguimiento que el equipo revisa antes de enviar.

El primer mes del piloto fundador de Winflow es gratis y sin tarjeta. La configuración inicial parte de tu sitio web y toma unos 5 minutos.

¿Tienes tiempo esta semana para armar tu primera propuesta real con Winflow?

---METRICAS---
$0 MXN|Costo del piloto
5 min|Config. inicial
1er mes gratis|Sin tarjeta`

const NEW: [World, string, string, string, string, string, string][] = [
  // mundo, etiqueta, color, nombre, empresa, industria, producto-primer-párrafo
  ['tech', 'Tecnología · Nubia Labs (ejemplo)', '#6d5dfc', 'Diego', 'Nubia Labs', 'Software', 'Nubia Labs construye software para otras empresas, y esa misma precisión debería notarse en cada propuesta que sale de una demo.'],
  ['education', 'Educación · Instituto Aurora (ejemplo)', '#e8590c', 'Laura', 'Instituto Aurora', 'Educación', 'el Instituto Aurora cuida a cada alumno, y esa cercanía debería notarse también en cada propuesta para una familia o una empresa.'],
  ['professional', 'Despacho · Reyes & Asociados (ejemplo)', '#1c5d99', 'Lic. Reyes', 'Reyes & Asociados', 'Despacho jurídico', 'Reyes & Asociados es conocido por su rigor, y ese rigor debería estar también en cada propuesta de servicios que sale de una primera reunión.'],
  ['mobility', 'Logística · Ruta Norte (ejemplo)', '#f08c00', 'Andrés', 'Ruta Norte Logística', 'Logística y transporte', 'Ruta Norte mueve carga en tiempo y forma, y las cotizaciones deberían salir con la misma puntualidad.'],
  ['beauty', 'Spa · Lumen (ejemplo)', '#c2255c', 'Valeria', 'Lumen Studio', 'Belleza y bienestar', 'Lumen cuida cada detalle de la experiencia de sus clientas, y esa delicadeza debería llegar también a cada propuesta.'],
  ['industrial', 'Industria · Metalúrgica Delta (ejemplo)', '#e8590c', 'Ing. Castro', 'Metalúrgica Delta', 'Manufactura industrial', 'Metalúrgica Delta fabrica con tolerancias exactas, y las cotizaciones a sus clientes deberían salir igual de exactas y rápidas.'],
  ['green', 'Energía · Solaris (ejemplo)', '#2f9e44', 'Marcela', 'Solaris Energía', 'Energía solar', 'Solaris lleva energía limpia a empresas y hogares, y cada propuesta debería explicar con claridad lo que ahorra el cliente.'],
  ['minimal', 'Neutro · Minimalista (ejemplo)', '#2b50ff', 'Camila', 'Atelier Norte', 'Servicios profesionales', 'Atelier Norte trabaja con claridad y sin ruido, y sus propuestas deberían sentirse igual.'],
  ['swiss', 'Neutro · Corporativo (ejemplo)', '#e03131', 'Jorge', 'Grupo Meridiano', 'Servicios corporativos', 'Grupo Meridiano opera con orden, y cada propuesta debería reflejar esa misma estructura.'],
  ['aurora', 'Neutro · Aurora (ejemplo)', '#7c5cff', 'Sofía', 'Orbital Studio', 'Estudio creativo', 'Orbital Studio hace cosas que se notan, y su propuesta debería destacar tanto como su trabajo.'],
  ['bauhaus', 'Neutro · Geométrico (ejemplo)', '#1971c2', 'Mateo', 'Forma Estudio', 'Diseño', 'Forma Estudio piensa en estructura y color, y sus propuestas deberían tener esa misma composición.'],
  ['manifesto', 'Neutro · Manifiesto (ejemplo)', '#f03e3e', 'Renata', 'Taller Brava', 'Agencia independiente', 'Taller Brava dice lo que piensa, y su propuesta debería hacerlo en voz alta.'],
]

export const FIXTURES = Object.fromEntries([
  ...Object.entries(BASE_FIXTURES),
  ...NEW.map(([world, label, color, first, company, industry, intro]) => [world, {
    world, label, color, agencyName: 'Winflow', prospectName: first, prospectTitle: 'Dirección', prospectCompany: company, prospectIndustry: industry,
    product: 'Piloto fundador de Winflow', text: mk(first, company, intro),
  } satisfies Fixture]),
]) as Record<World, Fixture>
