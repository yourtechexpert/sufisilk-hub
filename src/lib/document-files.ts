import fontAsset from "@/assets/document-font.ttf.asset.json";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
export type DocumentSection = { title: string; lines: string[] };
export const documentPaperSizes = { a4: [595.28,841.89], a5: [419.53,595.28], thermal: [288,432], receipt80: [226.77,841.89], receipt58: [164.41,841.89] } as const;
export type DocumentPaper = keyof typeof documentPaperSizes;
/** Shared Unicode-aware, line-wrapped PDF generation; text is never abbreviated. */
export async function makeDocumentPdf(
  title: string,
  sections: DocumentSection[],
  paper: DocumentPaper = "a4",
  barcode?: string,
): Promise<Blob> {
  const response = await fetch(fontAsset.url);
  if (!response.ok) throw new Error("Document font could not be loaded");
  const fontBytes = await response.arrayBuffer();
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(fontBytes, { subset: true });
  const supported = new Set(font.getCharacterSet());
  for (const text of [title, ...sections.flatMap((s) => [s.title, ...s.lines])])
    for (const character of text)
      if (character !== "\n" && character !== "\r" && !supported.has(character.codePointAt(0) ?? 0))
        throw new Error(
          "The PDF font cannot represent some original text. Use the print preview to preserve it; no content has been shortened.",
        );
  const [width,height] = documentPaperSizes[paper];
  const margin = paper === "a4" || paper === "a5" ? 36 : 12;
  let page = doc.addPage([width, height]),
    y = height - margin;
  function next() {
    page = doc.addPage([width, height]);
    y = height - margin;
  }
  function line(text: string, size = 10) {
    for (const original of text.split(/\r?\n/)) {
      let segment = "";
      const output: string[] = [];
      for (const character of original) {
        if (font.widthOfTextAtSize(segment + character, size) > width - margin * 2 && segment) {
          const boundary=segment.lastIndexOf(" ");
          if(boundary>0){
            output.push(segment.slice(0,boundary+1));
            segment=segment.slice(boundary+1);
          }else{
            output.push(segment);
            segment="";
          }
        }
        segment += character;
      }
      output.push(segment);
      for (const part of output) {
        if (y < margin + size + 4) next();
        page.drawText(part, { x: margin, y: y - size, size, font, color: rgb(0.15, 0.12, 0.12) });
        y -= size + 5;
      }
    }
  }
  line(title, 15);
  y -= 8;
  if (barcode) {
    const { default: bwipjs } = await import("bwip-js/browser");
    const canvas = document.createElement("canvas");
    bwipjs.toCanvas(canvas, {
      bcid: "code128",
      text: barcode,
      scale: 2,
      height: 10,
      includetext: true,
      paddingwidth: 10,
    });
    const image = await doc.embedPng(canvas.toDataURL("image/png"));
    const target = Math.min(width - margin * 2, image.width / 2);
    const imageHeight = (image.height * target) / image.width;
    if (y - imageHeight < margin) next();
    page.drawImage(image, { x: margin, y: y - imageHeight, width: target, height: imageHeight });
    y -= imageHeight + 12;
  }
  for (const section of sections) {
    line(section.title, 12);
    for (const text of section.lines) line(text);
    y -= 8;
  }
  doc.setTitle(title);
  return new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" });
}
