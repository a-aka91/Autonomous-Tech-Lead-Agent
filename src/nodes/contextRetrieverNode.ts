import path from "path";
import fs from "fs";

import type { ReviewStateType } from "../state.js";

import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { OpenAIEmbeddings } from "@langchain/openai";

// Node 1.5: RAG Context Retriever
export async function contextRetrieverNode(state: ReviewStateType): Promise<Partial<ReviewStateType>> {
    console.log("-> [Node] Retrieving Project Context (RAG)...");
    
    if (state.diff.includes("No review needed") || state.diff.includes("No staged changes")) {
        return { projectContext: "No context needed." };
    }

    const docsToLoad = ["README.md", "CONTRIBUTING.md"];
    const loadedDocs = [];

    // 1. Check for local documentation files
    for (const file of docsToLoad) {
        const filePath = path.join(process.cwd(), file);
        if (fs.existsSync(filePath)) {
            const loader = new TextLoader(filePath);
            const docs = await loader.load();
            loadedDocs.push(...docs);
        }
    }

    if (loadedDocs.length === 0) {
        return { projectContext: "No local documentation found. Proceeding with general best practices." };
    }

    // 2. Chunk the documents
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 100,
    });
    const splitDocs = await splitter.splitDocuments(loadedDocs);

    // 3. Create In-Memory Vector Store and Embeddings
    const vectorStore = await MemoryVectorStore.fromDocuments(
        splitDocs,
        new OpenAIEmbeddings({ modelName: "text-embedding-3-small" })
    );

    // 4. Retrieve context relevant to the specific code being changed
    const query = state.diff.substring(0, 1000); 
    const relevantDocs = await vectorStore.similaritySearch(query, 3);
    
    const contextStr = relevantDocs.map(doc => doc.pageContent).join("\n\n");

    return { projectContext: contextStr };
}