// src/state.ts
import { Annotation } from "@langchain/langgraph";

// We define the channels of our state. 
// The "reducer" tells LangGraph how to update the state when a node returns new data.
export const ReviewState = Annotation.Root({
    // The raw diff extracted from git
    diff: Annotation<string>({
        reducer: (current, update) => update ?? current,
        default: () => "",
    }),
    projectContext: Annotation<string>({
        reducer: (current, update) => update ?? current,
        default: () => "",
    }),
    // Dynamic project configuration
    config: Annotation<any>({
        reducer: (current, update) => ({ ...current, ...update }),
        default: () => ({
            model: "gpt-4o", // Default model
            customRules: []         // Default empty rules
        }),
    }),
    files_changed: Annotation<string[]>({
        reducer: (current, update) => current.concat(update),
        default: () => [],
    }),
    
    // Arrays to collect findings from our specialized agents
    securityFindings: Annotation<string[]>({ 
        reducer: (current, update) => current.concat(update),
        default: () => [],
    }),
    reactFindings: Annotation<string[]>({ 
        reducer: (current, update) => current.concat(update),
        default: () => [],
    }),
    tsFindings: Annotation<string[]>({ 
        reducer: (current, update) => current.concat(update),
        default: () => [],
    }),
    cssFindings: Annotation<string[]>({ 
        reducer: (current, update) => current.concat(update),
        default: () => [],
    }),
    
    // The final structured JSON report string
    finalReport: Annotation<string>({
        reducer: (current, update) => update ?? current,
        default: () => "",
    }),
});

export type ReviewStateType = typeof ReviewState.State;