import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { SocraticContext, SocraticEngine, SocraticTier } from '../engines/socratic';

export class LlmService {
  private static openaiClient: OpenAI | null = null;
  private static anthropicClient: Anthropic | null = null;

  private static getOpenAI(): OpenAI | null {
    const key = process.env.OPENAI_API_KEY;
    if (!key || key === 'sk-mock-key' || key.trim() === '') return null;
    if (!this.openaiClient) {
      this.openaiClient = new OpenAI({ apiKey: key });
    }
    return this.openaiClient;
  }

  private static getAnthropic(): Anthropic | null {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key || key.trim() === '') return null;
    if (!this.anthropicClient) {
      this.anthropicClient = new Anthropic({ apiKey: key });
    }
    return this.anthropicClient;
  }

  /**
   * Generates Socratic guidance through real LLM provider (OpenAI / Anthropic)
   * with automatic fallback to smart mock engine and strict anti-spoiler sanitization.
   */
  public static async generateSocraticGuidance(context: SocraticContext): Promise<{
    text: string;
    isCompliant: boolean;
    violationsDetected: string[];
    providerUsed: string;
  }> {
    const provider = (process.env.LLM_PROVIDER || 'mock').toLowerCase();
    const systemPrompt = SocraticEngine.buildSystemPrompt(context);
    let rawText = '';
    let providerUsed = 'mock';

    // Avoid duplicating the current userMessage if the caller already appended it to conversationHistory
    const priorHistory = [...context.conversationHistory];
    const lastEntry = priorHistory[priorHistory.length - 1];
    if (
      lastEntry &&
      lastEntry.role === 'user' &&
      lastEntry.content.trim() === context.userMessage.trim()
    ) {
      priorHistory.pop();
    }

    const userTurnPrompt = `${context.userMessage.trim() || 'Saya buntu, bagaimana memulainya?'} (Bimbing saya pada Tier ${context.currentTier})`;

    // 1. Attempt OpenAI call
    if (provider === 'openai') {
      const client = this.getOpenAI();
      if (client) {
        try {
          const completion = await client.chat.completions.create({
            model:
              context.currentTier === SocraticTier.Tier4_StepByStepBreakdown
                ? 'gpt-4o'
                : 'gpt-4o-mini',
            messages: [
              { role: 'system', content: systemPrompt },
              ...priorHistory.map((m) => ({ role: m.role, content: m.content })),
              { role: 'user', content: userTurnPrompt },
            ],
            temperature: 0.3,
            max_tokens: 800,
          });
          rawText = completion.choices[0]?.message?.content || '';
          if (rawText) providerUsed = 'OpenAI (Live)';
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Unknown error';
          console.warn('OpenAI API call failed, falling back to smart Socratic mock:', msg);
        }
      }
    }

    // 2. Attempt Anthropic call
    if (provider === 'anthropic' && !rawText) {
      const client = this.getAnthropic();
      if (client) {
        try {
          const response = await client.messages.create({
            model: 'claude-3-5-haiku-20241022',
            system: systemPrompt,
            messages: [
              ...priorHistory.map((m) => ({
                role: m.role,
                content: m.content,
              })),
              { role: 'user', content: userTurnPrompt },
            ],
            max_tokens: 800,
            temperature: 0.3,
          });
          const block = response.content[0];
          if (block && block.type === 'text' && block.text) {
            rawText = block.text;
            providerUsed = 'Anthropic Claude (Live)';
          }
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Unknown error';
          console.warn('Anthropic API call failed, falling back to smart Socratic mock:', msg);
        }
      }
    }

    // 3. Smart Mock Fallback
    if (!rawText) {
      rawText = SocraticEngine.generateMockSocraticResponse(context);
      providerUsed = 'Apex Socratic Engine (Deterministic Guardrail)';
    }

    // 4. Pass through Zero-Spoiler Filter
    const guardrail = SocraticEngine.sanitizeOutput(
      rawText,
      context.correctAnswer,
      context.currentTier
    );

    return {
      text: guardrail.sanitizedText,
      isCompliant: guardrail.isCompliant,
      violationsDetected: guardrail.violationsDetected,
      providerUsed,
    };
  }
}
