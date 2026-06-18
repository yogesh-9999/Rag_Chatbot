import mammoth from "mammoth";
import * as xlsx from "xlsx";
import axios from "axios";
import * as cheerio from "cheerio";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

/* -----------------------------
   PDF Extraction
------------------------------ */

async function extractPdfText(buffer) {
    const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
    }).promise;

    let text = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        const content = await page.getTextContent();

        const pageText = content.items
            .map((item) => item.str)
            .join(" ");

        text += pageText + "\n";
    }

    return text;
}

/* -----------------------------
   DOC / DOCX Extraction
------------------------------ */

async function extractDocText(buffer) {
    const result = await mammoth.extractRawText({
        buffer,
    });

    return result.value;
}

/* -----------------------------
   XLS / XLSX Extraction
------------------------------ */

async function extractExcelText(buffer) {
    const workbook = xlsx.read(buffer, {
        type: "buffer",
    });

    let text = "";

    workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];

        text += `\n\n===== SHEET: ${sheetName} =====\n`;

        text += xlsx.utils.sheet_to_txt(worksheet);
    });

    return text;
}

/* -----------------------------
   Website Extraction
------------------------------ */

async function extractWebsiteText(url) {
    const response = await axios.get(url, {
        headers: {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
        timeout: 15000,
    });

    const $ = cheerio.load(response.data);

    $("script").remove();
    $("style").remove();
    $("nav").remove();
    $("footer").remove();
    $("header").remove();
    $("noscript").remove();
    $("iframe").remove();

    const text = $("body")
        .text()
        .replace(/\s+/g, " ")
        .trim();

    return text;
}

/* -----------------------------
   Main Parser Function
------------------------------ */

export async function extractTextFromFileOrUrl(
    sourceType,
    buffer = null,
    url = null
) {
    switch (sourceType.toLowerCase()) {
        case "pdf":
            return await extractPdfText(buffer);

        case "doc":
        case "docx":
            return await extractDocText(buffer);

        case "xls":
        case "xlsx":
            return await extractExcelText(buffer);

        case "url":
        case "website":
            if (!url) {
                throw new Error(
                    "URL parameter is required"
                );
            }

            return await extractWebsiteText(url);

        default:
            throw new Error(
                `Unsupported source type: ${sourceType}`
            );
    }
}