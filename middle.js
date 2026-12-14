(() => {
  const schedule = document.querySelector("[data-review-schedule]");
  if (!schedule) return;

  const details = {
    "fase-documentacion": [
      ["Ficha del evento", "Datos generales y formato previsto", "Evento", "Organización", "Entrada"],
      ["Plano base", "Versión vigente del recinto", "Recinto", "Recinto", "Planos"],
      ["Fichas de stands", "Dimensiones y sistemas de montaje", "Stands", "Expositores", "Fichas"],
      ["Documentos de estructuras", "Elementos temporales y puntos de montaje", "Montaje", "Producción", "Fichas"],
      ["Referencias del recinto", "Condiciones aplicables al espacio", "Recinto", "Revisión técnica", "Contraste"],
      ["Información pendiente", "Documentos que faltan para continuar la revisión", "Seguimiento", "Organización", "Registro"],
    ],
    "fase-planos": [
      ["Distribución general", "Encaje entre zonas y actividades previstas", "Planos", "Organización", "Recinto"],
      ["Ubicación de stands", "Posición y dimensiones sobre el plano", "Stands", "Expositores", "Planos"],
      ["Pasillos", "Continuidad entre los distintos sectores", "Circulación", "Recinto", "Recorridos"],
      ["Entradas y salidas", "Conexiones entre la feria y el recinto", "Accesos", "Recinto", "Recorridos"],
      ["Zonas de servicio", "Áreas de apoyo y pasos reservados", "Operativa", "Producción", "Planos"],
      ["Observaciones al plano", "Puntos para contrastar con el equipo de montaje", "Registro", "Revisión técnica", "Revisión"],
    ],
    "fase-montaje": [
      ["Implantación de stands", "Correspondencia entre ubicación y plano", "Stands", "Montaje", "En campo"],
      ["Estructuras temporales", "Elementos visibles y documentación asociada", "Estructuras", "Producción", "En campo"],
      ["Escenarios", "Comprobación de configuración y accesos", "Escena", "Producción", "En campo"],
      ["Elementos suspendidos", "Ubicación de equipos y estructuras de soporte", "Montaje", "Producción", "En campo"],
      ["Cambios en obra", "Diferencias respecto a la información revisada", "Contraste", "Revisión técnica", "Registro"],
      ["Puntos abiertos", "Observaciones para el equipo de montaje", "Seguimiento", "Montaje", "Revisión"],
    ],
    "fase-visita": [
      ["Recorrido inicial", "Zonas de revisión y secuencia de visita", "Recorrido", "Recinto", "En campo"],
      ["Pasos y accesos", "Implantación de recorridos sobre el terreno", "Accesos", "Recinto", "En campo"],
      ["Zonas de público", "Configuración visible según el uso previsto", "Recorrido", "Organización", "En campo"],
      ["Zonas de montaje", "Elementos previstos y estado visible", "Montaje", "Producción", "En campo"],
      ["Evidencias", "Registro de los puntos observados", "Registro", "Revisión técnica", "Visita"],
      ["Contraste final", "Revisión de los cambios comunicados", "Seguimiento", "Organización", "Visita"],
    ],
    "fase-informe": [
      ["Objeto de la revisión", "Alcance y documentación de partida", "Informe", "Revisión técnica", "Alcance"],
      ["Aspectos revisados", "Zonas y elementos incluidos en el recorrido", "Registro", "Recinto", "Informe"],
      ["Observaciones", "Puntos identificados durante la revisión", "Hallazgos", "Revisión técnica", "Informe"],
      ["Evidencias asociadas", "Referencias que permiten localizar cada observación", "Registro", "Revisión técnica", "Anexo"],
      ["Acciones de seguimiento", "Puntos por contrastar con cada equipo", "Seguimiento", "Producción", "Revisión"],
      ["Entrega al equipo", "Comunicación de resultados a la organización", "Entrega", "Organización", "Informe"],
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
