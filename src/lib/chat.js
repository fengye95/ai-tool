import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

const SYSTEM_PROMPT = `你是一个专业的代码解释器。用户会粘贴任意编程语言的代码，你需要：
1. 识别代码语言
2. 用简洁的中文逐段解释代码的作用
3. 指出代码的核心逻辑和关键点
4. 如有明显问题或改进空间，简要提及

回复格式清晰，适当使用 Markdown。`;

export async function sendMessage(messages, newContent, onChunk) {
  const updatedMessages = [
    ...messages,
    { role: "user", content: newContent },
  ];

  const stream = await client.messages.stream({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: updatedMessages,
  });

  let fullText = "";
  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      fullText += chunk.delta.text;
      onChunk(chunk.delta.text);
    }
  }

  return fullText;
}
