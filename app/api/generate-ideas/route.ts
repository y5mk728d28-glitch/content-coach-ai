import Anthropic from "@anthropic-ai/sdk";
import type { AnalysisResult, GeneratedIdea } from "@/lib/types";

export const dynamic = "force-dynamic";

const IDEAS_TOOL = {
  name: "return_ideas",
  description: "Devuelve las ideas de video generadas.",
  input_schema: {
    type: "object" as const,
    properties: {
      ideas: {
        type: "array" as const,
        items: {
          type: "object" as const,
          properties: {
            title: { type: "string" as const },
            hook: { type: "string" as const },
            reasoning: { type: "string" as const },
            scriptQuestions: {
              type: "array" as const,
              items: { type: "string" as const },
            },
            scriptOutline: {
              type: "array" as const,
              items: { type: "string" as const },
            },
          },
          required: [
            "title",
            "hook",
            "reasoning",
            "scriptQuestions",
            "scriptOutline",
          ],
        },
      },
    },
    required: ["ideas"],
  },
};

function buildPrompt(analysis: AnalysisResult, context: string) {
  const top = analysis.topPerformers
    .map((r) => `- "${r.title}" (${r.platform}, ${r.engagementScore}% engagement, ${r.views} vistas)`)
    .join("\n");
  const bottom = analysis.bottomPerformers
    .map((r) => `- "${r.title}" (${r.platform}, ${r.engagementScore}% engagement, ${r.views} vistas)`)
    .join("\n");

  return `Eres un guionista y editor profesional de contenido para redes sociales (YouTube, Facebook, Instagram, TikTok).

Analiza estos datos reales de rendimiento del creador y genera 3 ideas de próximo video/post.

CONTENIDO CON MEJOR RENDIMIENTO:
${top || "(sin datos)"}

CONTENIDO CON PEOR RENDIMIENTO:
${bottom || "(sin datos)"}

Duración con mejor engagement: ${analysis.bestDurationBucket}
Engagement promedio: ${(analysis.avgEngagementRate * 100).toFixed(2)}%

CONTEXTO ADICIONAL DEL CREADOR:
${context || "(sin contexto adicional)"}

Para cada idea entrega:
- title: un título/gancho de video listo para publicar
- hook: la primera frase literal para los primeros 3 segundos del video
- reasoning: por qué esta idea funcionará, basado en los datos de arriba
- scriptQuestions: 4-6 preguntas clave que el guion debe responder
- scriptOutline: 5-8 puntos/beats del guion en orden (intro, desarrollo, cierre/CTA)

Responde solo usando la herramienta return_ideas.`;
}

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        error:
          "Falta configurar ANTHROPIC_API_KEY en el servidor. Agrega tu clave en .env.local para generar ideas con IA.",
      },
      { status: 500 }
    );
  }

  const body = (await request.json()) as {
    analysis: AnalysisResult;
    context?: string;
  };

  const anthropic = new Anthropic({ apiKey });

  const message = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 4096,
    tools: [IDEAS_TOOL],
    tool_choice: { type: "tool", name: "return_ideas" },
    messages: [
      {
        role: "user",
        content: buildPrompt(body.analysis, body.context ?? ""),
      },
    ],
  });

  const toolUse = message.content.find((block) => block.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    return Response.json(
      { error: "La IA no devolvió resultados válidos." },
      { status: 502 }
    );
  }

  const ideas = (toolUse.input as { ideas: GeneratedIdea[] }).ideas;
  return Response.json({ ideas });
}
