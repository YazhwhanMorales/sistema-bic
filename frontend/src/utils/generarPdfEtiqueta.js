import { jsPDF } from "jspdf";

export const generarPdfEtiqueta = (etiqueta, totalCajasPedido = null) => {
  // Formato industrial de etiqueta de caja: 100mm x 70mm horizontal
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [100, 70],
  });

  // Marco exterior
  doc.setLineWidth(0.6);
  doc.rect(3, 3, 94, 64);

  // Encabezado azul BIC
  doc.setFillColor(25, 118, 210);
  doc.rect(3, 3, 94, 11, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("EMPRESA BIC - CONTROL DE ETIQUETAS", 50, 10, { align: "center" });

  // Reset color de texto
  doc.setTextColor(20, 20, 20);

  // Fila 1: Folio Etiqueta y Pedido
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text(`ETIQUETA #${etiqueta.idEtiqueta}`, 6, 20);
  doc.text(`PEDIDO #${etiqueta.idPedido}`, 94, 20, { align: "right" });

  doc.setLineWidth(0.2);
  doc.line(6, 22, 94, 22);

  // Fila 2: Cliente y Producto
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  doc.text("CLIENTE:", 6, 28);
  doc.setFont("helvetica", "normal");
  doc.text(`[${etiqueta.idCliente}] ${etiqueta.cliente}`, 23, 28);

  doc.setFont("helvetica", "bold");
  doc.text("PRODUCTO:", 6, 34);
  doc.setFont("helvetica", "normal");
  const productoTexto = String(etiqueta.producto || "").slice(0, 42);
  doc.text(productoTexto, 26, 34);

  doc.line(6, 37, 94, 37);

  // Fila 3: Recuadros destacados de Caja y Piezas
  doc.setFillColor(245, 247, 250);
  doc.rect(6, 40, 42, 14, "FD");
  doc.rect(52, 40, 42, 14, "FD");

  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.text("NÚMERO DE CAJA", 27, 44.5, { align: "center" });
  doc.text("CANTIDAD DE PIEZAS", 73, 44.5, { align: "center" });

  doc.setFontSize(12);
  const textoCaja = totalCajasPedido
    ? `${etiqueta.caja} de ${totalCajasPedido}`
    : `${etiqueta.caja}`;
  doc.text(textoCaja, 27, 51, { align: "center" });
  doc.text(`${etiqueta.piezas} pzas`, 73, 51, { align: "center" });

  // Pie de etiqueta: Operador, Turno y Fecha
  const fechaFormateada = etiqueta.fecha
    ? new Date(etiqueta.fecha).toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "";

  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Operador: ${etiqueta.creadoPorNombre || "N/A"} (${etiqueta.turno || "-"})`,
    6,
    60,
  );
  doc.text(`Fecha: ${fechaFormateada}`, 94, 60, { align: "right" });

  doc.setFont("courier", "bold");
  doc.setFontSize(8);
  doc.text(
    `||||| BIC-${etiqueta.idPedido}-C${etiqueta.caja}-E${etiqueta.idEtiqueta} |||||`,
    50,
    65,
    { align: "center" },
  );

  // Abrir PDF en pestaña nueva para visualizar o imprimir
  const blobUrl = doc.output("bloburl");
  window.open(blobUrl, "_blank");
};
