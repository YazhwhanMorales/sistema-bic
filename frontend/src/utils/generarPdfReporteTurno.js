import { jsPDF } from "jspdf";

export const generarPdfReporteTurno = (reporte) => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
  });

  // Encabezado institucional
  doc.setFillColor(25, 118, 210);
  doc.rect(14, 14, 188, 14, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("EMPRESA BIC - REPORTE DE PRODUCCIÓN POR TURNO", 108, 23, {
    align: "center",
  });

  // Datos del Operador
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(10);
  const fechaTexto = new Date(reporte.fechaReporte).toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  doc.setFont("helvetica", "bold");
  doc.text("Operador:", 14, 36);
  doc.setFont("helvetica", "normal");
  doc.text(`${reporte.operador} (#${reporte.numEmpleado})`, 36, 36);

  doc.setFont("helvetica", "bold");
  doc.text("Turno:", 130, 36);
  doc.setFont("helvetica", "normal");
  doc.text(`${reporte.turno}`, 145, 36);

  doc.setFont("helvetica", "bold");
  doc.text("Fecha de emisión:", 14, 43);
  doc.setFont("helvetica", "normal");
  doc.text(fechaTexto, 48, 43);

  doc.setFont("helvetica", "bold");
  doc.text("Total etiquetas impresas:", 130, 43);
  doc.setFont("helvetica", "normal");
  doc.text(`${reporte.totalEtiquetasImpresas}`, 178, 43);

  doc.setLineWidth(0.4);
  doc.line(14, 48, 202, 48);

  // Sección 1: Resumen de Pedidos Trabajados
  let y = 56;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("1. Pedidos Trabajados en el Turno", 14, y);
  y += 6;

  // Cabecera tabla pedidos
  doc.setFillColor(240, 244, 248);
  doc.rect(14, y - 4, 188, 7, "F");
  doc.setFontSize(8.5);
  doc.text("ID Pedido", 16, y);
  doc.text("Cliente", 38, y);
  doc.text("Producto", 92, y);
  doc.text("Cajas", 152, y);
  doc.text("Avance", 174, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  if (!reporte.pedidosTrabajados || reporte.pedidosTrabajados.length === 0) {
    doc.text("Sin pedidos registrados.", 16, y);
    y += 7;
  } else {
    reporte.pedidosTrabajados.forEach((p) => {
      if (y > 260) {
        doc.addPage();
        y = 20;
      }
      doc.text(`#${p.idPedido}`, 16, y);
      doc.text(String(p.cliente || "").slice(0, 26), 38, y);
      doc.text(String(p.producto || "").slice(0, 30), 92, y);
      doc.text(`${p.cajasGeneradas}/${p.numeroCajas}`, 152, y);
      doc.text(`${p.porcentajeAvance}% (${p.estatus})`, 174, y);
      y += 6;
    });
  }

  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("2. Detalle de Etiquetas Generadas", 14, y);
  y += 6;

  // Cabecera tabla etiquetas
  doc.setFillColor(240, 244, 248);
  doc.rect(14, y - 4, 188, 7, "F");
  doc.setFontSize(8.5);
  doc.text("Etiqueta", 16, y);
  doc.text("Pedido", 36, y);
  doc.text("Cliente", 56, y);
  doc.text("Caja", 112, y);
  doc.text("Piezas", 130, y);
  doc.text("Hora / Fecha", 152, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  if (!reporte.etiquetas || reporte.etiquetas.length === 0) {
    doc.text("No has generado etiquetas todavía.", 16, y);
  } else {
    reporte.etiquetas.forEach((e) => {
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
      const fechaEt = new Date(e.fecha).toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "short",
      });
      doc.text(`#${e.idEtiqueta}`, 16, y);
      doc.text(`#${e.idPedido}`, 36, y);
      doc.text(String(e.cliente || "").slice(0, 28), 56, y);
      doc.text(`${e.caja}`, 112, y);
      doc.text(`${e.piezas}`, 130, y);
      doc.text(fechaEt, 152, y);
      y += 6;
    });
  }

  const blobUrl = doc.output("bloburl");
  window.open(blobUrl, "_blank");
};
