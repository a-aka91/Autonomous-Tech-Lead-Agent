import type { ReviewStateType } from "./state.js";

export const routeReviewers = (state: ReviewStateType): string[] => {
    const routes = ['securityAgent'];

    const files = state.files_changed || [];

    const hasReact = files.some(f => f.endsWith('.tsx') || f.endsWith('.jsx'));
    const hasTS = files.some(f => f.endsWith('.ts') || f.endsWith('.tsx'));
    const hasCSS = files.some(f => f.endsWith('.css') || f.endsWith('.scss'));

    if (hasReact) {
        console.log("   ↳ ⚛️  React files detected. Waking up React Expert...");
        routes.push("reactExpert");
    }
    if (hasTS) {
        console.log("   ↳ 📘 TypeScript files detected. Waking up TS Pedant...");
        routes.push("tsPedant");
    }
    if (hasCSS) {
        console.log("   ↳ 🎨 CSS files detected. Waking up CSS Architect...");
        routes.push("cssArchitect");
    }

    return routes;
}
    