(() => {
  const schedule = document.querySelector("[data-review-schedule]");
  if (!schedule) return;

  const details = {
    "fase-consultoria": [
      ["Planteamiento", "Necesidades, límites y criterios de partida", "Inicio", "Proyecto", "Alcance"],
      ["Información de partida", "Planos, requisitos y decisiones ya tomadas", "Documentos", "Proyecto", "Contexto"],
      ["Condicionantes", "Espacios disponibles, requisitos técnicos y normativa aplicable", "Análisis", "Equipo técnico", "Criterios"],
      ["Alternativas", "Comparación de opciones de diseño o montaje", "Consultoría", "Equipo técnico", "Opciones"],
      ["Interlocutores", "Responsables y decisiones a coordinar", "Gestión", "Proyecto", "Acuerdos"],
      ["Hoja de ruta", "Prioridades, fases y puntos pendientes", "Planificación", "Proyecto", "Acciones"],
    ],
    "fase-revision": [
      ["Planos y detalles", "Correspondencia entre distribución, cotas y usos", "Planos", "Equipo técnico", "Contraste"],
      ["Implantación de stands", "Dimensiones, accesos y documentación de montaje", "Stands", "Montaje", "Implantación"],
      ["Estructuras y cálculos", "Configuración estructural y documentación de cálculo", "Estructuras", "Equipo técnico", "Contraste"],
      ["Rigging", "Elementos suspendidos y puntos de anclaje previstos", "Rigging", "Montaje", "Planos"],
      ["Evacuación y aforo", "Planes de seguridad y evacuación, recorridos, salidas y criterios de ocupación", "Seguridad", "Equipo técnico", "Consulta"],
      ["Normativa y observaciones", "Revisión de la normativa aplicable y puntos a aclarar", "Registro", "Proyecto", "Acciones"],
    ],
    "fase-documentacion": [
      ["Planos base", "Referencias y geometría del espacio", "Planos", "Diseño", "Entrada"],
      ["Delineación", "Desarrollo y actualización de planos técnicos", "Delineación", "Diseño", "Planos"],
      ["Detalles constructivos", "Secciones, encuentros y referencias para el montaje", "Detalles", "Equipo técnico", "Planos"],
      ["Documentos asociados", "Relación entre planos, cálculos y fichas", "Fichas", "Equipo técnico", "Contraste"],
      ["Control de versiones", "Registro de cambios y entregas", "Registro", "Proyecto", "Versiones"],
      ["Documentación de entrega", "Planos y archivos preparados para su uso", "Entrega", "Proyecto", "Archivos"],
    ],
    "fase-ejecucion": [
      ["Plan de trabajo", "Tareas, hitos y dependencias", "Planificación", "Proyecto", "Hitos"],
      ["Coordinación en campo", "Secuencia de ejecución y comunicación entre equipos", "Coordinación", "Montaje", "En campo"],
      ["Visitas técnicas", "Contraste de lo instalado con los planos", "Visita", "Equipo técnico", "Contraste"],
      ["Cambios en ejecución", "Ajustes y consultas a los responsables", "Cambios", "Proyecto", "Registro"],
      ["Puntos abiertos", "Asignación y seguimiento de temas pendientes", "Seguimiento", "Proyecto", "Acciones"],
      ["Cierre del trabajo", "Documentación final y traspaso al equipo", "Cierre", "Proyecto", "Entrega"],
    ],
    "fase-equipos": [
      ["Punto de partida", "Responsabilidades, carga y dinámica de trabajo", "Inicio", "Equipo", "Contexto"],
      ["Mentoring", "Sesiones sobre decisiones y situaciones del día a día", "Mentoring", "Equipo", "Sesiones"],
      ["Organización del trabajo", "Reparto de funciones y prioridades", "Gestión", "Responsables", "Funciones"],
      ["Comunicación interna", "Acuerdos de trabajo y coordinación entre perfiles", "Coordinación", "Equipo", "Acuerdos"],
      ["Herramientas de equipo", "Rutinas y registros ajustados a su actividad", "Método", "Equipo", "Prácticas"],
      ["Seguimiento", "Revisión de acuerdos y ajustes necesarios", "Seguimiento", "Responsables", "Acciones"],
    ],
  };

  const tablist = schedule.querySelector("[role=tablist]");
  const tabs = [...tablist.querySelectorAll("[role=tab]")];
  const panel = schedule.querySelector(".middle-panel");
  const rows = panel.querySelector(".middle-rows");
  const summary = [...rows.children];
  const rowTemplate = summary[0].cloneNode(true);

  function makeRow([title, description, tag, role, point], index, entries) {
    const row = rowTemplate.cloneNode(true);
    const step = row.querySelector(".middle-row__step");
    step.firstChild.textContent = `${String(index + 1).padStart(2, "0")} `;
    step.lastElementChild.textContent = `— ${String(entries.length).padStart(2, "0")}`;
    row.querySelector("h3").textContent = title;
    row.querySelector(".middle-row__detail").textContent = description;
    row.querySelector(".middle-row__tag").textContent = tag;
    row.querySelector(".middle-row__role").textContent = role;
    row.querySelector(".middle-row__point").textContent = point;
    return row;
  }

  function selectTab(selected) {
    tabs.forEach(tab => {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", selected.id);
    const entries = details[selected.id];
    rows.replaceChildren(...(entries ? entries.map(makeRow) : summary));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", event => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      const next = tabs[destinations[event.key]];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });
  });

  panel.setAttribute("role", "tabpanel");
  panel.tabIndex = 0;
  selectTab(tabs[0]);
  tablist.hidden = false;
})();
