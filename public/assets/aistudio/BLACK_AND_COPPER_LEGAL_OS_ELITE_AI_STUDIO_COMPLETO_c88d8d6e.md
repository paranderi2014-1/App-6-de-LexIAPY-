# BLACK & COPPER — LEGAL OS ELITE
## Paquete integral de especificación para Google AI Studio
### Versión de trabajo: Documento Maestro v2.0 + fuente original íntegra

INSTRUCCIONES DE USO EN GOOGLE AI STUDIO
- Este archivo contiene primero la especificación maestra consolidada y ampliada.
- Al final se incorpora el contenido extraído del documento original “App 6.docx” como anexo íntegro, para conservar también su redacción, detalles y tablas originales.
- No tratar el anexo como una especificación que sustituye a la versión maestra. Si hay repeticiones, conservarlas como antecedentes; aplicar la especificación maestra como estructura consolidada y mantener los requisitos originales compatibles.
- Construir la aplicación por fases, sin eliminar módulos ni funciones descritas. No convertir módulos futuros en funcionalidades supuestamente ya implementadas.
- Antes de programar, analizar el documento completo, producir un inventario de requisitos y una matriz de trazabilidad que relacione cada requisito con módulo, pantalla, entidad, API, prueba y estado.
- Si existe una contradicción real entre apartados, señalarla y solicitar decisión; no resolverla silenciosamente.
- No inventar integraciones, credenciales, endpoints, disponibilidad de APIs judiciales ni acceso a bases privadas. Diseñar adaptadores y modo manual cuando no exista acceso autorizado.
- Toda acción jurídica o externa relevante debe quedar sujeta a revisión y aprobación humana.

---

# PARTE I — DOCUMENTO MAESTRO CONSOLIDADO Y AMPLIADO

BLACK & COPPER

LEGAL OS ELITE

THE OPERATING SYSTEM FOR ELITE LAWYERS

DOCUMENTO MAESTRO INTEGRAL — VERSIÓN 2.0

Consolidación del documento original + ampliaciones estratégicas, funcionales y técnicas

PARAGUAY  |  14 DE DICIEMBRE DE 2026

# CONTROL DEL DOCUMENTO Y CRITERIO DE CONSOLIDACIÓN

Este documento integra el contenido funcional del archivo original “App 6.docx” (107 páginas) y agrega una propuesta de evolución para BLACK & COPPER. Se eliminaron repeticiones editoriales, no funcionalidades. Las secciones repetidas del concepto general, módulos 1–11, identidad visual y componentes React se consolidan en una sola especificación.

Regla de preservación: todo elemento del original se mantiene en esta versión, aunque se reordene. Las nuevas funciones se identifican como ampliaciones v2.0 y las prioridades se distinguen del alcance MVP.

Alcance: producto para abogados independientes, estudios jurídicos y equipos legales de Paraguay. La propuesta no afirma que cada función sea inédita por separado; el diferencial buscado es la integración profunda de gestión profesional, inteligencia jurídica-operativa, prevención, evidencia, decisiones, finanzas y memoria institucional.

# ÍNDICE GENERAL

- 1. Visión, posicionamiento y principios del producto
- 2. Inventario completo de funcionalidades originales conservadas
- 3. Arquitectura funcional integral: módulos originales y ampliaciones
- 4. AI Partner: arquitectura y comportamiento de la inteligencia artificial
- 5. Nuevos diferenciales para el mercado paraguayo
- 6. Flujos de trabajo de extremo a extremo
- 7. Seguridad, confidencialidad, privacidad y gobernanza de IA
- 8. Arquitectura técnica y modelo de datos
- 9. Experiencia de usuario e identidad visual
- 10. MVP, fases, prioridades y hoja de ruta
- 11. Métricas, monetización y estrategia comercial
- 12. Criterios de aceptación, pruebas y riesgos
- 13. Prompt maestro de construcción para Google AI Studio / equipo de desarrollo
- 14. Fuentes y referencias de contexto
# 1. VISIÓN, POSICIONAMIENTO Y PRINCIPIOS

## 1.1 Concepto general

BLACK & COPPER no es otra LegalTech ni un simple gestor de expedientes. Es el centro de control desde el cual el abogado dirige su práctica profesional, decisiones, conocimiento, productividad, finanzas, estrategia y crecimiento.

Filosofía central: “No administrar expedientes. Administrar al abogado.”

## 1.2 Posicionamiento

El Bloomberg Terminal del Abogado: una plataforma ejecutiva que administra tiempo, atención, conocimiento, decisiones y capacidad operativa. Debe sentirse como una terminal profesional de alta precisión, no como un software administrativo convencional.

## 1.3 Relación con el ecosistema

| Producto | Especialidad prevista | Relación con BLACK & COPPER |
| --- | --- | --- |
| Corporate Gold | Inteligencia jurídica | Puede aportar investigación y análisis normativo. |
| Navy Executive | Gestión procesal y expedientes | Puede sincronizar hitos, causas y actuaciones. |
| Midnight Black | Contratos | Puede alimentar obligaciones, renovaciones y alertas. |
| Platinum White | CRM jurídico | Puede compartir clientes, contactos y oportunidades. |
| Royal Purple Tech | IA generativa | Puede aportar motores de IA especializados. |
| BLACK & COPPER | Sistema operativo integral del abogado | Orquesta la actividad y conecta el ecosistema. |

## 1.4 Principios rectores

- Una sola fuente de verdad por entidad, con historial y trazabilidad.
- El abogado conserva el control: la IA propone, explica y prepara; el profesional valida y decide.
- Paraguay como jurisdicción prioritaria: normas, instituciones, moneda, calendario, prácticas y fuentes locales.
- Privacidad y confidencialidad desde el diseño, con aislamiento entre usuarios y estudios.
- Automatización con autorización: ninguna presentación judicial, comunicación externa, pago o decisión irreversible se ejecuta sin aprobación expresa.
- Información verificable: distinguir dato confirmado, inferencia, recomendación y dato faltante.
- Interfaz densa pero clara, con prioridad a la acción y sin desplazamiento excesivo.
# 2. INVENTARIO COMPLETO DE FUNCIONES ORIGINALES CONSERVADAS

## 2.1 Experiencia de terminal

- Viewport de aplicación fijo, con Header Estratégico, Sidebar, Workspace Principal y Status Bar Ejecutiva.
- Búsqueda universal mediante ⌘K / CTRL+K para clientes, notas, tareas, estrategias, pagos, documentos y argumentos.
- Centro de alertas con críticas, pendientes y seguimientos.
- Reloj ejecutivo, día de la semana y Focus Score.
- Barra de estado persistente para mostrar contexto, sincronización y estado operativo.
## 2.2 Módulo 1 — Command Center

Centro de prioridades y pantalla principal.

- Panel Hoy: tareas críticas y acciones del día.
- Próximos 7 días: compromisos y agenda.
- Seguimientos pendientes.
- Objetivos semanales y porcentaje de cumplimiento.
- Widget Salud Operativa.
- Bandeja de prioridades: Crítico, Importante, Delegado y En espera.
- Focus Score calculado con pendientes vencidos, tareas críticas y objetivos completados.
Modelo original Tasks: id, titulo, descripcion, prioridad, estado, fecha_limite, usuario_id.

## 2.3 Módulo 2 — Legal War Room

Sala estratégica propia para cada asunto importante.

- Objetivo principal del asunto.
- Riesgos: patrimonio insuficiente, prescripción, documentos incompletos y riesgos configurables.
- Fortalezas: contrato firmado, reconocimiento de deuda, mensajes y otros elementos.
- Próximos pasos: intimación, negociación, demanda u otras acciones.
- Mapa visual de relaciones entre personas, empresas, testigos, socios, procesos y oportunidades.
## 2.4 Módulo 3 — Knowledge Vault

- Repositorio propio de argumentos: daño moral, falta de acción, prescripción, nulidad, enriquecimiento sin causa y otros.
- Jurisprudencia personal: qué resolvió, por qué es relevante y cuándo usarla; conserva el análisis profesional, no solo el documento.
- Biblioteca estratégica: plantillas, notas, ideas y doctrina propia.
- Lecciones aprendidas al cerrar asuntos: qué funcionó y qué no.
- Etiquetas por materia, incluidas Civil, Laboral, Penal y Corporativo.
- Búsqueda rápida global.
Modelo original Knowledge_notes: id, titulo, contenido, tags.

## 2.5 Módulo 4 — Decision Intelligence

- Registro de decisiones profesionales, por ejemplo apelar, no apelar o negociar.
- Registro de alternativas, riesgo estimado, decisión adoptada y resultado posterior.
- Historial para que la IA detecte patrones con el tiempo.
- La IA debe mostrar correlaciones y límites; no convertir resultados pasados en predicciones garantizadas.
## 2.6 Módulo 5 — Client Meeting Hub

- Registro instantáneo de cliente, problema, objetivo y documentos.
- Grabación de voz y notas rápidas, con consentimiento y controles de privacidad.
- Transcripción automática.
- Resumen IA con situación, pendientes, presupuesto sugerido y próximo contacto.
- Historial de primera consulta, reunión estratégica y seguimiento.
- Quick Notes mediante Ctrl+N.
Modelo original Meetings: id, cliente, fecha, tipo, resumen, pendientes.

## 2.7 Módulo 6 — Financial Desk / Financial Desk Lite

- Honorarios: pendientes, cobrados, parciales y vencidos.
- Anticipos: total acordado, anticipo recibido y saldo pendiente.
- Gastos recuperables: certificados, escribanía, pericias, notificaciones y traslados.
- Rentabilidad por cliente: ingresos, horas invertidas y resultado.
- Flujo de caja y dashboard financiero: ingresos del mes, cobros pendientes y saldo estimado.
- El MVP ofrece control financiero simple; no pretende sustituir un sistema contable.
Modelo original Payments: id, cliente, concepto, monto, estado, fecha.

## 2.8 Módulo 7 — Billable Time

- Cronómetro jurídico con Iniciar, Pausar y Finalizar.
- Categorías: redacción, investigación, audiencia, consulta y administración.
- Control diario de horas facturables.
- Estadísticas de horas productivas, administrativas y facturables.
Modelo original Time_entries: id, actividad, inicio, fin, duración, cliente.

## 2.9 Módulo 8 — Follow-Up Engine

- Esperando cliente: poder, factura, prueba y documentación.
- Esperando terceros: contador, escribano, perito y proveedor.
- Alertas por períodos configurables de 7, 15 y 30 días.
- Vista rápida con cliente, pendiente y tiempo de espera.
- Recordatorios automáticos y seguimiento de responsables.
Modelo original Followups: id, titulo, responsable, fecha_inicio, estado, cliente.

## 2.10 Módulo 9 — Revenue Engine

- Generación rápida de presupuestos.
- Propuestas con estados Enviada, Negociando, Aceptada y Perdida.
- Embudo Consulta → Propuesta → Contratación → Cliente Activo.
- Métricas de conversión y oportunidades.
## 2.11 Módulo 10 — Legal Second Brain AI

No es un chat genérico: es una IA que consulta el historial y conocimiento autorizado del profesional.

- ¿Alguna vez manejé un caso parecido?
- ¿Qué cliente es más rentable?
- ¿Qué argumentos uso más?
- ¿Dónde estoy perdiendo tiempo?
- Búsqueda contextual en notas, asuntos, decisiones, reuniones y resultados.
## 2.12 Módulo 11 — Executive Dashboard

- Salud del estudio.
- Facturación.
- Pendientes y seguimientos.
- Objetivos del mes.
- Horas facturables.
- Clientes activos.
- Nuevas oportunidades.
- Indicadores operativos y financieros agregados.
## 2.13 Funciones exclusivas resumidas

- Legal Life OS.
- War Rooms Estratégicos.
- Knowledge Vault.
- Decision Intelligence.
- Financial Desk.
- Second Brain AI.
- Focus & Productivity Analytics.
## 2.14 Diseño y arquitectura de interfaz original

- Referencias estéticas: Bloomberg Terminal, Palantir Foundry, Porsche Design, Aston Martin, Linear, Arc Browser y BlackRock Aladdin.
- Paleta: Obsidian Black #050505; Graphite Black #0F0F0F; Carbon Black #161616; Copper Elite #B87333; Burnished Copper #D19052; Champagne White #F5F5F2; Titanium Gray #8B8B8B.
- Tipografías: Inter Variable, Plus Jakarta Sans y JetBrains Mono para fechas, montos, horas, métricas e identificadores.
- 90% negro profundo, 8% grises y 2% cobre reservado a métricas, alertas, Focus Score, facturación y CTA.
- Tarjetas con blur sutil, elevación discreta y brillo cobre muy moderado.
- Arquitectura de referencia React/Next.js, Tailwind y shadcn/ui; componentes Sidebar, Header, StatusBar, ExecutiveMetrics, TodayActions, WarRoomWidget, FinancialDesk, FollowUpEngine y SecondBrainPanel.
Los valores numéricos ilustrativos del original (por ejemplo 92%, Gs. 48.000.000, 47 clientes) son ejemplos visuales, no datos reales. La aplicación debe mostrar datos reales del usuario y estados vacíos cuando no existan registros.

# 3. ARQUITECTURA FUNCIONAL INTEGRAL — VERSIÓN 2.0

Los módulos originales permanecen. Las siguientes capacidades amplían el sistema y lo convierten en un entorno de prevención, producción jurídica y coordinación.

## 3.1 Módulo 12 — Legal Deadline Guardian (nuevo)

Objetivo: reducir el riesgo de perder plazos, audiencias, vencimientos contractuales y tareas críticas.

- Calendario unificado de plazos judiciales, administrativos, contractuales, reuniones y compromisos internos.
- Registro del hecho que origina el plazo, fuente documental, fecha de notificación, jurisdicción, fuero, regla de cómputo y responsable.
- Motor de cálculo configurable por norma y tipo de procedimiento; nunca calcular automáticamente sin mostrar la regla, supuestos, feriados y fuente.
- Alertas escalonadas configurables: anticipación, vencimiento próximo, vencido y escalamiento al responsable.
- Verificación humana obligatoria para plazos procesales críticos; doble control y registro de quién confirmó.
- Detección de conflictos entre agenda, audiencias, vencimientos y disponibilidad del equipo.
- Panel de exposición: plazos sin fuente, sin responsable, no confirmados o con datos incompletos.
Regla crítica: el sistema no debe presentar un plazo estimado por IA como cómputo procesal definitivo. Debe mostrar la fuente y solicitar validación profesional.

## 3.2 Módulo 13 — Litigation Radar Paraguay (nuevo)

- Seguimiento de causas y actuaciones a través de mecanismos oficiales autorizados y credenciales del usuario, cuando la integración sea técnica y jurídicamente permitida.
- Registro de circunscripción, fuero, órgano, expediente, carátula, partes, rol del cliente y profesional responsable.
- Detección de nuevas actuaciones, resoluciones y notificaciones disponibles para el usuario.
- Comparación entre última revisión y estado actual; alerta de cambios relevantes.
- Resumen IA de la actuación con fecha, órgano, tipo, contenido, impacto posible y acción sugerida.
- Enlace directo a la fuente oficial; conservación de evidencia de consulta, hora y estado de sincronización.
- Modo manual alternativo: carga de cédula, resolución o documento cuando no exista integración.
No se debe prometer acceso automático universal al expediente ni realizar scraping, evasión de controles, uso compartido de credenciales o presentación de escritos sin autorización.

## 3.3 Módulo 14 — Evidence Intelligence Lab (nuevo)

Objetivo: transformar el conjunto documental de un asunto en una matriz probatoria estructurada.

- Carga de PDF, DOCX, imágenes, correos, audios y archivos de texto; OCR para documentos escaneados.
- Clasificación por tipo de prueba, fecha, autor, origen, asunto y parte relacionada.
- Extracción de nombres, fechas, montos, obligaciones, referencias y eventos con vínculo a página o fragmento de origen.
- Línea de tiempo de hechos y documentos.
- Matriz de hechos: hecho alegado, fuente, evidencia favorable, evidencia contraria, vacío probatorio y estado de verificación.
- Detección de contradicciones entre declaraciones, contratos, mensajes, informes y documentos.
- Identificación de documentos faltantes y preguntas de seguimiento.
- Cadena de custodia documental: archivo original, hash, fecha de carga, usuario, versiones y transformaciones.
- Exportación de índice probatorio y dossier para revisión profesional.
La IA debe distinguir contradicción real, diferencia contextual y aparente inconsistencia. Cada hallazgo debe apuntar al fragmento original; no inventar contenido ni completar hechos.

## 3.4 Módulo 15 — Legal Drafting Studio (nuevo)

- Generación de borradores desde plantillas aprobadas por el estudio y datos del asunto.
- Tipos configurables: escritos judiciales, demandas, contestaciones, recursos, contratos, intimaciones, dictámenes, informes y comunicaciones.
- Redacción basada en fuentes aportadas o verificadas; citas normativas y jurisprudenciales con referencia comprobable.
- Control de estructura, personería, objeto, hechos, derecho, prueba, petitorio, anexos y consistencia de nombres/fechas/montos.
- Comparación de versiones con cambios resaltados y motivo de cada modificación.
- Revisión de tono y estilo profesional; perfiles de redacción configurables.
- Checklist previo a exportación: jurisdicción, órgano, expediente, partes, legitimación, documentos, citas y anexos.
- Exportación DOCX y PDF; el documento final queda pendiente de revisión y aprobación.
## 3.5 Módulo 16 — Adversarial AI / Contraparte

Una IA que analiza el asunto desde la perspectiva contraria para poner a prueba la solidez de la estrategia.

- Construir la mejor objeción posible de la contraparte a cada argumento.
- Detectar hechos vulnerables, admisiones, contradicciones, lagunas y documentos desfavorables.
- Identificar defensas, excepciones, incidentes y objeciones que podrían plantearse, siempre como hipótesis a verificar.
- Evaluar consistencia entre pretensión, hechos, prueba y remedio solicitado.
- Generar preguntas difíciles para audiencia, negociación o preparación del cliente.
- Clasificar hallazgos por impacto, probabilidad cualitativa y grado de evidencia.
- Proponer cómo robustecer la posición sin ocultar información desfavorable.
## 3.6 Módulo 17 — Legal Strategy Simulator (nuevo)

- Comparar rutas estratégicas: negociar, intimar, demandar, contestar, recurrir, conciliar o desistir, según corresponda.
- Modelar escenarios optimista, base y adverso, con supuestos explícitos.
- Mostrar costos, tiempo estimado, exposición económica, necesidades probatorias y riesgos.
- Permitir modificar variables y observar cómo cambian los escenarios.
- Registrar decisión final, responsable, fundamento y resultado posterior en Decision Intelligence.
- No mostrar porcentajes de éxito como hechos si no existe una base estadística validada; preferir rangos cualitativos y advertencias.
## 3.7 Módulo 18 — Conflict of Interest Shield (nuevo)

- Comprobación de potenciales conflictos al ingresar cliente, contraparte, beneficiario final, empresa vinculada, socio, testigo o profesional.
- Coincidencias exactas y aproximadas; alias, nombres comerciales, variantes ortográficas e identificadores internos.
- Alertas privadas y restringidas a usuarios autorizados.
- Flujo de revisión por socio o responsable de ética; decisión documentada: falso positivo, permitido con medidas, derivación o rechazo.
- Separación de datos sensibles: no revelar a un usuario no autorizado la identidad o asunto que origina una alerta.
## 3.8 Módulo 19 — Client Intelligence Portal (nuevo)

- Portal seguro para que cada cliente vea únicamente sus asuntos y documentos autorizados.
- Estado simplificado del asunto, próximos hitos, tareas que debe aportar y reuniones.
- Intercambio de archivos con permisos, vencimiento de enlaces y registro de descarga.
- Mensajes y solicitudes al estudio, sin sustituir canales procesales oficiales.
- Estado de presupuestos, honorarios, pagos y recibos habilitados para el cliente.
- Consentimientos, autorizaciones y registro de comunicaciones.
- Accesibilidad móvil y lenguaje claro; no mostrar notas internas ni estrategia confidencial.
## 3.9 Módulo 20 — Legal Compliance & Privacy Center (nuevo)

- Inventario de datos personales tratados, finalidad, base legal, responsable, destinatarios y plazo de conservación.
- Registro de consentimientos y revocaciones cuando el consentimiento sea la base aplicable.
- Gestión de solicitudes de acceso, rectificación, supresión, oposición y portabilidad, según corresponda.
- Evaluación de riesgos de privacidad y controles por tipo de dato.
- Políticas de retención, bloqueo, anonimización y eliminación segura.
- Registro de incidentes de seguridad, respuesta, responsables y evidencias.
- Contratos y evaluación de proveedores que procesen información del estudio.
- Panel de cumplimiento con tareas, vencimientos, evidencia y responsables.
## 3.10 Módulo 21 — Firm Operations & Team Workbench (nuevo)

- Roles: socio administrador, abogado, procurador, asistente, finanzas, recepción, auditor y cliente externo.
- Asignación de asuntos, tareas, revisiones, aprobaciones y suplencias.
- Workflows configurables por tipo de asunto y materia.
- Control de carga laboral, capacidad, cuellos de botella y asuntos sin responsable.
- Biblioteca de procedimientos internos y checklists.
- Registro de actividad y auditoría por usuario.
## 3.11 Módulo 22 — Paraguay Legal Business Desk (nuevo)

- Calculadora asistida de honorarios y gastos con referencia a la Ley 1376/88, parámetros editables y advertencia de que la determinación requiere análisis del caso y normativa aplicable.
- Presupuestos por etapas, hitos, modalidad fija, por hora o combinada.
- Control de cuentas por cobrar, recordatorios, acuerdos de pago y conciliación manual/importada.
- Rentabilidad por asunto, cliente, materia, abogado y tipo de servicio.
- Indicadores de concentración de ingresos y dependencia de clientes.
- Proyección de caja y escenarios de cobranza.
- Plantillas de propuesta comercial y carta de encargo.
## 3.12 Módulo 23 — Voice & Field Assistant (nuevo)

- Dictado manos libres de notas, tareas y eventos.
- Transcripción de reuniones y audiencias cuando la grabación esté permitida y exista autorización necesaria.
- Comandos de voz para consultar agenda, crear recordatorios y buscar asuntos.
- Resumen posterior con tareas sugeridas, nunca ejecutadas externamente sin confirmación.
- Modo móvil de captura rápida, incluso con conectividad limitada; sincronización segura al recuperar conexión.
## 3.13 Módulo 24 — Legal Intelligence & Regulatory Radar (nuevo)

- Monitoreo de nuevas leyes, modificaciones, derogaciones, decretos, acordadas, resoluciones y criterios relevantes.
- Fuentes oficiales priorizadas: BACN, Poder Judicial, CSJ y organismos competentes según materia.
- Comparación de versiones normativas y visualización de texto modificado.
- Alertas por materias, clientes, contratos, sectores o asuntos afectados.
- Informe de impacto: qué cambió, desde cuándo, a quién podría afectar y qué revisar.
- Cada alerta debe conservar URL oficial, fecha de consulta y versión de la fuente.
Este módulo complementa la inteligencia jurídica del ecosistema; no reemplaza una base normativa validada ni la revisión profesional.

## 3.14 Módulo 25 — Practice Growth & Reputation

- Seguimiento de fuentes de nuevos clientes, consultas, referidos y campañas.
- Indicadores de satisfacción y tiempos de respuesta, con encuestas voluntarias.
- Seguimiento de propuestas, tasa de conversión y motivos de pérdida.
- Biblioteca de contenidos y publicaciones profesionales aprobadas.
- Recordatorios de renovación de poderes, contratos de servicios y relaciones comerciales.
- Panel de crecimiento sin incentivos a prácticas contrarias a la ética profesional.
# 4. AI PARTNER — EL CEREBRO OPERATIVO DE BLACK & COPPER

## 4.1 Concepto

AI Partner no debe ser otro chatbot dentro del menú. Debe funcionar como una capa inteligente que comprende el contexto autorizado del usuario y coordina módulos, detecta riesgos, prepara trabajo y explica por qué recomienda una acción.

## 4.2 Modos de trabajo

| Modo | Qué hace | Límite |
| --- | --- | --- |
| Executive Briefing | Resume el día, prioridades, riesgos y decisiones pendientes. | No altera registros sin autorización. |
| Matter Intelligence | Analiza un asunto con documentos, hechos, plazos y estrategia. | Separa hechos acreditados de hipótesis. |
| Legal Research | Busca y sintetiza normas y jurisprudencia con fuentes verificables. | No inventa citas; declara lagunas. |
| Drafting Copilot | Prepara y revisa borradores. | No presenta ni firma documentos. |
| Adversarial Review | Examina la posición desde la contraparte. | No sustituye la evaluación del abogado. |
| Financial Copilot | Analiza honorarios, caja, tiempo y rentabilidad. | No realiza movimientos bancarios. |
| Meeting Copilot | Prepara reuniones y extrae acuerdos y tareas. | Respeta consentimiento y privacidad. |
| Compliance Copilot | Revisa controles, datos y obligaciones. | No certifica cumplimiento automáticamente. |

## 4.3 Capacidades esenciales

- Memoria profesional privada por usuario y memoria institucional compartida solo cuando el administrador lo habilite.
- Recuperación aumentada (RAG) sobre documentos y fuentes autorizadas, con permisos aplicados antes de recuperar contenido.
- Respuestas con citas internas a documento, página, párrafo o fuente externa.
- Detección de contexto insuficiente y preguntas aclaratorias antes de emitir una conclusión.
- Explicación de incertidumbre, supuestos, vigencia de fuente y fecha de consulta.
- Acciones sugeridas en forma de borrador: crear tarea, preparar correo, proponer plazo, generar escrito o abrir War Room.
- Confirmación explícita para acciones externas, cambios masivos, eliminación, presentación, envío o pagos.
- Registro de prompt, fuentes utilizadas, versión del modelo, resultado, aprobador y acción final, con controles de privacidad.
## 4.4 Arquitectura multiagente propuesta

| Agente | Responsabilidad | Herramientas permitidas |
| --- | --- | --- |
| Orchestrator | Entiende la solicitud y deriva al agente correcto. | Lectura de metadatos y enrutamiento. |
| Legal Research Agent | Investigación normativa y jurisprudencial. | Fuentes oficiales, repositorio jurídico. |
| Matter Analyst | Análisis de expediente y hechos. | Documentos autorizados, Evidence Lab. |
| Deadline Agent | Detección y cálculo preliminar de plazos. | Calendario, reglas versionadas, alertas. |
| Drafting Agent | Borradores y revisión. | Plantillas y fuentes verificadas. |
| Adversarial Agent | Prueba de resistencia de estrategia. | Matriz de hechos y documentos. |
| Finance Agent | Honorarios, tiempo y caja. | Financial Desk y Billable Time. |
| Knowledge Agent | Recupera experiencia profesional. | Vault y decisiones autorizadas. |
| Privacy Guard | Aplica permisos y minimización. | Políticas, etiquetas y auditoría. |
| Quality Gate | Controla citas, consistencia y riesgos. | Validadores y checklist. |

## 4.5 Formato obligatorio de respuesta jurídica de IA

1. Conclusión preliminar, claramente identificada como orientativa.
1. Hechos proporcionados y hechos documentados, separados.
1. Cuestiones jurídicas identificadas.
1. Normas y jurisprudencia citadas con fuente verificable y vigencia comprobada.
1. Aplicación al caso y razonamiento.
1. Argumentos favorables y desfavorables.
1. Riesgos, incertidumbres y datos faltantes.
1. Próximos pasos sugeridos.
1. Advertencia de revisión y aprobación por el abogado responsable.
## 4.6 Evaluación de calidad de IA

- Pruebas de citas inexistentes, artículos incorrectos y jurisprudencia inventada.
- Pruebas de recuperación de datos entre tenants: deben resultar siempre negativas.
- Pruebas de prompt injection en documentos, correos y archivos externos.
- Pruebas de extracción OCR con páginas ilegibles o incompletas.
- Pruebas de fechas, montos, nombres y números de expediente.
- Evaluación humana periódica por materia y tipo de tarea.
- Medición de tasa de citas verificables, errores críticos, abstenciones correctas y utilidad del borrador.
# 5. DIFERENCIALES ESTRATÉGICOS PARA PARAGUAY

## 5.1 La propuesta de valor real

No competir solamente por quién tiene el mejor chat jurídico. BLACK & COPPER debe competir por quién permite al abogado controlar mejor su práctica completa, detectar riesgos antes, trabajar con evidencia ordenada, convertir conocimiento en decisiones y administrar la rentabilidad del estudio.

## 5.2 Diferenciales integrados

- Del expediente a la operación: cada actuación puede generar un resumen, riesgo, plazo por verificar, tarea, responsable y actualización del War Room.
- De la prueba a la estrategia: la matriz de evidencia alimenta la revisión adversarial y el simulador de escenarios.
- De la experiencia a la mejora: las decisiones y resultados alimentan el Second Brain, con datos privados y sin extrapolaciones engañosas.
- Del trabajo al negocio: horas, costos, honorarios, propuestas y cobranza conectados por cliente y asunto.
- Del estudio al cliente: portal limitado y seguro que reduce consultas repetitivas y mejora transparencia.
- Del cambio normativo a la acción: alertas de normas conectadas a asuntos, contratos y checklists relevantes.
- De la IA al control: cada recomendación tiene fuente, nivel de confianza cualitativo, responsable y registro.
## 5.3 Qué no se debe prometer

- No afirmar que ninguna otra LegalTech paraguaya tiene una función sin una auditoría de mercado exhaustiva y fechada.
- No prometer acceso universal o en tiempo real a todos los expedientes judiciales.
- No garantizar resultados judiciales ni porcentajes de éxito sin datos representativos y metodología validada.
- No afirmar cumplimiento legal automático por instalar el módulo de Compliance.
- No presentar una estimación de plazo, honorario o riesgo como determinación oficial.
# 6. FLUJOS DE TRABAJO DE EXTREMO A EXTREMO

## 6.1 Alta de un cliente y control de conflictos

1. Crear prospecto en CRM/Revenue Engine.
1. Ejecutar Conflict of Interest Shield sobre nombres y vinculados autorizados.
1. Registrar resultado y revisión humana cuando exista coincidencia.
1. Crear ficha de cliente y carta de encargo.
1. Capturar consentimiento, información de privacidad y permisos.
1. Abrir asunto, asignar equipo y crear carpeta documental.
1. Activar portal del cliente si corresponde.
## 6.2 Apertura de un asunto judicial

1. Registrar circunscripción, órgano, fuero, expediente, partes y rol.
1. Adjuntar documentación inicial y verificar legibilidad.
1. Crear War Room con objetivo, riesgos, fortalezas y estrategia preliminar.
1. Evidence Lab extrae hechos, fechas y fuentes.
1. Deadline Guardian propone hitos y solicita validación del abogado.
1. Litigation Radar se configura solo si existe acceso oficial autorizado.
1. AI Partner prepara briefing y lista de tareas.
1. El responsable aprueba el plan y asigna actividades.
## 6.3 Recepción de una notificación

1. Capturar la notificación por integración autorizada o carga manual.
1. Conservar el documento original y metadatos.
1. Extraer fecha, tipo de actuación, órgano y referencias.
1. Identificar posibles plazos, mostrar regla y fuente aplicable.
1. Solicitar validación humana del cómputo.
1. Crear alertas escalonadas, responsable y tarea.
1. Preparar borrador de respuesta si se solicita.
1. Registrar aprobación, ejecución y evidencia.
## 6.4 Preparación de escrito

1. Seleccionar asunto y tipo de escrito.
1. Reunir hechos, documentos, prueba y fuentes jurídicas.
1. Generar matriz de hechos y evidencia.
1. Ejecutar Adversarial Review.
1. Generar borrador en Drafting Studio.
1. Validar nombres, fechas, montos, petitorio, citas y anexos.
1. Comparar versiones y revisión por segundo profesional si se configura.
1. Aprobar y exportar. La presentación queda fuera del sistema salvo integración oficial autorizada y confirmación expresa.
## 6.5 Reunión con cliente

1. Preparar ficha y agenda de reunión.
1. Informar y obtener autorización cuando se vaya a grabar.
1. Tomar notas o transcribir.
1. AI Partner genera resumen, acuerdos, documentos pendientes y tareas.
1. Abogado revisa y corrige.
1. Actualizar cliente, asunto, presupuesto y seguimiento.
1. Enviar al cliente solo el resumen aprobado.
## 6.6 Cierre de asunto y aprendizaje

1. Completar resultado y costos reales.
1. Comparar estrategia inicial con resultado.
1. Registrar qué funcionó y qué no.
1. Actualizar Decision Intelligence y Knowledge Vault.
1. Evaluar rentabilidad y horas.
1. Con autorización, extraer patrones agregados para mejorar playbooks internos.
1. Aplicar política de conservación, archivo o eliminación correspondiente.
# 7. SEGURIDAD, CONFIDENCIALIDAD, PRIVACIDAD Y GOBERNANZA

## 7.1 Principios técnicos mínimos

- Aislamiento estricto por usuario, estudio y tenant; políticas de acceso en base de datos.
- Cifrado en tránsito y en reposo; gestión segura de secretos y rotación de claves.
- Autenticación multifactor opcional/obligatoria según rol y riesgo.
- Control de acceso basado en roles y atributos; permisos por asunto y documento.
- Registro de auditoría inmutable o protegido contra alteraciones.
- Copias de seguridad, restauración probada y plan de continuidad.
- Enlaces de archivos privados, expirables y con permisos limitados.
- Minimización de datos enviados a proveedores de IA; configuración contractual de no entrenamiento con datos del cliente cuando esté disponible.
- Separación de entornos de desarrollo, prueba y producción.
- Pruebas periódicas de seguridad y respuesta ante incidentes.
## 7.2 Protección de datos en Paraguay

La Ley 7593/2025 de Protección de Datos Personales debe incorporarse como referencia de diseño y cumplimiento. El sistema debe contemplar finalidad, base legal, proporcionalidad, seguridad, confidencialidad, transparencia, derechos de titulares, retención y atención de solicitudes. La aplicación concreta y los plazos deben validarse con asesoría especializada y reglamentación vigente.

Referencia oficial: https://www.bacn.gov.py/leyes-paraguayas/12924/ley-n-7593-proteccion-de-datos-personales

## 7.3 Uso responsable de IA

El Poder Judicial publicó la Resolución N.º 12.677 (4 de marzo de 2026), que establece directrices operacionales para el uso ético, responsable, adecuado y transparente de IA por magistrados y funcionarios. BLACK & COPPER debe adoptar como mínimo controles de supervisión humana, transparencia, confidencialidad, seguridad, no discriminación y respeto al debido proceso, sin presentar estas pautas como una certificación de cumplimiento.

Referencia documental: https://www.pj.gov.py/descargas/ID1-133_resolucion_nro_12677_politica_operacional_que_establece_directrices_para_el_uso_de_sistemas_de_inteligencia_artificial_version_1.pdf

## 7.4 Acceso a sistemas judiciales

El Poder Judicial describe el Portal de Gestión Jurisdiccional y las notificaciones electrónicas. Toda integración debe respetar autenticación, roles, permisos y condiciones oficiales; no almacenar contraseñas en texto plano ni simular acciones del usuario. Si no existe API o autorización de integración, usar carga manual y enlaces oficiales.

Referencias: https://www.pj.gov.py/contenido/1577-notificaciones-electronicas/1577 y https://www.pj.gov.py/notas/20392-la-corte-suprema-lanza-campana-dirigida-a-la-ciudadania-el-expediente-judicial-electronico-es-tuyo

## 7.5 Firma electrónica y documentos

Evaluar la Ley 6822/2021 sobre servicios de confianza, documento electrónico y documentos transmisibles electrónicos para cualquier módulo que incorpore firma, sello de tiempo, integridad o intercambio documental. No equiparar una aceptación interna de la app con una firma digital legalmente válida.

## 7.6 Confidencialidad de la profesión

- El contenido de un cliente no puede usarse para entrenar modelos generales ni para mejorar otro tenant.
- Las memorias de IA deben ser consultables, corregibles y eliminables conforme a la política de retención.
- Los administradores técnicos no deben acceder al contenido jurídico salvo necesidad autorizada y registrada.
- Las alertas de conflicto no deben revelar información de asuntos a usuarios no habilitados.
- Las grabaciones deben contar con aviso, base legal y controles de acceso.
# 8. ARQUITECTURA TÉCNICA Y MODELO DE DATOS

## 8.1 Arquitectura lógica recomendada

| Capa | Componentes | Responsabilidad |
| --- | --- | --- |
| Frontend | React / Next.js, TypeScript, Tailwind, shadcn/ui | Terminal responsive, módulos, accesibilidad y estados. |
| Backend API | FastAPI o backend modular equivalente | Reglas de negocio, validaciones, permisos y orquestación. |
| Base de datos | PostgreSQL | Entidades, relaciones, auditoría y políticas de aislamiento. |
| Búsqueda semántica | pgvector + búsqueda textual | RAG sobre contenido permitido y con filtros de permisos. |
| Archivos | Almacenamiento privado tipo S3 | Documentos, versiones, OCR y metadatos. |
| IA | Proveedor/modelo intercambiable + orquestador | Agentes, extracción, síntesis y redacción. |
| Procesos asíncronos | Colas y workers | OCR, alertas, sincronización y tareas largas. |
| Notificaciones | Email, push y centro interno | Alertas configurables y escalamiento. |
| Observabilidad | Logs, métricas y trazas | Errores, latencia, costos, auditoría y calidad. |

## 8.2 Entidades de datos

| Entidad | Campos mínimos sugeridos |
| --- | --- |
| Users | id, email, nombre, estado, MFA, created_at |
| Organizations | id, nombre, plan, configuración, tenant_key |
| Memberships | user_id, organization_id, rol, permisos |
| Clients | id, organization_id, nombre, identificadores protegidos, contacto, estado |
| Matters | id, client_id, fuero, materia, expediente, órgano, estado, responsable |
| Tasks | id, titulo, descripcion, prioridad, estado, fecha_limite, user_id, matter_id |
| Followups | id, titulo, responsable, fecha_inicio, estado, cliente, matter_id |
| Meetings | id, cliente, fecha, tipo, resumen, pendientes, matter_id |
| Payments | id, cliente, concepto, monto, estado, fecha, matter_id |
| Time_entries | id, actividad, inicio, fin, duración, cliente, matter_id |
| Knowledge_notes | id, titulo, contenido, tags, propietario, permisos |
| Documents | id, matter_id, storage_key, hash, tipo, versión, confidencialidad |
| Evidence_items | id, document_id, hecho, fragmento, página, clasificación, estado |
| Deadlines | id, matter_id, evento_origen, regla, fecha_propuesta, validado_por, estado |
| Decisions | id, matter_id, alternativas, riesgo, decisión, fundamento, resultado |
| AI_runs | id, user_id, matter_id, modelo, fuentes, salida, aprobación, fecha |
| Audit_events | id, actor, acción, recurso, timestamp, resultado |
| Consents | id, titular, finalidad, versión, estado, timestamp |
| Conflict_checks | id, solicitante, coincidencias protegidas, revisor, resultado |
| Client_portal_access | id, client_id, usuario, permisos, expiración |

## 8.3 Reglas de arquitectura

- Todas las tablas con datos de organización deben incluir organization_id o una relación inequívoca de tenant.
- Aplicar Row Level Security o controles equivalentes en cada consulta; probar acceso cruzado.
- Separar documentos originales, derivados OCR, fragmentos indexados y resultados generados por IA.
- Cada fragmento vectorial debe heredar permisos y clasificación del documento fuente.
- Versionar reglas de cómputo de plazos y plantillas jurídicas.
- Guardar fecha de consulta y versión de fuente para investigación jurídica.
- Permitir exportación de datos y respaldos del estudio.
- Evitar acoplamiento a un único proveedor de IA.
## 8.4 Integraciones

- Calendarios: Google Calendar y calendarios compatibles mediante autorización del usuario.
- Correo: Gmail/SMTP mediante OAuth y permisos mínimos.
- Almacenamiento: Drive u otros repositorios si el usuario los conecta.
- Fuentes oficiales: BACN, Poder Judicial, CSJ y organismos por materia.
- Firma y sello de tiempo: proveedor habilitado y revisión jurídica previa.
- Pagos: integración local solo después de validar disponibilidad, contratos y seguridad.
- Importación/exportación DOCX, PDF, CSV y formatos comunes.
# 9. EXPERIENCIA DE USUARIO E IDENTIDAD VISUAL

## 9.1 Sistema visual preservado

| Token | Valor | Uso |
| --- | --- | --- |
| Obsidian Black | #050505 | Fondo principal. |
| Graphite Black | #0F0F0F | Tarjetas y paneles. |
| Carbon Black | #161616 | Superficies secundarias. |
| Copper Elite | #B87333 | Acento principal. |
| Burnished Copper | #D19052 | Estados activos. |
| Champagne White | #F5F5F2 | Texto principal. |
| Titanium Gray | #8B8B8B | Texto secundario. |

## 9.2 Navegación propuesta

- Overview: Executive Dashboard y Command Center.
- Work: Matters, War Rooms, Calendar, Tasks y Follow-Ups.
- Intelligence: AI Partner, Legal Research, Evidence Lab, Adversarial AI y Strategy Simulator.
- Knowledge: Knowledge Vault, Decision Intelligence y Second Brain.
- Clients: CRM, Client Meeting Hub y Client Portal.
- Business: Financial Desk, Billable Time, Revenue Engine y Practice Growth.
- Control: Deadline Guardian, Litigation Radar, Conflict Shield y Compliance Center.
- Administration: usuarios, roles, integraciones, seguridad, auditoría y facturación.
## 9.3 Reglas UX

- Sidebar fija y contraíble; header persistente con búsqueda universal y alertas.
- Workspace principal adaptable a escritorio, tablet y Android.
- Evitar scroll global excesivo; usar paneles internos con jerarquía clara.
- Cada pantalla debe responder: qué ocurre, qué requiere atención, quién es responsable y cuál es la siguiente acción.
- Estados vacíos explicativos, carga, error, sincronización y permisos denegados.
- Atajos de teclado y controles táctiles equivalentes.
- Acciones destructivas con confirmación y posibilidad de recuperación cuando sea viable.
- El cobre se reserva para información relevante, no para decoración indiscriminada.
## 9.4 Componentes

- Sidebar.tsx, Header.tsx, StatusBar.tsx.
- ExecutiveMetrics.tsx, TodayActions.tsx, WarRoomWidget.tsx.
- FinancialDesk.tsx, FollowUpEngine.tsx, SecondBrainPanel.tsx.
- GlobalSearch.tsx, AlertCenter.tsx, FocusScore.tsx.
- MatterWorkspace.tsx, EvidenceMatrix.tsx, DeadlineTimeline.tsx.
- AICommandPanel.tsx, ApprovalQueue.tsx, AuditTrail.tsx.
# 10. MVP, FASES, PRIORIDADES Y HOJA DE RUTA

## 10.1 MVP original preservado

El MVP original contempla siete módulos y mantiene su objetivo: ayudar al abogado independiente a organizar, priorizar y monetizar mejor su práctica profesional. Debe ser la primera aplicación que abre al iniciar el día y la última que cierra.

| Módulo MVP | Prioridad original | Incluido |
| --- | --- | --- |
| 1. Command Center | Crítica | Sí |
| 2. Follow-Up Engine | Crítica | Sí |
| 3. Client Meeting Hub | Alta | Sí |
| 4. Financial Desk Lite | Alta | Sí |
| 5. Billable Time | Media | Sí |
| 6. Knowledge Vault Lite | Media | Sí |
| 7. Executive Dashboard | Crítica | Sí |

## 10.2 Funciones pospuestas en el documento original

- War Room complejo — v2.
- Decision Intelligence — v2.
- Second Brain AI completo — v2.
- Mapas de relaciones — v2.
- IA predictiva — v2.
- Voice Notes con IA — v2.
- Revenue Intelligence — v2.
En esta versión se mantienen como evolución. Se recomienda adelantar componentes mínimos de seguridad, trazabilidad, permisos y protección de datos al MVP, porque no son extras opcionales.

## 10.3 Hoja de ruta recomendada

| Fase | Contenido | Resultado verificable |
| --- | --- | --- |
| Fundación | Autenticación, tenants, roles, auditoría, clientes, tareas y diseño base. | Aislamiento seguro y núcleo operativo. |
| MVP — 60 días objetivo | Command Center, Follow-Up, Meetings, Financial Lite, Billable Time, Knowledge Lite y Dashboard. | Abogado puede organizar su día y actividad. |
| V1.1 | Calendario, Deadline Guardian básico, importación documental y exportación. | Menos tareas olvidadas y mejor control. |
| V1.5 | War Room, Decision Intelligence y Second Brain con RAG privado. | Contexto acumulado y decisiones trazables. |
| V2.0 | Evidence Lab, Drafting Studio, Adversarial AI y Strategy Simulator. | Producción y análisis jurídico asistidos. |
| V2.5 | Litigation Radar con integraciones autorizadas, Compliance y Client Portal. | Operación conectada y relación segura con clientes. |
| V3.0 | Firm Workbench, Regulatory Radar, integraciones avanzadas y analítica. | Plataforma para estudios y equipos. |

## 10.4 Sprints del plan original de 60 días

- Sprint 1: Login, usuarios, dashboard, tareas y prioridades.
- Sprint 2: Follow-Ups, reuniones y notas.
- Sprint 3: Finanzas Lite y Billable Time.
- Sprint 4: Knowledge Vault, búsqueda global y métricas.
El plazo de 60 días es una meta de planificación, no una garantía. Depende del equipo, integraciones, calidad de datos, seguridad y alcance real.

# 11. MÉTRICAS, MONETIZACIÓN Y ESTRATEGIA COMERCIAL

## 11.1 Métricas de producto

- Usuarios activos diarios y semanales.
- Porcentaje de tareas críticas atendidas antes del vencimiento.
- Seguimientos vencidos por usuario y por estudio.
- Tiempo desde recepción de documento hasta clasificación y asignación.
- Porcentaje de plazos críticos validados por un profesional.
- Tiempo ahorrado en preparación documental, medido mediante muestras y no estimaciones publicitarias.
- Uso de IA por módulo, tasa de corrección y tasa de aceptación de borradores.
- Errores críticos de citas, fechas y extracción.
- Incidentes de privacidad y accesos denegados.
- Retención de usuarios y conversión de prueba a plan pago.
## 11.2 Indicadores ejecutivos

- Focus Score: pendientes vencidos, prioridades y objetivos; mostrar fórmula.
- Operational Health: carga, tareas atrasadas, asuntos sin responsable y sincronización.
- Financial Health: ingresos, cuentas por cobrar, caja proyectada y concentración.
- Client Health: consultas, propuestas, clientes activos y tiempos de respuesta.
- Knowledge Health: notas reutilizadas, argumentos validados y decisiones documentadas.
## 11.3 Modelo comercial

| Plan | Público | Capacidades sugeridas |
| --- | --- | --- |
| Solo | Abogado independiente | MVP, clientes, tareas, finanzas lite, tiempo y vault personal. |
| Professional | Litigante activo | War Room, Deadline Guardian, IA, documentos y análisis. |
| Studio | Estudios jurídicos | Multiusuario, permisos, flujos, memoria compartida y reportes. |
| Enterprise | Bancos, empresas y áreas legales | Integraciones, auditoría ampliada, políticas, API y SLA. |

Los precios deben definirse después de validar costos de IA, almacenamiento, soporte, adquisición y disposición de pago en Paraguay. Evitar ofrecer uso ilimitado de IA sin controles de costos.

## 11.4 Estrategia de lanzamiento

1. Lanzar el MVP a un grupo pequeño de abogados paraguayos.
1. Observar tareas reales y medir fricción semanalmente.
1. Validar la utilidad de Follow-Up, agenda y finanzas antes de ampliar módulos.
1. Pilotear IA con documentos anonimizados o datos autorizados.
1. Crear casos de uso demostrables con métricas reales y permiso del estudio.
1. Publicar políticas de privacidad, seguridad, límites de IA y canales de soporte.
1. Escalar a estudios después de validar aislamiento multiusuario y administración.
# 12. CRITERIOS DE ACEPTACIÓN, PRUEBAS Y RIESGOS

## 12.1 Criterios de aceptación del MVP

- Un usuario puede crear cuenta, iniciar sesión y recuperar acceso de forma segura.
- Un estudio puede invitar usuarios y asignar roles.
- Un usuario no puede leer ni modificar datos de otro tenant.
- El dashboard refleja datos reales y no valores ficticios de ejemplo.
- Las tareas admiten prioridad, estado, responsable y fecha.
- Los seguimientos alertan según reglas configuradas.
- Las reuniones generan notas editables y tareas revisables.
- Finanzas permite registrar montos, anticipos, pagos y saldos sin duplicación.
- El cronómetro conserva inicio, pausa, finalización y duración.
- Knowledge Vault permite buscar, etiquetar y controlar permisos.
- El usuario puede exportar su información básica.
- Las acciones sensibles quedan auditadas.
## 12.2 Pruebas obligatorias antes de producción

- Pruebas de aislamiento multi-tenant y escalamiento de privilegios.
- Pruebas de recuperación de copias de seguridad.
- Pruebas de carga y concurrencia.
- Pruebas de accesibilidad y Android.
- Pruebas de importación de archivos malformados y documentos escaneados.
- Pruebas de exactitud en fechas, monedas y zona horaria America/Asuncion.
- Pruebas de IA con fuentes incompletas, contradictorias y maliciosas.
- Pruebas de fuga de información por búsqueda semántica.
- Pruebas de consentimiento y revocación.
- Pruebas de auditoría, exportación y eliminación.
## 12.3 Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| Cálculo incorrecto de plazo | Fuente, regla versionada, validación humana y doble control. |
| Alucinación de IA | RAG, citas verificables, abstención y revisión profesional. |
| Fuga entre estudios | RLS, pruebas de penetración, permisos heredados y auditoría. |
| Dependencia de integración judicial | Modo manual, enlaces oficiales y sincronización transparente. |
| Costos imprevisibles de IA | Cuotas por plan, presupuestos, caché y selección de modelos. |
| Complejidad excesiva del MVP | Entregar siete módulos primero y posponer automatizaciones avanzadas. |
| Datos sensibles expuestos | Minimización, cifrado, control de acceso y respuesta a incidentes. |

# 13. PROMPT MAESTRO DE CONSTRUCCIÓN

El siguiente prompt sirve como especificación inicial para Google AI Studio o para un equipo de desarrollo. Debe ejecutarse por etapas; no se debe intentar simular integraciones externas inexistentes.

Actúa como un equipo senior integrado por arquitecto de software SaaS, diseñador UX/UI premium, especialista en seguridad, ingeniero de IA y experto en operaciones de estudios jurídicos. Construye BLACK & COPPER — LEGAL OS ELITE, una plataforma SaaS para abogados y estudios jurídicos de Paraguay.

OBJETIVO
Crear el sistema operativo integral del abogado: organizar práctica profesional, tareas, clientes, reuniones, tiempo, finanzas, conocimiento, decisiones, asuntos, evidencia y asistencia de IA. No es solo un gestor de expedientes ni un chatbot.

REGLAS INNEGOCIABLES
1. Preserva el alcance funcional descrito en este documento. No elimines módulos ni reduzcas funciones silenciosamente.
2. Implementa primero el MVP de siete módulos: Command Center, Follow-Up Engine, Client Meeting Hub, Financial Desk Lite, Billable Time, Knowledge Vault Lite y Executive Dashboard.
3. Diseña la arquitectura para incorporar los módulos posteriores sin reescribir el núcleo.
4. No inventes datos, normas, jurisprudencia, integraciones, métricas ni resultados. Usa estados vacíos y datos de demostración claramente marcados.
5. Aísla estrictamente cada estudio/tenant. Implementa roles, permisos y auditoría desde el inicio.
6. Toda salida jurídica de IA debe mostrar fuentes verificables, distinguir hechos de hipótesis y permitir abstención cuando falte información.
7. La IA nunca presenta escritos, envía comunicaciones, firma, paga, elimina masivamente ni ejecuta acciones irreversibles sin confirmación humana expresa.
8. Las fechas y plazos deben usar zona horaria America/Asuncion y reglas versionadas; los plazos procesales requieren validación profesional.
9. Integra fuentes paraguayas solo mediante accesos oficiales y autorizados. Si no existe integración, ofrece carga manual y enlace oficial.
10. Protege confidencialidad y datos personales desde el diseño; no uses datos de un cliente para entrenar modelos generales.

IDENTIDAD VISUAL
Usa una terminal ejecutiva ultra premium inspirada en Bloomberg, Palantir, Linear, Arc Browser y diseño automotriz de lujo. Paleta: #050505, #0F0F0F, #161616, cobre #B87333, cobre claro #D19052, texto #F5F5F2 y gris #8B8B8B. Inter Variable, Plus Jakarta Sans y JetBrains Mono. Sidebar fija y contraíble, header persistente, workspace organizado, status bar y navegación rápida. El cobre debe ser escaso y funcional. Responsive real para Android, tablet y escritorio. Evita scroll global excesivo.

ARQUITECTURA
Usa frontend moderno tipado, backend API modular, PostgreSQL, aislamiento por tenant, almacenamiento privado de archivos, búsqueda textual y vectorial con filtros de permisos, colas para procesos asíncronos, notificaciones y observabilidad. Mantén proveedores de IA intercambiables. No expongas claves en frontend. Define migraciones, validaciones, manejo de errores y pruebas.

MVP
A. Command Center: tareas críticas, próximos siete días, seguimientos, objetivos, prioridades y Focus Score con fórmula visible.
B. Follow-Up Engine: pendientes de clientes y terceros, responsable, antigüedad, alertas configurables y estado.
C. Client Meeting Hub: consultas, reuniones, notas, resumen editable, próximos pasos e historial.
D. Financial Desk Lite: honorarios, anticipos, pagos, saldos, gastos e indicadores básicos; no es contabilidad.
E. Billable Time: cronómetro, categorías, cliente/asunto y estadísticas.
F. Knowledge Vault Lite: ideas, argumentos, notas, lecciones, etiquetas y búsqueda.
G. Executive Dashboard: salud operativa, tareas, seguimientos, reuniones, facturación y objetivos.

EVOLUCIÓN
Prepara arquitectura para Legal War Room, Decision Intelligence, Second Brain AI, mapas de relaciones, IA predictiva responsable, Voice Notes, Revenue Engine, Deadline Guardian, Litigation Radar Paraguay, Evidence Intelligence Lab, Legal Drafting Studio, Adversarial AI, Legal Strategy Simulator, Conflict of Interest Shield, Client Intelligence Portal, Compliance & Privacy Center, Firm Operations, Paraguay Legal Business Desk, Voice & Field Assistant y Regulatory Radar.

AI PARTNER
Implementa una capa de IA con orquestador y agentes especializados. Debe recuperar solo contenido permitido, citar documento/página/fuente, registrar versión de modelo y fuentes, señalar incertidumbre, pedir contexto faltante y proponer acciones como borradores. La memoria debe ser privada por usuario o compartida solo por autorización del administrador. Implementa validadores para nombres, fechas, montos, citas y referencias.

SEGURIDAD
Autenticación segura, MFA, roles, permisos por asunto, cifrado, RLS, logs, copias de seguridad, control de sesiones, enlaces privados y expirables, retención configurable y pruebas contra prompt injection. La IA no debe poder leer documentos que el usuario no puede abrir.

ENTREGABLES DE DESARROLLO
1. Arquitectura y árbol de archivos.
2. Esquema de base de datos y migraciones.
3. Sistema de autenticación, tenants y permisos.
4. Diseño completo de navegación y componentes.
5. MVP funcional conectado a persistencia real.
6. Datos demo claramente identificados.
7. Pruebas de aislamiento y flujos críticos.
8. Documentación de instalación, variables de entorno y despliegue.
9. Lista de integraciones no disponibles o pendientes; nunca simular que funcionan.
10. Roadmap de módulos posteriores con dependencias.

FORMA DE TRABAJO
Antes de codificar, presenta arquitectura, modelo de datos y plan por sprints. Luego implementa módulo por módulo, verifica cada flujo y no rompas funcionalidades existentes al ampliar. Prioriza seguridad, consistencia de datos, experiencia móvil y utilidad diaria para abogados paraguayos.

# 14. FUENTES Y REFERENCIAS DE CONTEXTO

El documento original App 6.docx es la fuente primaria de las funcionalidades conservadas. Las siguientes fuentes públicas se consultaron para contextualizar el mercado y las particularidades paraguayas; las descripciones comerciales reflejan lo publicado por cada proveedor y no constituyen auditoría independiente.

- Poder Judicial — Notificaciones Electrónicas — Información institucional sobre notificaciones y expediente electrónico. https://www.pj.gov.py/contenido/1577-notificaciones-electronicas/1577
- Poder Judicial — Expediente Judicial Electrónico — Orientación oficial de acceso y consulta. https://www.pj.gov.py/notas/20392-la-corte-suprema-lanza-campana-dirigida-a-la-ciudadania-el-expediente-judicial-electronico-es-tuyo
- BACN — Ley 7593/2025 — Texto oficial de protección de datos personales. https://www.bacn.gov.py/leyes-paraguayas/12924/ley-n-7593-proteccion-de-datos-personales
- Poder Judicial — Resolución 12.677/2026 — Directrices operacionales de IA para el Poder Judicial. https://www.pj.gov.py/descargas/ID1-133_resolucion_nro_12677_politica_operacional_que_establece_directrices_para_el_uso_de_sistemas_de_inteligencia_artificial_version_1.pdf
- BACN — Ley 1376/88 — Arancel de honorarios de abogados y procuradores. https://www.bacn.gov.py/leyes-paraguayas/2444/arancel-de-honorarios
- Poder Judicial — Trámite Judicial Electrónico — Normas y referencias sobre tramitación electrónica. https://www.pj.gov.py/contenido/1436-tramite-judicial-electronico/1438
- AnimusLex — Oferta pública de IA y automatización jurídica en Paraguay. https://animuslex.app/
- Dikaia — Oferta pública de investigación jurisprudencial y cálculo de honorarios. https://dikaia.io/
- LegalHub / Themis — Oferta pública de investigación y herramientas para estudios y organizaciones. https://legalhub.com.py/
- LEXIUS Paraguay — Oferta pública de software jurídico con IA. https://appparaguay.lexius.io/
- Virtual Lawyer Paraguay — Oferta pública de gestión para estudios jurídicos. https://virtuallawyer.com.py/
- Leyer Paraguay — Oferta pública de IA, análisis documental y gestión de casos. https://leyer.com.py/
- COLEPA — Oferta pública de asistente legal sobre derecho paraguayo. https://colepa.com/
# CONCLUSIÓN ESTRATÉGICA

BLACK & COPPER debe construirse como una plataforma de operación e inteligencia del abogado, no como una colección de widgets. Su mayor diferencial será conectar cada asunto con su evidencia, plazos, decisiones, documentos, clientes, horas, honorarios y conocimiento acumulado; y permitir que una IA segura convierta ese contexto en acciones revisables.

La recomendación de ejecución es mantener el MVP original de siete módulos, pero incorporar desde el primer día la arquitectura de seguridad, auditoría, permisos, privacidad y trazabilidad que permitirá crecer sin comprometer la confidencialidad profesional.

Fin del Documento Maestro BLACK & COPPER — Legal OS Elite v2.0.


---

# PARTE II — ANEXO DE PRESERVACIÓN: DOCUMENTO ORIGINAL “APP 6.DOCX”
## Transcripción estructurada completa del contenido textual y de sus tablas

El siguiente anexo conserva el contenido extraído del archivo original. Se mantiene como referencia de integridad para que ninguna especificación, formulación o detalle de la fuente se pierda durante la consolidación.

# 6. BLACK & COPPER

# LEGAL OS ELITE

## The Operating System for Elite Lawyers

## Concepto General

Si las otras aplicaciones resuelven áreas específicas del ejercicio profesional:

| App | Función |

|  |  |
| --- | --- |

| Corporate Gold | Inteligencia Jurídica |

| Navy Executive | Gestión Procesal |

| Midnight Black | Contratos |

| Platinum White | CRM Jurídico |

| Royal Purple Tech | IA Generativa |

| **Black & Copper** | Sistema Operativo Integral del Abogado |

BLACK & COPPER no es otra LegalTech.

Es el centro de control desde donde el abogado dirige:

- Su práctica profesional.

- Sus decisiones.

- Su conocimiento.

- Su productividad.

- Sus finanzas.

- Su estrategia.

- Su crecimiento.

La filosofía es simple:

“No administrar expedientes. Administrar al abogado.”

# POSICIONAMIENTO

### El Bloomberg Terminal del Abogado

Mientras otras plataformas administran información jurídica, BLACK & COPPER administra el tiempo, la atención, el conocimiento y la capacidad de decisión del profesional.

# IDENTIDAD VISUAL ULTRA PREMIUM

## Concepto

### Private Banking + Bloomberg + Aston Martin + Palantir

Una interfaz que transmite:

- Poder.

- Control.

- Precisión.

- Exclusividad.

- Inteligencia.

No parece software jurídico.

Parece una terminal ejecutiva utilizada por socios de firmas globales.

## Paleta de Colores

### Obsidian Black

```css

#050505

```

Fondo principal.

### Graphite Black

```css

#0F0F0F

```

Tarjetas y paneles.

### Carbon Black

```css

#161616

```

Elementos secundarios.

### Copper Elite

```css

#B87333

```

Color principal.

### Burnished Copper

```css

#D19052

```

Estados activos.

### Champagne White

```css

#F5F5F2

```

Texto principal.

### Titanium Gray

```css

#8B8B8B

```

Texto secundario.

## Tipografía

### Principal

```text

Inter Variable

```

### Ejecutiva

```text

Plus Jakarta Sans

```

### Datos Críticos

```text

JetBrains Mono

```

Utilizada para:

- Fechas.

- Montos.

- Horas.

- Métricas.

- Identificadores.

# EXPERIENCIA DE USUARIO

## Layout Terminal Premium

Viewport fijo.

```text

|  |
| --- |

│ Header Estratégico                        │

|  |  |
| --- | --- |

│ Sidebar │                                 │

|  |  |
| --- | --- |

│         │      Workspace Principal        │

|  |  |  |  |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |

│ Status Bar Ejecutiva                      │

|  |
| --- |

```

# HEADER ESTRATÉGICO

Siempre visible.

Contiene:

## Búsqueda Universal

```text

⌘K / CTRL+K

```

Buscar:

- Clientes.

- Notas.

- Tareas.

- Estrategias.

- Pagos.

- Documentos.

- Argumentos.

## Centro de Alertas

Indicadores:

```text

3 críticas

12 pendientes

5 seguimientos

```

## Reloj Ejecutivo

```text

14:35

Martes

```

## Score del Día

```text

FOCUS SCORE

92%

```

# MÓDULO 1

# COMMAND CENTER

## Centro de Prioridades

Pantalla principal.

### Hoy

```text

9 tareas críticas

```

### Próximos 7 días

```text

18 compromisos

```

### Seguimientos

```text

24 pendientes

```

### Objetivos

```text

76% completado

```

### Widget Ejecutivo

```text

SALUD OPERATIVA

89/100

```

# MÓDULO 2

# LEGAL WAR ROOM

La funcionalidad más exclusiva.

Cada asunto importante tiene su propia sala estratégica.

## Objetivo Principal

```text

Cobro Judicial

```

## Riesgos

```text

Patrimonio insuficiente

Prescripción

Documentos incompletos

```

## Fortalezas

```text

Contrato firmado

Reconocimiento de deuda

Mensajes de confirmación

```

## Próximos Pasos

```text

Intimación

Negociación

Demanda

```

## Mapa Visual

Relación entre:

- Personas.

- Empresas.

- Testigos.

- Socios.

- Procesos.

- Oportunidades.

# MÓDULO 3

# KNOWLEDGE VAULT

La memoria profesional del abogado.

## Argumentos Jurídicos

Repositorio propio.

Ejemplos:

```text

Daño Moral

Falta de Acción

Prescripción

Nulidad

Enriquecimiento sin causa

```

## Jurisprudencia Personal

No almacena sentencias.

Almacena tu análisis.

```text

Qué resolvió.

Por qué es relevante.

Cuándo usarla.

```

## Biblioteca Estratégica

```text

Plantillas

Notas

Ideas

Doctrina propia

```

## Lecciones Aprendidas

Después de cerrar un asunto.

```text

Qué funcionó.

Qué no funcionó.

```

# MÓDULO 4

# DECISION INTELLIGENCE

Prácticamente inexistente en el mercado legal.

Registro de decisiones profesionales.

## Ejemplo

```text

¿Apelar?

```

### Alternativas

```text

Apelar

No Apelar

Negociar

```

### Riesgo

```text

Medio

```

### Decisión

```text

Negociar

```

### Resultado Posterior

Registrado automáticamente.

Con el tiempo la IA identifica patrones.

# MÓDULO 5

# CLIENT MEETING HUB

Para abogados independientes.

## Registro Instantáneo

Durante reunión.

```text

Cliente

Problema

Objetivo

Documentos

```

## Grabación de Voz

Notas rápidas.

## Transcripción Automática

## Resumen IA

Genera:

```text

Situación

Pendientes

Presupuesto sugerido

Próximo contacto

```

# MÓDULO 6

# FINANCIAL DESK

Centro financiero del abogado.

## Honorarios

```text

Pendientes

Cobrados

Parciales

Vencidos

```

## Anticipos

Control total.

## Gastos Recuperables

```text

Certificados

Escribanía

Pericias

Notificaciones

Traslados

```

## Rentabilidad por Cliente

```text

Ingresos

Horas invertidas

Resultado

```

## Flujo de Caja

Visualización ejecutiva.

# MÓDULO 7

# BILLABLE TIME

Sistema de productividad profesional.

## Cronómetro Jurídico

Actividades:

```text

Investigación

Redacción

Audiencia

Consulta

```

## Control de Tiempo

```text

Hoy

6h 34m facturables

```

## Productividad

```text

Horas productivas

Horas administrativas

```

# MÓDULO 8

# FOLLOW-UP ENGINE

Una necesidad enorme para independientes.

## Esperando Cliente

```text

Poder

Factura

Prueba

Documentación

```

## Esperando Terceros

```text

Contador

Escribano

Perito

```

## Sistema Inteligente

Si pasan:

```text

7 días

15 días

30 días

```

Genera recordatorios.

# MÓDULO 9

# REVENUE ENGINE

Motor comercial.

## Presupuestos

Generación rápida.

## Propuestas

```text

Enviada

Negociando

Aceptada

Perdida

```

## Embudo Comercial

```text

Consulta

↓

Propuesta

↓

Contratación

↓

Cliente Activo

```

## Conversión

```text

42%

```

# MÓDULO 10

# LEGAL SECOND BRAIN AI

No es un chat.

Es una IA que conoce tu historial.

## Consultas Internas

```text

¿Alguna vez manejé un caso parecido?

```

```text

¿Qué cliente es más rentable?

```

```text

¿Qué argumentos uso más?

```

```text

¿Dónde estoy perdiendo tiempo?

```

# MÓDULO 11

# EXECUTIVE DASHBOARD

La joya de la plataforma.

## Salud del Estudio

```text

94/100

```

## Facturación

```text

Gs. 48.000.000

```

## Pendientes

```text

17

```

## Seguimientos

```text

35

```

## Objetivos del Mes

```text

82%

```

## Horas Facturables

```text

124h

```

## Clientes Activos

```text

47

```

## Nuevas Oportunidades

```text

12

```

# FUNCIONES EXCLUSIVAS DE BLACK & COPPER

### Legal Life OS

Organiza la práctica diaria.

### War Rooms Estratégicos

Planificación de casos complejos.

### Knowledge Vault

Memoria jurídica acumulativa.

### Decision Intelligence

Registro histórico de decisiones.

### Financial Desk

Control financiero para independientes.

### Second Brain AI

IA entrenada sobre la experiencia propia.

### Focus & Productivity Analytics

Análisis real de productividad jurídica.

# DISEÑO ULTRA PREMIUM

Inspirado en:

- Bloomberg Terminal

- Palantir Foundry

- Porsche Design

- Aston Martin

- Linear

- Arc Browser

- BlackRock Aladdin

### Sensación Visual

“No parece una aplicación.”

Parece una plataforma que utiliza un socio director de un estudio internacional, donde cada panel, métrica y acción transmite exclusividad, control absoluto y una obsesión por la productividad del abogado moderno.

# 6. BLACK & COPPER

# LEGAL OS ELITE

## The Operating System for Elite Lawyers

## Concepto General

Si las otras aplicaciones resuelven áreas específicas del ejercicio profesional:

| App | Función |

|  |  |
| --- | --- |

| Corporate Gold | Inteligencia Jurídica |

| Navy Executive | Gestión Procesal |

| Midnight Black | Contratos |

| Platinum White | CRM Jurídico |

| Royal Purple Tech | IA Generativa |

| **Black & Copper** | Sistema Operativo Integral del Abogado |

BLACK & COPPER no es otra LegalTech.

Es el centro de control desde donde el abogado dirige:

- Su práctica profesional.

- Sus decisiones.

- Su conocimiento.

- Su productividad.

- Sus finanzas.

- Su estrategia.

- Su crecimiento.

La filosofía es simple:

“No administrar expedientes. Administrar al abogado.”

# POSICIONAMIENTO

### El Bloomberg Terminal del Abogado

Mientras otras plataformas administran información jurídica, BLACK & COPPER administra el tiempo, la atención, el conocimiento y la capacidad de decisión del profesional.

# IDENTIDAD VISUAL ULTRA PREMIUM

## Concepto

### Private Banking + Bloomberg + Aston Martin + Palantir

Una interfaz que transmite:

- Poder.

- Control.

- Precisión.

- Exclusividad.

- Inteligencia.

No parece software jurídico.

Parece una terminal ejecutiva utilizada por socios de firmas globales.

## Paleta de Colores

### Obsidian Black

```css

#050505

```

Fondo principal.

### Graphite Black

```css

#0F0F0F

```

Tarjetas y paneles.

### Carbon Black

```css

#161616

```

Elementos secundarios.

### Copper Elite

```css

#B87333

```

Color principal.

### Burnished Copper

```css

#D19052

```

Estados activos.

### Champagne White

```css

#F5F5F2

```

Texto principal.

### Titanium Gray

```css

#8B8B8B

```

Texto secundario.

## Tipografía

### Principal

```text

Inter Variable

```

### Ejecutiva

```text

Plus Jakarta Sans

```

### Datos Críticos

```text

JetBrains Mono

```

Utilizada para:

- Fechas.

- Montos.

- Horas.

- Métricas.

- Identificadores.

# EXPERIENCIA DE USUARIO

## Layout Terminal Premium

Viewport fijo.

```text

|  |
| --- |

│ Header Estratégico                        │

|  |  |
| --- | --- |

│ Sidebar │                                 │

|  |  |
| --- | --- |

│         │      Workspace Principal        │

|  |  |  |  |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |

│ Status Bar Ejecutiva                      │

|  |
| --- |

```

# HEADER ESTRATÉGICO

Siempre visible.

Contiene:

## Búsqueda Universal

```text

⌘K / CTRL+K

```

Buscar:

- Clientes.

- Notas.

- Tareas.

- Estrategias.

- Pagos.

- Documentos.

- Argumentos.

## Centro de Alertas

Indicadores:

```text

3 críticas

12 pendientes

5 seguimientos

```

## Reloj Ejecutivo

```text

14:35

Martes

```

## Score del Día

```text

FOCUS SCORE

92%

```

# MÓDULO 1

# COMMAND CENTER

## Centro de Prioridades

Pantalla principal.

### Hoy

```text

9 tareas críticas

```

### Próximos 7 días

```text

18 compromisos

```

### Seguimientos

```text

24 pendientes

```

### Objetivos

```text

76% completado

```

### Widget Ejecutivo

```text

SALUD OPERATIVA

89/100

```

# MÓDULO 2

# LEGAL WAR ROOM

La funcionalidad más exclusiva.

Cada asunto importante tiene su propia sala estratégica.

## Objetivo Principal

```text

Cobro Judicial

```

## Riesgos

```text

Patrimonio insuficiente

Prescripción

Documentos incompletos

```

## Fortalezas

```text

Contrato firmado

Reconocimiento de deuda

Mensajes de confirmación

```

## Próximos Pasos

```text

Intimación

Negociación

Demanda

```

## Mapa Visual

Relación entre:

- Personas.

- Empresas.

- Testigos.

- Socios.

- Procesos.

- Oportunidades.

# MÓDULO 3

# KNOWLEDGE VAULT

La memoria profesional del abogado.

## Argumentos Jurídicos

Repositorio propio.

Ejemplos:

```text

Daño Moral

Falta de Acción

Prescripción

Nulidad

Enriquecimiento sin causa

```

## Jurisprudencia Personal

No almacena sentencias.

Almacena tu análisis.

```text

Qué resolvió.

Por qué es relevante.

Cuándo usarla.

```

## Biblioteca Estratégica

```text

Plantillas

Notas

Ideas

Doctrina propia

```

## Lecciones Aprendidas

Después de cerrar un asunto.

```text

Qué funcionó.

Qué no funcionó.

```

# MÓDULO 4

# DECISION INTELLIGENCE

Prácticamente inexistente en el mercado legal.

Registro de decisiones profesionales.

## Ejemplo

```text

¿Apelar?

```

### Alternativas

```text

Apelar

No Apelar

Negociar

```

### Riesgo

```text

Medio

```

### Decisión

```text

Negociar

```

### Resultado Posterior

Registrado automáticamente.

Con el tiempo la IA identifica patrones.

# MÓDULO 5

# CLIENT MEETING HUB

Para abogados independientes.

## Registro Instantáneo

Durante reunión.

```text

Cliente

Problema

Objetivo

Documentos

```

## Grabación de Voz

Notas rápidas.

## Transcripción Automática

## Resumen IA

Genera:

```text

Situación

Pendientes

Presupuesto sugerido

Próximo contacto

```

# MÓDULO 6

# FINANCIAL DESK

Centro financiero del abogado.

## Honorarios

```text

Pendientes

Cobrados

Parciales

Vencidos

```

## Anticipos

Control total.

## Gastos Recuperables

```text

Certificados

Escribanía

Pericias

Notificaciones

Traslados

```

## Rentabilidad por Cliente

```text

Ingresos

Horas invertidas

Resultado

```

## Flujo de Caja

Visualización ejecutiva.

# MÓDULO 7

# BILLABLE TIME

Sistema de productividad profesional.

## Cronómetro Jurídico

Actividades:

```text

Investigación

Redacción

Audiencia

Consulta

```

## Control de Tiempo

```text

Hoy

6h 34m facturables

```

## Productividad

```text

Horas productivas

Horas administrativas

```

# MÓDULO 8

# FOLLOW-UP ENGINE

Una necesidad enorme para independientes.

## Esperando Cliente

```text

Poder

Factura

Prueba

Documentación

```

## Esperando Terceros

```text

Contador

Escribano

Perito

```

## Sistema Inteligente

Si pasan:

```text

7 días

15 días

30 días

```

Genera recordatorios.

# MÓDULO 9

# REVENUE ENGINE

Motor comercial.

## Presupuestos

Generación rápida.

## Propuestas

```text

Enviada

Negociando

Aceptada

Perdida

```

## Embudo Comercial

```text

Consulta

↓

Propuesta

↓

Contratación

↓

Cliente Activo

```

## Conversión

```text

42%

```

# MÓDULO 10

# LEGAL SECOND BRAIN AI

No es un chat.

Es una IA que conoce tu historial.

## Consultas Internas

```text

¿Alguna vez manejé un caso parecido?

```

```text

¿Qué cliente es más rentable?

```

```text

¿Qué argumentos uso más?

```

```text

¿Dónde estoy perdiendo tiempo?

```

# MÓDULO 11

# EXECUTIVE DASHBOARD

La joya de la plataforma.

## Salud del Estudio

```text

94/100

```

## Facturación

```text

Gs. 48.000.000

```

## Pendientes

```text

17

```

## Seguimientos

```text

35

```

## Objetivos del Mes

```text

82%

```

## Horas Facturables

```text

124h

```

## Clientes Activos

```text

47

```

## Nuevas Oportunidades

```text

12

```

# FUNCIONES EXCLUSIVAS DE BLACK & COPPER

### Legal Life OS

Organiza la práctica diaria.

### War Rooms Estratégicos

Planificación de casos complejos.

### Knowledge Vault

Memoria jurídica acumulativa.

### Decision Intelligence

Registro histórico de decisiones.

### Financial Desk

Control financiero para independientes.

### Second Brain AI

IA entrenada sobre la experiencia propia.

### Focus & Productivity Analytics

Análisis real de productividad jurídica.

# DISEÑO ULTRA PREMIUM

Inspirado en:

- Bloomberg Terminal

- Palantir Foundry

- Porsche Design

- Aston Martin

- Linear

- Arc Browser

- BlackRock Aladdin

### Sensación Visual

“No parece una aplicación.”

Parece una plataforma que utiliza un socio director de un estudio internacional, donde cada panel, métrica y acción transmite exclusividad, control absoluto y una obsesión por la productividad del abogado moderno.

A nivel de producto premium, no haría un dashboard tradicional. Haría algo estilo **Linear + Raycast + Bloomberg + Arc Browser**, con densidad alta de información pero visualmente elegante.

### Estructura React (Next.js + Tailwind + shadcn/ui)

```tsx

Src/

├── app/

│   └── dashboard/

│       └── page.tsx

├── components/

│   ├── layout/

│   │   ├── Sidebar.tsx

│   │   ├── Header.tsx

│   │   └── StatusBar.tsx

│   ├── dashboard/

│   │   ├── ExecutiveMetrics.tsx

│   │   ├── TodayActions.tsx

│   │   ├── WarRoomWidget.tsx

│   │   ├── FinancialDesk.tsx

│   │   ├── FollowUpEngine.tsx

│   │   └── SecondBrainPanel.tsx

│   └── ui/

└── lib/

```

# Dashboard Principal

```tsx

Export default function DashboardPage() {

Return (

<div className=”h-screen bg-[#050505] text-[#F5F5F2] flex overflow-hidden”>

<Sidebar />

<main className=”flex-1 flex flex-col”>

<Header />

<div className=”p-6 flex-1 overflow-hidden”>

<ExecutiveMetrics />

<div className=”grid grid-cols-12 gap-5 mt-5 h-[calc(100%-140px)]”>

<div className=”col-span-8 flex flex-col gap-5”>

<TodayActions />

<WarRoomWidget />

</div>

<div className=”col-span-4 flex flex-col gap-5”>

<FinancialDesk />

<FollowUpEngine />

<SecondBrainPanel />

</div>

</div>

</div>

<StatusBar />

</main>

</div>

)

}

```

# Sidebar Premium

```tsx

Import {

LayoutDashboard,

Brain,

Wallet,

Target,

Users,

Clock3

} from “lucide-react”;

Export function Sidebar() {

Return (

<aside className=”w-[280px] border-r border-[#1B1B1B] bg-black”>

<div className=”h-20 px-6 flex items-center border-b border-[#151515]”>

<div>

<h1 className=”text-lg font-semibold”>

BLACK & COPPER

</h1>

<p className=”text-xs text-[#8B8B8B]”>

Legal OS Elite

</p>

</div>

</div>

<nav className=”p-4 space-y-2”>

<MenuItem icon={LayoutDashboard} text=”Dashboard” />

<MenuItem icon={Target} text=”Command Center” />

<MenuItem icon={Brain} text=”Second Brain” />

<MenuItem icon={Wallet} text=”Financial Desk” />

<MenuItem icon={Users} text=”Clients” />

<MenuItem icon={Clock3} text=”Billable Time” />

</nav>

</aside>

)

}

Function MenuItem({ icon: Icon, text }) {

Return (

<button className=”w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#111111] transition”>

<Icon size={18} />

<span>{text}</span>

</button>

);

}

```

# Barra Superior

```tsx

Import { Search, Bell } from “lucide-react”;

Export function Header() {

Return (

<header className=”h-[72px] border-b border-[#161616] px-6 flex items-center justify-between”>

<div className=”relative w-[600px]”>

<Search

Size={16}

className=”absolute left-4 top-4 text-zinc-500”

/>

<input

Placeholder=”Buscar clientes, notas, tareas…”

className=”w-full bg-[#111111]

rounded-xl h-12 pl-12 border border-[#222]”

/>

</div>

<div className=”flex items-center gap-5”>

<div className=”text-right”>

<div className=”text-sm”>

FOCUS SCORE

</div>

<div className=”text-[#B87333] font-bold”>

92%

</div>

</div>

<Bell />

</div>

</header>

)

}

```

# Executive Metrics

```tsx

Const metrics = [

{

Title: “Focus Score”,

Value: “92%”,

Accent: true

},

{

Title: “Pendientes”,

Value: “37”

},

{

Title: “Clientes”,

Value: “42”

},

{

Title: “Facturación”,

Value: “₲48.5M”

},

{

Title: “Objetivos”,

Value: “82%”

}

]

Export function ExecutiveMetrics() {

Return (

<div className=”grid grid-cols-5 gap-5”>

{metrics.map(metric => (

<div

Key={metric.title}

className=”

bg-[#0F0F0F]

border

border-[#1F1F1F]

rounded-2xl

p-5”

>

<p className=”text-[#8B8B8B] text-sm”>

{metric.title}

</p>

<h2

className={`text-3xl mt-2 font-bold ${

metric.accent

¿ “text-[#B87333]”

: “”

}`}

>

{metric.value}

</h2>

</div>

))}

</div>

);

}

```

# Today Actions

```tsx

Export function TodayActions() {

Return (

<section className=”

Bg-[#0F0F0F]

Rounded-2xl

Border border-[#1F1F1F]

p-6”>

<h2 className=”text-lg font-semibold mb-5”>

Today’s Priorities

</h2>

<div className=”space-y-3”>

<Task

Title=”Llamar a Juan Pérez”

Priority=”Alta”

/>

<Task

Title=”Enviar propuesta comercial”

Priority=”Alta”

/>

<Task

Title=”Preparar audiencia”

Priority=”Media”

/>

</div>

</section>

)

}

```

# Financial Desk

```tsx

Export function FinancialDesk() {

Return (

<section className=”

Bg-[#0F0F0F]

Rounded-2xl

Border border-[#1F1F1F]

p-6”>

<h3 className=”font-semibold”>

Financial Desk

</h3>

<div className=”mt-5”>

<Value

Label=”Facturación”

Value=”₲48.500.000”

/>

<Value

Label=”Pendiente”

Value=”₲12.000.000”

/>

<Value

Label=”Cobros Próximos”

Value=”₲7.500.000”

/>

</div>

</section>

)

}

```

# War Room Widget

Este sería el elemento visual más impresionante.

```tsx

Export function WarRoomWidget() {

Return (

<section

className=”

flex-1

bg-[#0F0F0F]

rounded-2xl

border border-[#1F1F1F]

p-6”

>

<div className=”flex justify-between”>

<div>

<p className=”text-[#8B8B8B]”>

WAR ROOM

</p>

<h2 className=”text-xl font-bold mt-2”>

Cobro Ejecutivo

Banco Atlas

</h2>

</div>

<span

className=”

px-3 py-1

rounded-full

bg-[#2B180C]

text-[#D19052]”

>

Riesgo Medio

</span>

</div>

<div className=”grid grid-cols-3 gap-5 mt-8”>

<Card title=”Objetivo”>

Recuperar crédito

</Card>

<Card title=”Próximo Paso”>

Intimación

</Card>

<Card title=”Probabilidad”>

84%

</Card>

</div>

</section>

);

}

```

# Estilo Premium Global

```css

:root {

--bg: #050505;

--card: #0f0f0f;

--copper: #b87333;

--copper-light: #d19052;

--text: #f5f5f2;

--muted: #8b8b8b;

}

```

Extras para dar sensación ultra premium:

```css

.card {

Backdrop-filter: blur(20px);

}

.card:hover {

Transform: translateY(-2px);

Transition: all .25s ease;

}

.copper-glow {

Box-shadow:

0 0 30px rgba(184,115,51,.15);

}

```

### Diferencial visual clave

En lugar de un dashboard jurídico tradicional con muchos colores, usaría:

- 90% negro profundo.

- 8% grises premium.

- 2% cobre reservado exclusivamente para:

- métricas importantes,

- alertas,

- focus score,

- facturación,

- botones CTA.

Eso hace que cuando aparezca el cobre, el usuario perciba inmediatamente que está viendo algo valioso o crítico, reforzando la sensación de plataforma ultra premium.

Para que **BLACK & COPPER** no compita con Navy Executive (expedientes), Platinum White (CRM) ni Royal Purple (IA), el MVP debe enfocarse en resolver un único problema:

**”Ayudar al abogado independiente a organizar, priorizar y monetizar mejor su práctica profesional.”**

Eso permite lanzar rápido, validar mercado y generar usuarios activos diarios.

# BLACK & COPPER v1.0 MVP

## Legal Operating System

### Objetivo del MVP

Convertirse en la primera aplicación que abre el abogado al iniciar su día y la última que cierra al terminarlo.

# MÓDULO 1

# COMMAND CENTER

### Prioridad: CRÍTICA

### Incluido en MVP ✅

Es el corazón del producto.

## Funciones

### Dashboard Diario

Visualiza:

```text

Tareas críticas

Seguimientos pendientes

Reuniones del día

Objetivos semanales

```

### Bandeja de Prioridades

Estados:

```text

Crítico

Importante

Delegado

En espera

```

### Focus Score

Indicador automático.

```text

82/100

```

Calculado según:

- Pendientes vencidos.

- Tareas críticas.

- Objetivos completados.

### Modelo de Datos

```sql

Tasks

```

```text

Id

Titulo

Descripcion

Prioridad

Estado

Fecha_limite

Usuario_id

```

# MÓDULO 2

# FOLLOW-UP ENGINE

### Prioridad: CRÍTICA

### Incluido en MVP ✅

Uno de los mayores problemas de abogados independientes.

## Funciones

Registrar:

```text

Esperando cliente

Esperando contador

Esperando escribano

Esperando proveedor

```

### Alertas Inteligentes

Ejemplo:

```text

Hace 15 días que espera

Poder firmado

```

### Vista Rápida

```text

Cliente

Pendiente

Tiempo de espera

```

### Modelo

```sql

Followups

```

```text

Id

Titulo

Responsable

Fecha_inicio

Estado

Cliente

```

# MÓDULO 3

# CLIENT MEETING HUB

### Prioridad: ALTA

### Incluido en MVP ✅

## Registro de Consultas

Cada reunión genera automáticamente:

```text

Resumen

Próximos pasos

Notas

```

## Historial

```text

Primera consulta

Reunión estratégica

Seguimiento

```

## Quick Notes

Notas rápidas tipo:

```text

Ctrl + N

```

Para registrar ideas.

### Modelo

```sql

Meetings

```

```text

Id

Cliente

Fecha

Tipo

Resumen

Pendientes

```

# MÓDULO 4

# FINANCIAL DESK LITE

### Prioridad: ALTA

### Incluido en MVP ✅

No contabilidad.

Solo control financiero simple.

## Honorarios

```text

Pendiente

Cobrado

Parcial

```

## Anticipos

```text

Total acordado

Anticipo recibido

Saldo pendiente

```

## Dashboard Financiero

```text

Ingresos del mes

Cobros pendientes

Saldo estimado

```

### Modelo

```sql

Payments

```

```text

Id

Cliente

Concepto

Monto

Estado

Fecha

```

# MÓDULO 5

# BILLABLE TIME

### Prioridad: MEDIA

### Incluido en MVP ✅

## Cronómetro Jurídico

Botón:

```text

Iniciar

Pausar

Finalizar

```

Categorías:

```text

Redacción

Investigación

Audiencia

Consulta

Administración

```

## Estadísticas

```text

Horas productivas

Horas administrativas

Horas facturables

```

### Modelo

```sql

Time_entries

```

```text

Id

Actividad

Inicio

Fin

Duracion

Cliente

```

# MÓDULO 6

# KNOWLEDGE VAULT LITE

### Prioridad: MEDIA

### Incluido en MVP ✅

Versión simplificada.

## Guardar

```text

Ideas

Argumentos

Notas

Lecciones aprendidas

```

## Etiquetas

```text

Civil

Laboral

Penal

Corporativo

```

## Búsqueda rápida

Ctrl + K.

### Modelo

```sql

Knowledge_notes

```

```text

Id

Titulo

Contenido

Tags

```

# MÓDULO 7

# EXECUTIVE DASHBOARD

### Prioridad: CRÍTICA

### Incluido en MVP ✅

Todo el producto gira en torno a esta pantalla.

## Widgets Principales

### Focus Score

```text

92%

```

### Tareas

```text

24

```

### Seguimientos

```text

8

```

### Reuniones

```text

3 hoy

```

### Facturación

```text

₲ 12.500.000

```

### Objetivos

```text

74%

```

# FUNCIONALIDADES POSPUESTAS (v2)

Estas NO deben estar en el MVP.

## War Room

Complejo para la primera versión.

❌ v2

## Decision Intelligence

❌ v2

## Second Brain AI

❌ v2

## Mapas de Relaciones

❌ v2

## IA Predictiva

❌ v2

## Voice Notes con IA

❌ v2

## Revenue Intelligence

❌ v2

# MVP EN 60 DÍAS

## Sprint 1

- Login

- Usuarios

- Dashboard

- Tareas

- Prioridades

## Sprint 2

- Follow-Ups

- Reuniones

- Notas

## Sprint 3

- Finanzas Lite

- Billable Time

## Sprint 4

- Knowledge Vault

- Búsqueda Global

- Métricas

# Resultado Final del MVP

La primera versión de BLACK & COPPER tendría únicamente **7 módulos**, pero resolvería tres dolores enormes del abogado independiente:

✅ Saber qué hacer hoy.

✅ No olvidar seguimientos importantes.

✅ Tener visibilidad de ingresos, tiempo y productividad.

Eso la convierte en una aplicación complementaria perfecta al resto de tu ecosistema, sin superponerse con Expedientes, CRM, Contratos o IA Jurídica.
