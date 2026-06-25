import { ChatSession } from "@/types";

export async function exportChatAsPDF(session: ChatSession): Promise<void> {
  // Dynamic import to avoid SSR issues
  const jsPDF = (await import("jspdf")).default;

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentW = pageW - margin * 2;
  let y = margin;

  // ── Header ────────────────────────────────────────────────────────────────
  doc.setFillColor(8, 12, 20);
  doc.rect(0, 0, pageW, 28, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(0, 212, 170);
  doc.text("FinAgent", margin, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(136, 153, 187);
  doc.text("AI Financial Research", margin, 18);
  doc.text(
    `Exported: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
    pageW - margin,
    12,
    { align: "right" }
  );

  // Session title
  doc.setFontSize(9);
  doc.setTextColor(136, 153, 187);
  doc.text(`Session: ${session.title}`, pageW - margin, 18, { align: "right" });

  y = 36;

  // ── Messages ─────────────────────────────────────────────────────────────
  const addPage = () => {
    doc.addPage();
    y = margin;
  };

  const checkPage = (neededHeight: number) => {
    if (y + neededHeight > pageH - margin) addPage();
  };

  for (const msg of session.messages) {
    const isUser = msg.role === "user";

    // Role label
    checkPage(12);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(isUser ? 59 : 0, isUser ? 130 : 212, isUser ? 246 : 170);
    doc.text(isUser ? "YOU" : "FINAGENT", margin, y);

    const timeStr = new Date(msg.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(74, 85, 104);
    doc.text(timeStr, pageW - margin, y, { align: "right" });
    y += 5;

    // Strip markdown for PDF
    const cleanText = msg.content
      .replace(/#{1,6}\s/g, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/`(.*?)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/^\|.*\|$/gm, "")
      .replace(/^[-|]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(220, 230, 245);

    const lines = doc.splitTextToSize(cleanText, contentW);
    for (const line of lines) {
      checkPage(6);
      doc.text(line, margin, y);
      y += 5.5;
    }

    // Divider
    checkPage(8);
    doc.setDrawColor(30, 45, 69);
    doc.line(margin, y + 2, pageW - margin, y + 2);
    y += 8;
  }

  // ── Footer on each page ───────────────────────────────────────────────────
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(74, 85, 104);
    doc.text(`FinAgent AI — Page ${i} of ${totalPages}`, pageW / 2, pageH - 8, { align: "center" });
  }

  doc.save(`finagent-${session.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${Date.now()}.pdf`);
}
