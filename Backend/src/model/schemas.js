/**
 * Lenient MongoDB $jsonSchema constraints for validation rules
 * Allows documents to save even if they don't perfectly match.
 */
export const dbSchemas = {
  insurance_embeddings: {
    bsonType: "object",
    required: [
      "policyNumber",
      "customerName",
      "insuranceType",
      "text",
      "embedding",
      "rawData",
    ],
    properties: {
      policyNumber: {
        bsonType: "string",
        description: "Must be a string and is required",
      },
      customerName: {
        bsonType: "string",
        description: "Must be a string and is required",
      },
      insuranceType: {
        bsonType: "string",
        description: "Must be a string and is required",
      },
      text: {
        bsonType: "string",
        description: "Must be a string and is required",
      },
      embedding: {
        bsonType: "array",
        items: { bsonType: "double" },
        description:
          "Must be an array of double-precision floats and is required",
      },
      rawData: {
        bsonType: "object",
        description: "Must be an object containing original data",
      },
    },
  },

  text_document_embeddings: {
    bsonType: "object",
    required: [
      "text",
      "embedding",
      "documentName",
      "chunkIndex",
      "totalChunks",
    ],
    properties: {
      text: {
        bsonType: "string",
        description: "Must be a string containing the text chunk",
      },
      embedding: {
        bsonType: "array",
        items: { bsonType: "double" },
        description: "Must be an array of double-precision floats",
      },
      documentName: {
        bsonType: "string",
        description: "Name/Title of the uploaded document",
      },
      chunkIndex: {
        bsonType: "int",
        description: "The zero-based position index of this chunk",
      },
      totalChunks: {
        bsonType: "int",
        description: "Total count of chunks generated from the document",
      },
    },
  },
  
};
