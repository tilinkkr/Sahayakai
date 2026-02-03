# 🎯 Viva Questions & Answers (Phase II Review 1)

## 1. Core Concept
**Q: What is the main problem Antigravity solves?**
**A:** "It solves the difficulty of debugging **interactive UI states**. While linters find syntax errors, Antigravity finds **functional** issues like a toggle button that looks active but doesn't change state, or hover animations that get stuck."

**Q: How is this different from ESLint or SonarQube?**
**A:** "ESLint checks for **code style and syntax** errors. Antigravity analyzes **runtime behavior** and the relationship between CSS styles and JavaScript logic to find *visual* and *interaction* bugs."

## 2. Technical Implementation
**Q: How does the analysis actually work?**
**A:** "We parse the project files to understand the component structure. Then, we map the state variables (like `useState` in React) to the UI elements they control. If a state changes but the UI CSS class doesn't update, Antigravity flags it."

**Q: What do you mean by 'State Flow'?**
**A:** "It refers to how data moves from a variable change to a visual update. For example, clicking a button updates `isActive = true`, which should add a `.active` class. Antigravity tracks this entire flow."

## 3. Results & Methodology
**Q: What was the most challenging bug you found so far?**
**A:** "We found a 'Static Blue Toggle' issue where a button was hardcoded to blue in CSS, ignoring the JS state. Antigravity identified that the CSS rule was overriding the dynamic class application."

**Q: How do you validate the fixes?**
**A:** "Currently, we manually verify the proposed code patches. In the future, we plan to use automated browser testing (like Puppeteer) to verify that the fix actually resolves the visual issue."

## 4. Future Scope
**Q: Can this work for backend code?**
**A:** "No, the current scope is strictly **Frontend Interactive UI**. Backend logic doesn't have visual states to analyze in this context."

**Q: What is your plan for the next review?**
**A:** "We will focus on **performance analysis** (rendering speed) and **accessibility checks** (ARIA compliance) to ensure the UI is not just bug-free but also high-quality."

---
## 💡 "One-Liner" for Weak Moments
*If you feel stuck or don't know an answer, use this transition:*
> "That's an interesting edge case. Our current focus is on **standard state-driven interactions**, but we are documenting such cases to improve the analysis engine in Phase III."
