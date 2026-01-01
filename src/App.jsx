import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Aperture,
  Camera,
  Check,
  Clapperboard,
  Copy,
  Film,
  Image as ImageIcon,
  Loader2,
  Palette,
  RefreshCw,
  RotateCcw,
  Sliders,
  Sparkles,
  Terminal,
  Upload,
  User,
  Wand2,
  Zap,
  X,
} from "lucide-react";

// Template Base Constante
const BASE_PROMPT_TEMPLATE = `CINEMATIC CONTACT SHEET — PROMPT BASE (FINAL)
Analyze the entire scene and identify all main subjects and their spatial interaction.
Generate a 3x3 Cinematic Contact Sheet with 9 distinct shots, all taking place in the same environment, forming a clear visual narrative.
Each image must contain a small, subtle number overlay (1–9) in a corner. No titles, no text labels, no black borders, no dividers. Each frame must be a full cinematic image, edge-to-edge.

SHOT ORDER (MANDATORY SEQUENCE)
1. Extreme Long Shot (ELS) Subject(s) small within a vast environment.
2. Long Shot (LS) Full body of all main subjects visible.
3. Medium Long Shot (MLS / 3-4) Knees up, tension building.
4. Medium Shot (MS) Waist up, active interaction.
5. Medium Close-Up (MCU) Chest up, emotional intensity.
6. Close-Up (CU) Face or main focal point.
7. Extreme Close-Up (ECU) Macro detail (eyes, hands, claws, texture, impact).
8. Low Angle Shot Heroic, powerful perspective.
9. High Angle Shot Scale, aftermath, narrative closure.

CONSISTENCY RULES (VERY IMPORTANT)
• Same characters across all 9 images
• Same faces, bodies, outfits, materials
• Same environment and atmosphere
• Same lighting direction and color grading
• Same cinematic realism and proportions
Once a character is defined, its appearance must never change.

VISUAL STYLE
• Ultra-realistic
• Photorealism
• Cinematic film look
• Realistic depth of field (bokeh in close shots)
• Natural motion blur and textures
• NO cartoon
• NO illustration
• NO stylized or comic look`;

const CharacterPromptGenerator = () => {
  // 1. Definição das Opções
  const options = {
    age: ["Jovem Adulto", "Adulto", "Meia Idade", "Velho", "Adolescente"],
    gender: ["Mulher", "Homem", "Não-binário", "Andróide", "Criatura", "Entidade Cósmica"],
    archetype: [
      "Guerreira Cyberpunk",
      "Mago Ancião",
      "Piloto Espacial",
      "Detetive Noir",
      "Elfo Arqueiro",
      "Vampiro Aristocrata",
      "Cientista Louco",
      "Samurai Ronin",
      "Caçador de Recompensas",
      "Deus Nórdico",
    ],
    hair: [
      "Cabelo curto prateado",
      "Longo e flutuante",
      "Moicano neon",
      "Careca com tatuagens",
      "Tranças complexas",
      "Cabelo feito de fogo",
      "Corte militar",
      "Despenteado e sujo",
    ],
    eyes: [
      "Olhos cibernéticos brilhantes",
      "Olhos vermelhos intensos",
      "Venda nos olhos",
      "Óculos de aviador",
      "Heterocromia",
      "Olhos brancos vazios",
      "Visor tático",
    ],
    clothing: [
      "Armadura tática de néon",
      "Manto esfarrapado",
      "Traje espacial gasto",
      "Terno de alta costura",
      "Jaqueta de couro",
      "Traje biológico",
      "Armadura de placas dourada",
      "Roupas casuais anos 90",
    ],
    action: [
      "Segurando uma catana de energia",
      "Lançando um feitiço arcano",
      "Fumando um cigarro holográfico",
      "Correndo de uma explosão",
      "Meditando no ar",
      "Olhando para o horizonte",
      "Hackeando um terminal",
      "Empunhando duas pistolas",
    ],
    setting: [
      "Rua de cidade futurista chuvosa",
      "Ruínas de um templo antigo",
      "Interior de uma nave espacial",
      "Floresta bioluminescente",
      "Deserto pós-apocalíptico",
      "Laboratório secreto subterrâneo",
      "Topo de um arranha-céu",
      "Dimensão onírica",
    ],
    style: [
      "Realista (Cinematográfico)",
      "Anime (Studio Ghibli)",
      "Pintura a Óleo",
      "Estilo Cyberpunk 2077",
      "Estilo Pixar 3D",
      "Aguarela",
      "Fotografia Analógica",
      "Dark Fantasy",
      "HQs Vintage",
      "Render Unreal Engine 5",
    ],
    lighting: [
      "Luz Natural Suave",
      "Iluminação Cinematográfica",
      "Luz de Néon",
      "Hora Dourada",
      "Sombrio e Misterioso",
      "Rembrandt Lighting",
      "Bioluminescência",
      "Luz Estroboscópica",
    ],
    camera: [
      "Grande angular",
      "Close-up extremo",
      "Retrato (85mm)",
      "Vista aérea",
      "Vista de baixo (Low angle)",
      "Lente Anamórfica",
      "Olho de peixe",
      "Drone shot",
    ],
    aspectRatio: ["--ar 16:9", "--ar 2.39:1", "--ar 3:2", "--ar 1:1", "--ar 9:16"],
  };

  // 2. Estado Inicial (Limpo)
  const [formData, setFormData] = useState({
    gender: options.gender[0],
    archetype: "",
    age: options.age[0],
    hair: "",
    eyes: "",
    clothing: "",
    action: "",
    setting: "",
    style: options.style[0],
    lighting: options.lighting[0],
    camera: options.camera[0],
    aspectRatio: options.aspectRatio[0],
  });

  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [copied, setCopied] = useState(false);

  // Estado para análise de imagem
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null);

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 3. Efeito para gerar o prompt
  useEffect(() => {
    const subjectPart = formData.archetype ? `do tipo ${formData.archetype}` : "";
    const hairPart = formData.hair ? `, com ${formData.hair}` : "";
    const eyesPart = formData.eyes ? ` e ${formData.eyes}` : "";
    const clothingPart = formData.clothing ? `, vestindo ${formData.clothing}` : "";
    const actionPart = formData.action ? `A personagem está ${formData.action}` : "";
    const settingPart = formData.setting ? ` em ${formData.setting}` : "";

    const description = `Uma cena cinematográfica de alta qualidade de ${formData.age} (${formData.gender}) ${subjectPart}${hairPart}${eyesPart}${clothingPart}. ${actionPart}${settingPart}.`
      .replace(/\s+/g, " ")
      .replace(/\.\s*\./g, ".")
      .replace(/,\s*\./g, ".")
      .trim();

    const technicalDetails = `Estilo Visual Específico: ${formData.style}. Iluminação: ${formData.lighting}. Lente: ${formData.camera}.`;

    const finalPrompt = `${BASE_PROMPT_TEMPLATE}\n\n[SCENE & CHARACTER DESCRIPTION]\n${description}\n\n[ADDITIONAL SPECS]\n${technicalDetails} ${formData.aspectRatio}`;

    setGeneratedPrompt(finalPrompt);
  }, [formData]);

  const copyToClipboard = () => {
    const textArea = document.createElement("textarea");
    textArea.value = generatedPrompt;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const randomize = () => {
    const randomPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    setFormData({
      ...formData,
      age: randomPick(options.age),
      gender: randomPick(options.gender),
      archetype: randomPick(options.archetype),
      hair: randomPick(options.hair),
      eyes: randomPick(options.eyes),
      clothing: randomPick(options.clothing),
      action: randomPick(options.action),
      setting: randomPick(options.setting),
      style: randomPick(options.style),
      lighting: randomPick(options.lighting),
      camera: randomPick(options.camera),
      aspectRatio: randomPick(options.aspectRatio),
    });
  };

  const clearForm = () => {
    setFormData({
      gender: options.gender[0],
      archetype: "",
      age: options.age[0],
      hair: "",
      eyes: "",
      clothing: "",
      action: "",
      setting: "",
      style: options.style[0],
      lighting: options.lighting[0],
      camera: options.camera[0],
      aspectRatio: options.aspectRatio[0],
    });
    setPreviewImage(null);
    setAnalysisError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- LÓGICA DE UPLOAD E ANÁLISE DE IMAGEM ---

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setPreviewImage(base64String);
      analyzeImageWithGemini(base64String);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImageWithGemini = async (base64Data) => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    if (!apiKey) {
      setIsAnalyzing(false);
      setAnalysisError("Configure a variável VITE_GEMINI_API_KEY no arquivo .env para habilitar a análise.");
      return;
    }

    // Remove o header do base64 para enviar para a API (ex: "data:image/jpeg;base64,")
    const base64Image = base64Data.split(",")[1];
    const mimeType = base64Data.split(";")[0].split(":")[1];

    try {
      const promptText = `
        Analise esta imagem detalhadamente. Seu objetivo é detectar personagens e extrair suas características para preencher um formulário de criação de personagem.
        
        REGRAS ESTRITAS:
        1. Conte quantos personagens principais/focais existem na imagem.
        2. Se houver 0 personagens, retorne JSON: { "status": "error", "message": "Não há um personagem na imagem de referencia. Escolha outra imagem com um personagem." }
        3. Se houver MAIS DE 1 personagem principal, retorne JSON: { "status": "error", "message": "Há mais de um personagem na imagem. Escolha outra imagem com apenas um personagem." }
        4. Se houver EXATAMENTE 1 personagem, extraia as características e mapeie para os valores mais próximos das opções fornecidas, retornando JSON.

        Opções para mapeamento (Use estas strings exatas se possível, senão use texto livre em Português):
        - Age: 'Jovem Adulto', 'Adulto', 'Meia Idade', 'Velho', 'Adolescente'
        - Gender: 'Mulher', 'Homem', 'Não-binário', 'Andróide', 'Criatura', 'Entidade Cósmica'
        - Style: 'Realista (Cinematográfico)', 'Anime (Studio Ghibli)', 'Pintura a Óleo', 'Estilo Cyberpunk 2077', 'Estilo Pixar 3D', 'Aguarela', 'Fotografia Analógica', 'Dark Fantasy', 'HQs Vintage'
        - Lighting: 'Luz Natural Suave', 'Iluminação Cinematográfica', 'Luz de Néon', 'Hora Dourada', 'Sombrio e Misterioso'

        Formato de Sucesso (JSON):
        {
          "status": "success",
          "data": {
            "gender": "...",
            "age": "...",
            "archetype": "Descreva o arquétipo (ex: Soldado, Mago)",
            "hair": "Descreva o cabelo",
            "eyes": "Descreva os olhos",
            "clothing": "Descreva a roupa",
            "action": "O que está fazendo (ex: em pé, correndo)",
            "setting": "Descreva o fundo/cenário",
            "style": "...",
            "lighting": "..."
          }
        }
      `;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: promptText },
                  { inlineData: { mimeType: mimeType, data: base64Image } },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      const data = await response.json();
      const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!resultText) throw new Error("Falha na análise da IA");

      const parsedResult = JSON.parse(resultText);

      if (parsedResult.status === "error") {
        setAnalysisError(parsedResult.message);
      } else if (parsedResult.status === "success" && parsedResult.data) {
        setFormData((prev) => ({
          ...prev,
          ...parsedResult.data,
        }));
      }
    } catch (error) {
      console.error("Erro na análise:", error);
      setAnalysisError("Erro ao processar a imagem. Tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-orange-500/30 selection:text-orange-100 flex flex-col">
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-20"
        style={{
          backgroundImage: "radial-gradient(#3f3f46 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      ></div>

      <div className="max-w-[1400px] w-full mx-auto p-4 md:p-8 relative z-10 flex-grow flex flex-col">
        {/* Cabeçalho */}
        <header className="mb-8 border-b border-zinc-800 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold italic text-white tracking-tight flex items-center gap-4">
              <div className="bg-red-600 p-2 rounded-lg shadow-lg shadow-red-900/50 flex items-center justify-center">
                <Clapperboard className="w-6 h-6 text-white fill-white/20" />
              </div>
              CHARACTER MAGIC CREATOR
            </h1>

            <div className="flex items-center gap-2 pl-1">
              <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                v4.0.0 // AI VISION
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={clearForm}
              className="group p-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-500 hover:text-white border border-zinc-800 rounded-md transition-all flex items-center justify-center"
              title="Resetar parâmetros"
            >
              <RotateCcw size={16} className="group-hover:-rotate-180 transition-transform duration-500" />
            </button>

            <button
              onClick={randomize}
              className="group flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 rounded-md transition-all text-xs font-medium uppercase tracking-wider"
            >
              <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
              <span>Aleatório / Shuffle</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-grow items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Módulo de Upload de Imagem */}
            <section className="bg-zinc-900/30 border border-zinc-800/60 rounded-lg p-1 backdrop-blur-sm relative overflow-hidden">
              <div className="bg-zinc-950/50 border-b border-zinc-800/50 px-4 py-2 flex items-center gap-2">
                <ImageIcon size={14} className="text-red-600" />
                <h2 className="text-xs font-mono text-zinc-400 uppercase tracking-wider">00 // Referência Visual (AI Scan)</h2>
              </div>

              <div className="p-5">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

                {!previewImage ? (
                  <div
                    onClick={triggerFileUpload}
                    className="border-2 border-dashed border-zinc-800 hover:border-orange-500/50 hover:bg-zinc-900/50 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer transition-all group"
                  >
                    <div className="bg-zinc-900 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6 text-zinc-500 group-hover:text-orange-500 transition-colors" />
                    </div>
                    <p className="text-sm text-zinc-400 font-medium">Clique para carregar imagem de referência</p>
                    <p className="text-xs text-zinc-600 mt-1">A IA irá extrair o personagem automaticamente</p>
                  </div>
                ) : (
                  <div className="flex gap-6 items-start">
                    <div className="relative w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden border border-zinc-700 group">
                      <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                      <div
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                        onClick={triggerFileUpload}
                      >
                        <RefreshCw size={20} className="text-white" />
                      </div>
                    </div>

                    <div className="flex-grow space-y-3">
                      {isAnalyzing ? (
                        <div className="h-full flex flex-col justify-center items-start space-y-2 py-2">
                          <div className="flex items-center gap-2 text-orange-500 font-medium animate-pulse">
                            <Loader2 className="animate-spin" size={18} />
                            <span>A analisar composição...</span>
                          </div>
                          <p className="text-xs text-zinc-500">Identificando arquétipo, vestuário e iluminação.</p>
                        </div>
                      ) : analysisError ? (
                        <div className="bg-red-900/20 border border-red-900/50 rounded-md p-4 flex items-start gap-3">
                          <AlertTriangle className="text-red-500 flex-shrink-0" size={20} />
                          <div>
                            <h4 className="text-red-400 font-bold text-sm mb-1">Erro de Análise</h4>
                            <p className="text-red-300 text-xs">{analysisError}</p>
                          </div>
                          <button onClick={() => setAnalysisError(null)} className="ml-auto text-red-400 hover:text-red-200">
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="bg-green-900/10 border border-green-900/30 rounded-md p-4 flex items-center gap-3">
                          <div className="bg-green-900/30 p-2 rounded-full">
                            <Check className="text-green-500" size={16} />
                          </div>
                          <div>
                            <h4 className="text-green-400 font-bold text-sm">Personagem Detetado</h4>
                            <p className="text-zinc-500 text-xs">Os campos foram preenchidos com base na imagem.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Módulo de Identidade */}
            <section className="bg-zinc-900/30 border border-zinc-800/60 rounded-lg p-1 backdrop-blur-sm">
              <div className="bg-zinc-950/50 border-b border-zinc-800/50 px-4 py-2 flex items-center gap-2">
                <User size={14} className="text-red-600" />
                <h2 className="text-xs font-mono text-zinc-400 uppercase tracking-wider">01 // Identidade (Core)</h2>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-full space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Arquétipo</label>
                  <input
                    type="text"
                    name="archetype"
                    value={formData.archetype}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all placeholder-zinc-700 font-medium"
                    placeholder="Ex: Guerreira Cyberpunk, Mago, Pato Donald..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Idade</label>
                  <select
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all appearance-none"
                  >
                    {options.age.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Gênero / Tipo</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/20 focus:outline-none transition-all appearance-none"
                  >
                    {options.gender.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Ação Atual</label>
                    <input
                      type="text"
                      name="action"
                      value={formData.action}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:outline-none"
                      placeholder="Ex: Segurando uma espada, a dormir..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Cenário / Ambiente</label>
                    <input
                      type="text"
                      name="setting"
                      value={formData.setting}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:outline-none"
                      placeholder="Ex: Rua chuvosa, Espaço sideral..."
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Módulo Visual */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="bg-zinc-900/30 border border-zinc-800/60 rounded-lg p-1 backdrop-blur-sm flex flex-col">
                <div className="bg-zinc-950/50 border-b border-zinc-800/50 px-4 py-2 flex items-center gap-2">
                  <Palette size={14} className="text-red-600" />
                  <h2 className="text-xs font-mono text-zinc-400 uppercase tracking-wider">02 // Dados Visuais</h2>
                </div>
                <div className="p-5 space-y-4 flex-grow">
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Estilo de Cabelo</label>
                    <input
                      type="text"
                      name="hair"
                      value={formData.hair}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:outline-none"
                      placeholder="Ex: Curto prateado..."
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Vestuário / Equipamento</label>
                    <input
                      type="text"
                      name="clothing"
                      value={formData.clothing}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:outline-none"
                      placeholder="Ex: Armadura neon..."
                    />
                  </div>
                </div>
              </section>

              <section className="bg-zinc-900/30 border border-zinc-800/60 rounded-lg p-1 backdrop-blur-sm flex flex-col">
                <div className="bg-zinc-950/50 border-b border-zinc-800/50 px-4 py-2 flex items-center gap-2">
                  <Aperture size={14} className="text-red-600" />
                  <h2 className="text-xs font-mono text-zinc-400 uppercase tracking-wider">03 // Renderização</h2>
                </div>
                <div className="p-5 space-y-4 flex-grow">
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Direção de Arte</label>
                    <select
                      name="style"
                      value={formData.style}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:outline-none appearance-none"
                    >
                      {options.style.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">Modelo de Iluminação</label>
                    <select
                      name="lighting"
                      value={formData.lighting}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-200 focus:border-orange-500/50 focus:outline-none appearance-none"
                    >
                      {options.lighting.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>
            </div>

            {/* Especificações Técnicas */}
            <section className="bg-zinc-900/30 border border-zinc-800/60 rounded-lg px-4 py-4 flex flex-col md:flex-row gap-6 items-end justify-between backdrop-blur-sm">
              <div className="flex gap-6 w-full md:w-auto">
                <div className="space-y-2 flex-1 md:flex-none">
                  <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-2">
                    <Camera size={12} className="text-red-600" /> Lente
                  </label>
                  <select
                    name="camera"
                    value={formData.camera}
                    onChange={handleInputChange}
                    className="w-full md:w-40 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-xs text-zinc-200 focus:border-orange-500/50 focus:outline-none appearance-none"
                  >
                    {options.camera.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2 flex-1 md:flex-none">
                  <label className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold flex items-center gap-2">
                    <Film size={12} className="text-red-600" /> Proporção
                  </label>
                  <select
                    name="aspectRatio"
                    value={formData.aspectRatio}
                    onChange={handleInputChange}
                    className="w-full md:w-32 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-xs text-zinc-200 focus:border-orange-500/50 focus:outline-none appearance-none"
                  >
                    {options.aspectRatio.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="text-[10px] text-zinc-600 font-mono hidden md:block text-right">
                ALVO: UNIVERSAL (PT-BR)
                <br />
                QUALIDADE: MÁXIMA
              </div>
            </section>
          </div>

          <div className="lg:col-span-4 h-full">
            <div className="sticky top-6 h-full flex flex-col">
              <div className="bg-black border border-zinc-800 rounded-lg shadow-2xl flex flex-col h-full min-h-[500px] overflow-hidden">
                <div className="bg-zinc-900/80 border-b border-zinc-800 px-4 py-3 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-orange-500" />
                    <span className="text-xs font-bold text-zinc-300 tracking-wider">PROMPT_</span>
                  </div>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                  </div>
                </div>

                <div className="flex-grow bg-black p-0 relative">
                  <textarea
                    value={generatedPrompt}
                    readOnly
                    className="w-full h-full bg-black text-zinc-300 font-mono text-xs md:text-sm leading-relaxed p-4 resize-none focus:outline-none"
                    spellCheck="false"
                  />
                </div>

                <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 space-y-3">
                  <button
                    onClick={copyToClipboard}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md font-medium text-xs border transition-all uppercase tracking-wider ${
                      copied
                        ? "bg-zinc-900 border-green-900 text-green-500"
                        : "bg-black border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check size={14} /> Copiado!
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copiar Prompt
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-zinc-900 pt-4 px-1">
                <div className="flex justify-between items-end text-[10px] text-zinc-600 font-mono">
                  <div className="space-y-1">
                    <p>TOKEN_LIMIT: UNLIMITED</p>
                    <p>LATENCY: 45ms</p>
                  </div>
                  <div className="text-right">
                    <p>SERVER: US-EAST-1</p>
                    <p className="text-emerald-900">STATUS: OPERATIONAL</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharacterPromptGenerator;
