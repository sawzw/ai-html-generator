document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const promptInput = document.getElementById('prompt-input');
    const apiKeyInput = document.getElementById('api-key');
    const previewFrame = document.getElementById('preview-frame');
    const generatedCode = document.getElementById('generated-code');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const previewContainer = document.getElementById('preview-container');
    const codeContainer = document.getElementById('code-container');

    // Tab Switching Logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            previewContainer.classList.remove('active');
            codeContainer.classList.remove('active');

            btn.classList.add('active');

            const tab = btn.dataset.tab;
            if (tab === 'preview') {
                previewContainer.classList.add('active');
            } else {
                codeContainer.classList.add('active');
            }
        });
    });

    // Real AI Generation Logic
    generateBtn.addEventListener('click', async () => {
        const prompt = promptInput.value.trim();
        const apiKey = apiKeyInput.value.trim();

        if (!prompt) {
            alert('Please enter a prompt!');
            return;
        }

        if (!apiKey) {
            alert('Please enter your Gemini API Key!');
            return;
        }

        generateBtn.textContent = 'Generating...';
        generateBtn.disabled = true;

        try {
            const generatedHtml = await generateCodeWithGemini(prompt, apiKey);

            if (generatedHtml) {
                // Update Code View
                generatedCode.textContent = generatedHtml;

                // Update Preview
                const iframeDoc = previewFrame.contentDocument || previewFrame.contentWindow.document;
                iframeDoc.open();
                iframeDoc.write(generatedHtml);
                iframeDoc.close();
            }
        } catch (error) {
            console.error('Generation Error:', error);
            alert('Failed to generate code. Check console for details.');
        } finally {
            generateBtn.textContent = 'Generate Code 🚀';
            generateBtn.disabled = false;
        }
    });

    async function generateCodeWithGemini(prompt, apiKey) {
        // Updated model to gemini-flash-latest
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

        const systemInstruction = `
            You are an expert frontend developer. 
            Your task is to generate a COMPLETE, SINGLE-FILE HTML website based on the user's description.
            The HTML must include:
            - Embedded CSS in <style> tags.
            - Embedded JavaScript in <script> tags (if needed).
            - Modern, responsive design using Flexbox/Grid.
            - Placeholder images using https://placehold.co/600x400 if needed.
            - NO markdown backticks (\`\`\`). Return ONLY the raw HTML code.
        `;

        const requestBody = {
            contents: [{
                parts: [{
                    text: `${systemInstruction}\n\nUser Prompt: ${prompt}`
                }]
            }]
        };

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error.message || 'API Request Failed');
            }

            const data = await response.json();
            let generatedText = data.candidates[0].content.parts[0].text;

            // Cleanup: Remove markdown code blocks if present
            generatedText = generatedText.replace(/```html/g, '').replace(/```/g, '');

            return generatedText;

        } catch (error) {
            throw error;
        }
    }
});
