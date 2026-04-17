const { GoogleGenerativeAI } = require('@google/generative-ai');
const ApiError = require('../utils/ApiError');

let client = null;
function getClient() {
  if (client) return client;
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ApiError(500, 'GEMINI_API_KEY is not configured');
  client = new GoogleGenerativeAI(key);
  return client;
}

function getModel() {
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  return getClient().getGenerativeModel({
    model: modelName,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });
}

const EXTRACTION_PROMPT = `You are a data extraction engine.
Analyse the provided file content and extract every tabular data set you can find.
Return STRICT JSON that matches this schema, nothing else:

{
  "title": string,            // short human title for the document
  "summary": string,          // 1-2 sentence summary
  "columns": string[],        // column names for the primary table
  "rows": Array<Record<string, string | number | null>>, // rows of the primary table
  "tables": Array<{
    "name": string,
    "columns": string[],
    "rows": Array<Record<string, string | number | null>>
  }>                          // include the primary table here too; add more if the document has multiple tables
}

Rules:
- Never wrap JSON in markdown or backticks.
- If a value is missing, use null.
- If the file has no tabular data, infer a reasonable table (e.g. key/value pairs) and still return the schema.
- Keep column names stable across rows.`;

function parseJsonSafely(text) {
  if (!text) throw new ApiError(502, 'Gemini returned empty response');
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch (_) {
        // fallthrough
      }
    }
    throw new ApiError(502, 'Gemini returned invalid JSON', { raw: text });
  }
}

function normaliseExtraction(data) {
  const title = typeof data?.title === 'string' ? data.title : 'Untitled';
  const summary = typeof data?.summary === 'string' ? data.summary : '';

  let columns = Array.isArray(data?.columns) ? data.columns.map(String) : [];
  let rows = Array.isArray(data?.rows) ? data.rows : [];

  let tables = Array.isArray(data?.tables) ? data.tables : [];
  tables = tables
    .filter((t) => t && Array.isArray(t.columns) && Array.isArray(t.rows))
    .map((t) => ({
      name: typeof t.name === 'string' ? t.name : 'Table',
      columns: t.columns.map(String),
      rows: t.rows,
    }));

  if (!columns.length && tables.length) {
    columns = tables[0].columns;
    rows = tables[0].rows;
  }

  if (!tables.length && columns.length) {
    tables = [{ name: title || 'Primary', columns, rows }];
  }

  return { title, summary, columns, rows, tables };
}

async function extractFromPdf(buffer) {
  const model = getModel();
  const result = await model.generateContent([
    { text: EXTRACTION_PROMPT },
    {
      inlineData: {
        mimeType: 'application/pdf',
        data: buffer.toString('base64'),
      },
    },
  ]);
  return normaliseExtraction(parseJsonSafely(result.response.text()));
}

async function extractFromText(textContent, hint) {
  const model = getModel();
  const prompt = `${EXTRACTION_PROMPT}

Source type: ${hint}
Raw content:
<<<
${textContent}
>>>`;
  const result = await model.generateContent(prompt);
  return normaliseExtraction(parseJsonSafely(result.response.text()));
}

module.exports = { extractFromPdf, extractFromText };
