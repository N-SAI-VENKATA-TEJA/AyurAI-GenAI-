document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("searchForm");
  const input = document.getElementById("symptomInput");
  const loadingState = document.getElementById("loadingState");
  const resultsSection = document.getElementById("resultsSection");
  const aiResponseContent = document.getElementById("aiResponseContent");
  const resultsGrid = document.getElementById("resultsGrid");
  const suggestionChips = document.querySelectorAll(".suggestion-chip");

  const API_URL = "http://localhost:3000/api/chat";

  // Handle suggestion clicks
  suggestionChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      input.value = chip.textContent;
      form.dispatchEvent(new Event("submit"));
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const query = input.value.trim();
    if (!query) return;

    // UI states
    loadingState.classList.remove("hidden");
    resultsSection.classList.add("hidden");
    resultsGrid.innerHTML = "";
    aiResponseContent.innerHTML = "";

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to fetch remedy");
      }

      // Render AI Response (Markdown)
      // Using marked.js which is included in HTML via CDN
      aiResponseContent.innerHTML = marked.parse(data.data);

      // Render Context Cards (Raw Documents retrieved)
      if (data.retrievedContext && data.retrievedContext.length > 0) {
        renderContextCards(data.retrievedContext);
      }

      // Show results
      loadingState.classList.add("hidden");
      resultsSection.classList.remove("hidden");

      // Scroll to results
      resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      console.error("Error:", error);
      loadingState.classList.add("hidden");
      alert(
        "An error occurred while fetching the remedy. Please ensure the backend server is running and API keys are set. Error: " +
          error.message,
      );
    }
  });

  function renderContextCards(docs) {
    docs.forEach((docText) => {
      // Very simple parser for the specific document structure we used
      // Format: Problem: X\nRemedy: Y\nIngredients: Z\n...
      const lines = docText.split("\n");
      let problem = "",
        remedy = "",
        ingredients = "",
        prep = "",
        benefits = "",
        prec = "";

      lines.forEach((line) => {
        if (line.startsWith("Problem:"))
          problem = line.replace("Problem:", "").trim();
        else if (line.startsWith("Remedy:"))
          remedy = line.replace("Remedy:", "").trim();
        else if (line.startsWith("Ingredients:"))
          ingredients = line.replace("Ingredients:", "").trim();
        else if (line.startsWith("Preparation:"))
          prep = line.replace("Preparation:", "").trim();
        else if (line.startsWith("Benefits:"))
          benefits = line.replace("Benefits:", "").trim();
        else if (line.startsWith("Precautions:"))
          prec = line.replace("Precautions:", "").trim();
      });

      const cardHTML = `
                <div class="remedy-card">
                    <div class="card-header">
                        <div class="card-title">${remedy || "Ayurvedic Remedy"}</div>
                        <div class="card-problem">${problem || "General"}</div>
                    </div>
                    
                    <div class="card-section">
                        <div class="section-title"><i data-lucide="flask-conical" width="16" height="16"></i> Ingredients</div>
                        <p>${ingredients}</p>
                    </div>
                    
                    <div class="card-section">
                        <div class="section-title"><i data-lucide="info" width="16" height="16"></i> Benefits</div>
                        <p>${benefits}</p>
                    </div>
                    
                    <div class="card-section">
                        <p class="warning-text"><strong>Precaution:</strong> ${prec}</p>
                    </div>
                </div>
            `;

      resultsGrid.insertAdjacentHTML("beforeend", cardHTML);
    });

    // Re-initialize icons for new elements
    if (window.lucide) {
      lucide.createIcons();
    }
  }
});
