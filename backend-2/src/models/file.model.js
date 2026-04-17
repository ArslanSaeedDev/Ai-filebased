/**
 * FileRecord - shape of the document stored in Firestore.
 * Kept as a plain factory since Firestore is schemaless.
 */
const FileRecord = {
  build({ fileName, mimeType, sizeBytes, kind, storage, extraction }) {
    return {
      fileName,
      mimeType,
      sizeBytes,
      kind, // 'pdf' | 'csv' | 'excel'
      storage: storage
        ? {
            bucket: storage.bucket,
            objectName: storage.objectName,
            downloadUrl: storage.downloadUrl,
          }
        : null,
      extraction: {
        title: extraction.title,
        summary: extraction.summary,
        columns: extraction.columns,
        rows: extraction.rows,
        tables: extraction.tables,
      },
    };
  },
};

module.exports = FileRecord;
