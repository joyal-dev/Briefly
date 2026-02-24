(function () {

    // ==============================
    // 📰 FETCH NEWS (The News API)
    // ==============================

    window.fetchNews = async function () {
        const topic = document.getElementById("searchInput").value.trim();
        const container = document.getElementById("newsContainer");

        if (!topic) {
            alert("Please enter a topic.");
            return;
        }

        container.innerHTML = "Loading news...";

        try {
            // ✅ Correct URL for The News API
            const url = `https://api.thenewsapi.com/v1/news/top?api_token=${THENEWS_API_TOKEN}&search=${encodeURIComponent(topic)}&locale=us&language=en&limit=10`;

            const response = await fetch(url);
            const data = await response.json();

            if (!response.ok) {
                container.innerHTML =
                    `Error ${response.status}: ${data.message || "Failed to fetch news"}`;
                return;
            }

            container.innerHTML = "";

            if (!data.data || data.data.length === 0) {
                container.innerHTML = "No articles found.";
                return;
            }

            // ✅ The News API uses data.data (NOT articles)
            data.data.forEach(article => {
                const div = document.createElement("div");
                div.className = "news-card";
                div.innerHTML = `
                    <h3>${article.title}</h3>
                    <p>${article.description || "No description available."}</p>
                    <a href="${article.url}" target="_blank">Read Full Article</a>
                `;
                container.appendChild(div);
            });

        } catch (error) {
            console.error(error);
            container.innerHTML = "Network error.";
        }
    };


    // ==============================
    // ✂️ EXTRACTIVE SUMMARY
    // ==============================

    window.extractiveSummary = function () {
        const text = document.getElementById("articleText").value;

        if (!text) {
            alert("Paste article text first.");
            return;
        }

        const sentences = text.match(/[^\.!\?]+[\.!\?]+/g);

        if (!sentences) {
            document.getElementById("summaryOutput").innerText = "Not enough content.";
            return;
        }

        const wordFreq = {};
        text.split(/\s+/).forEach(word => {
            word = word.toLowerCase();
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        });

        const scored = sentences.map(sentence => {
            let score = 0;
            sentence.split(/\s+/).forEach(word => {
                score += wordFreq[word.toLowerCase()] || 0;
            });
            return { sentence, score };
        });

        scored.sort((a, b) => b.score - a.score);

        const summary = scored
            .slice(0, 3)
            .map(item => item.sentence)
            .join(" ");

        document.getElementById("summaryOutput").innerText = summary;
    };


    // ==============================
    // 🤖 ABSTRACTIVE SUMMARY (OpenAI)
    // ==============================

    window.abstractiveSummary = async function () {
        const text = document.getElementById("articleText").value;

        if (!text) {
            alert("Paste article text first.");
            return;
        }

        document.getElementById("summaryOutput").innerText = "Generating AI summary...";

        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [
                        {
                            role: "user",
                            content: `Summarize this article in 3 concise sentences:\n\n${text}`
                        }
                    ]
                })
            });

            const data = await response.json();

            if (!response.ok) {
                document.getElementById("summaryOutput").innerText =
                    data.error?.message || "OpenAI error.";
                return;
            }

            document.getElementById("summaryOutput").innerText =
                data.choices[0].message.content;

        } catch (error) {
            console.error(error);
            document.getElementById("summaryOutput").innerText =
                "Error generating summary.";
        }
    };

})(); // ✅ Properly closed