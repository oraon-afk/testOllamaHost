# Requirements Checklist: "Ask Anything" Web App

This checklist tracks the implementation of each requested specification for the "Ask Anything" single-page web app.

## 🌟 Landing Page & Theme
- [x] Prominent heading **"ask anything"** at the top center with lowercase neon glow text-shadow.
- [x] Dystopian dark "anomicity" theme using deep dark backgrounds (`#07070c`) and neon accents (cyan, purple, and blue).
- [x] Centered dashboard container taking ~60-80% viewport width (max 800px) and ~70% height.
- [x] Custom high-performance canvas particle animated background running continuously.

## 💎 UI/UX & Glassmorphism
- [x] Glassmorphism container applied to the main card (frost blur, thin transparent borders, glow shadow).
- [x] Two navigation tabs: **Chat** and **Settings**.
- [x] Smooth tab transitions using Angular Animations (scale and fade effects).
- [x] Individual message bubbles animated into view (`fadeSlide` entry transition).

## 💬 Functional Chat Flow
- [x] Chat messages aligned correctly (User bubble on the right with cyan accents, Bot bubble on the left with purple accents).
- [x] Submit message handler responding to both clicking the **Send** button and pressing the **Enter** key.
- [x] Functional [ChatService](file:///h:/Suruwat/testOllamaHost/Frontend/src/app/services/chat.service.ts) returning replies with simulated latency (1.2–1.8s delay).
- [x] Input field automatically disabled while the bot is "typing".
- [x] Animated three-dot pulsing typing indicator shown during bot latency phase.

## 🛠️ Architecture & Technical Stack
- [x] Built using **Angular 18+**.
- [x] Clean SCSS style codebase structure (`src/styles.scss` and component-specific stylesheets).
- [x] Exclusively uses **standalone components** ([AppComponent](file:///h:/Suruwat/testOllamaHost/Frontend/src/app/app.component.ts), [ChatComponent](file:///h:/Suruwat/testOllamaHost/Frontend/src/app/components/chat/chat.component.ts), [ParticlesComponent](file:///h:/Suruwat/testOllamaHost/Frontend/src/app/components/particles/particles.component.ts)).
- [x] Uses modern `@if` and `@for` template control flow.
- [x] Employs functional `inject()` syntax for service registrations.
- [x] Standard Angular routing tables implemented inside [app.routes.ts](file:///h:/Suruwat/testOllamaHost/Frontend/src/app/app.routes.ts) directing root to Chat component.
