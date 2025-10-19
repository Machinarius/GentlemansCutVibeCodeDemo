import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const openaiClient = {
  async chat(params: {
    messages: Array<{ role: string; content: string }>;
    tools?: any[];
  }) {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: params.messages as any,
      tools: params.tools,
      temperature: 0.7,
      max_tokens: 500,
    });

    const choice = response.choices[0];

    return {
      content: choice.message.content || '',
      toolCalls: choice.message.tool_calls,
    };
  },
};
