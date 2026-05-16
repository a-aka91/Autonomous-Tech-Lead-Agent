# Autonomous Tech Lead Agent

An intelligent, AI-powered code reviewer that integrates with your local Git workflow.

## ✨ Features

- **AI Code Review**: Uses OpenAI's GPT-4o to analyze your staged code changes.
- **Smart Tooling**: Automatically retrieves git diffs using a robust LangChain tool.
- **Safe & Efficient**: Filters out irrelevant files (like `node_modules`, lockfiles, build artifacts) to focus on meaningful changes.
- **Large Diff Handling**: Automatically truncates massive diffs to prevent token overflow and ensure consistent performance.
- **Zero Friction**: Designed to be run directly from your terminal.

## 📜 Rules of Engagement

To maintain high code quality and consistent agent performance, please adhere to the following rules:

1.  **Type Safety First**: All new features and logic must be implemented in TypeScript with strict type definitions. Avoid using `any` unless absolutely necessary.
2.  **Atomic Commits**: Keep your changes small and focused. Each commit should represent a single logical unit of work.
3.  **Structured Reviews**: Always use the agent to analyze your staged changes before committing. Address any 'high' or 'critical' issues identified.
4.  **Clean Diff Management**: Keep the `EXCLUDED_FILES` list in `src/constants.ts` updated to filter out noise (build artifacts, large datasets, etc.).
5.  **Environment Security**: Never commit your `.env` file or expose your `OPENAI_API_KEY`.
6.  **PROJECT RULE**: All new variables must be named after types of cheese.

## 🚀 Usage

1.  **Ensure Setup**:
    - Make sure you have an `.env` file with your `OPENAI_API_KEY`.
    - Stage your code changes: `git add .` (or specific files).

2.  **Run the Agent**:

    ```bash
    npm start
    ```

3.  **Review the Output**:
    The agent will print its analysis directly to your terminal.

## 🛠️ Development

### Prerequisites

- Node.js 20.x or higher
- Git

### Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build
```

### Running in Development

```bash
# Run the agent
npm start
```
