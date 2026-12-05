# TODO: Update Chart Functionality and Enhance Nursery in AgroSmart.html

## Information Gathered
- The file AgroSmart.html contains a chart section in the AI Advisor page using Chart.js.
- The chart has features like changing type (bar, line, pie), live updates, predictions, and AI-generated charts based on prompts.
- The `generateChartWithAI()` function attempts to call OpenAI API but fails due to a placeholder API key.
- The chart is rendered on page load via `renderYieldChart()`, and there are interactive elements for updating data.
- The nursery section exists but lacks shop registration and more plant products.
- Products array has plants, but nursery can be expanded with more plants and shop registration feature.

## Plan
- **Fix Chart Functionality:**
  - Update the `generateChartWithAI()` function to simulate AI responses by parsing the user prompt and generating appropriate chart data based on keywords (e.g., "rice" increases rice yield, "wheat" for wheat, etc.).
  - Ensure the chart renders correctly and updates dynamically when prompts are entered.
  - Add fallback logic to handle various prompts and provide default data if no keywords match.
  - Test that the chart types change properly and live updates work.
  - Enhance the AI response text to provide farming advice based on the generated data.
- **Enhance Nursery Section:**
  - Add shop registration form in the nursery section (e.g., a modal or section for registering shops).
  - Add more plant products to the nursery (insert additional plants into the products array, focusing on nursery-related items).
  - Make some more enhancements: Add features like user-uploaded plants, more variety in plants, and ensure integration with existing filters/cart.

## Dependent Files to Edit
- AgroSmart.html: Update the `generateChartWithAI()` function, add shop registration UI in nursery, expand products array with more plants.

## Followup Steps
- Test the chart by entering prompts like "Show rice yields" and verify it updates the chart.
- Check that changing chart types and live updates function correctly.
- Ensure no console errors and the chart displays properly.
- Test shop registration in nursery: Verify form submission and storage.
- Check added plants in nursery: Ensure they appear in products and can be added to cart/wishlist.
- Add any additional features as needed (e.g., user uploads).

## Completed Tasks
- [x] Updated `generateChartWithAI()` to simulate AI responses based on prompts (e.g., "rice" increases rice yield).
- [x] Added shop registration form in nursery section.
- [x] Added 10 additional plant products to the products array for nursery.
- [x] Updated `renderNursery()` to display additional plants from products array.
- [x] Added `registerNurseryShop()` function to handle shop registration and localStorage.
- [x] Loaded shops from localStorage on page load.

## Summary
The chart functionality has been fixed to work without external API calls by simulating AI responses based on user prompts. The nursery section now includes shop registration and more plant products, making it more comprehensive. The chart now responds to prompts like "Show rice yields" by updating the data dynamically and providing farming advice.
