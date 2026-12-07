import {it,expect} from "vitest";
import {amountInWords} from "@/lib/document-words";
import {documentPaperSizes} from "@/lib/document-files";
it("renders exact saved paise in Indian amount words",()=>{expect(amountInWords(12345)).toBe("One hundred twenty-three rupees and forty-five paise only");expect(amountInWords(1000000000)).toBe("One crore rupees only");expect(amountInWords(0)).toBe("Zero rupees only");});
it("uses the requested physical paper sizes",()=>{expect(documentPaperSizes.thermal).toEqual([288,432]);expect(documentPaperSizes.a5[0]).toBeCloseTo(148/25.4*72,1);expect(documentPaperSizes.receipt58[0]).toBeCloseTo(58/25.4*72,1);expect(documentPaperSizes.receipt80[0]).toBeCloseTo(80/25.4*72,1);});
