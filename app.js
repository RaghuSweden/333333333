
const app = document.getElementById('app');

// State
let apiKey = localStorage.getItem('openai_api_key') || null;
let aiMode = false;

// Views
function renderLogin() {
  app.innerHTML = `
    <div class="flex flex-col items-center justify-center h-screen">
      <div class="bg-white shadow p-6 rounded-lg w-96">
        <h1 class="text-xl font-bold mb-4">Enter OpenAI API Key</h1>
        <input id="apiKeyInput" type="password" placeholder="sk-..." class="border p-2 w-full mb-4" />
        <button id="saveKey" class="bg-blue-500 text-white px-4 py-2 rounded">Save & Verify</button>
        <button id="mockMode" class="bg-gray-400 text-white px-4 py-2 rounded mt-2">Use Mock Mode</button>
      </div>
    </div>
  `;
  document.getElementById('saveKey').onclick = async () => {
    const key = document.getElementById('apiKeyInput').value.trim();
    if (!key) return alert('Enter a key');
    const valid = await verifyKey(key);
    if (valid) {
      localStorage.setItem('openai_api_key', key);
      apiKey = key;
      aiMode = true;
      renderMain();
    } else {
      alert('Invalid API key');
    }
  };
  document.getElementById('mockMode').onclick = () => {
    apiKey = null;
    aiMode = false;
    renderMain();
  };
}

async function verifyKey(key) {
  try {
    const res = await fetch("https://api.openai.com/v1/models", {
      headers: { Authorization: `Bearer ${key}` }
    });
    return res.ok;
  } catch (err) {
    return false;
  }
}

function renderMain() {
  app.innerHTML = `
    <header class="flex justify-between items-center mb-4">
      <h1 class="text-2xl font-bold">BIMLOGIQ</h1>
      <span class="px-3 py-1 rounded ${aiMode ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}">
        AI Mode: ${aiMode ? 'ON' : 'OFF'}
      </span>
    </header>
    <div class="flex space-x-2 mb-4">
      <button class="px-4 py-2 bg-blue-500 text-white rounded" onclick="selectMode('api')">API</button>
      <button class="px-4 py-2 bg-green-500 text-white rounded" onclick="selectMode('dynamo')">Dynamo Nodes</button>
      <button class="px-4 py-2 bg-yellow-500 text-white rounded" onclick="selectMode('python')">Python</button>
    </div>
    <div class="mb-4">
      <textarea id="prompt" class="border p-2 w-full h-24" placeholder="Describe what you want..."></textarea>
    </div>
    <button id="generate" class="bg-blue-600 text-white px-4 py-2 rounded">Generate</button>
    <pre id="output" class="mt-4 p-4 bg-gray-100 rounded h-64 overflow-auto"></pre>
  `;
  document.getElementById('generate').onclick = async () => {
    const prompt = document.getElementById('prompt').value.trim();
    if (!prompt) return;
    if (aiMode && apiKey) {
      const code = await callOpenAI(prompt);
      document.getElementById('output').textContent = code;
    } else {
      document.getElementById('output').textContent = "// Mock output for: " + prompt;
    }
  };
}

async function callOpenAI(prompt) {
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5",
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "// No response";
  } catch (err) {
    return "// Error calling OpenAI";
  }
}

// Init
if (!apiKey) {
  renderLogin();
} else {
  aiMode = true;
  renderMain();
}
