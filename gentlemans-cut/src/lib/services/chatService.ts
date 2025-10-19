import { openaiClient } from '../ai/openaiClient';
import { REGGIE_SYSTEM_PROMPT } from '../ai/reggiePersona';
import { bookingService } from './bookingService';
import { availabilityService } from './availabilityService';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatSession {
  sessionId: string;
  messages: ChatMessage[];
  currentBooking?: Partial<any>;
}

const sessions = new Map<string, ChatSession>();

export const chatService = {
  async processMessage(sessionId: string, userMessage: string) {
    let session = sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        messages: [{ role: 'system', content: REGGIE_SYSTEM_PROMPT }],
        currentBooking: {},
      };
      sessions.set(sessionId, session);
    }

    session.messages.push({ role: 'user', content: userMessage });

    const tools = this.getAvailableTools();

    const response = await openaiClient.chat({
      messages: session.messages,
      tools,
    });

    if (response.toolCalls) {
      for (const toolCall of response.toolCalls) {
        const result = await this.executeToolCall(toolCall, session);
        session.messages.push({
          role: 'assistant',
          content: `[Function: ${toolCall.function.name}] ${JSON.stringify(result)}`,
        });
      }

      const finalResponse = await openaiClient.chat({
        messages: session.messages,
      });

      session.messages.push({
        role: 'assistant',
        content: finalResponse.content,
      });

      return {
        message: finalResponse.content,
        sessionId,
      };
    }

    session.messages.push({
      role: 'assistant',
      content: response.content,
    });

    return {
      message: response.content,
      sessionId,
    };
  },

  getAvailableTools() {
    return [
      {
        type: 'function',
        function: {
          name: 'check_availability',
          description: 'Check available time slots for a barber and service',
          parameters: {
            type: 'object',
            properties: {
              date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
              barberId: { type: 'string', description: 'Optional barber ID' },
              serviceType: { type: 'string', enum: ['basic_cut', 'beard_trim', 'wash', 'skincare'] },
            },
            required: ['date', 'serviceType'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'create_booking',
          description: 'Create a new booking after collecting all required information',
          parameters: {
            type: 'object',
            properties: {
              customerName: { type: 'string' },
              phoneNumber: { type: 'string' },
              email: { type: 'string' },
              barberId: { type: 'string' },
              serviceType: { type: 'string' },
              startTime: { type: 'string', description: 'ISO 8601 datetime' },
              cardNumber: { type: 'string', description: '16-digit card number' },
            },
            required: ['customerName', 'phoneNumber', 'barberId', 'serviceType', 'startTime', 'cardNumber'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_barber_workloads',
          description: 'Get booking counts for all barbers on a specific date',
          parameters: {
            type: 'object',
            properties: {
              date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
            },
            required: ['date'],
          },
        },
      },
    ];
  },

  async executeToolCall(toolCall: any, session: ChatSession) {
    const { name, arguments: args } = toolCall.function;
    const params = JSON.parse(args);

    switch (name) {
      case 'check_availability':
        return await availabilityService.getAvailableSlots(params);

      case 'create_booking':
        try {
          const booking = await bookingService.createBooking(params);
          return { success: true, booking };
        } catch (error: any) {
          if (error.message === 'BOOKING_TOO_SOON') {
            const alternatives = await bookingService.getAlternativeSlots(
              new Date(params.startTime),
              params.serviceType
            );
            return { success: false, reason: 'too_soon', alternatives };
          }
          return { success: false, reason: error.message };
        }

      case 'get_barber_workloads':
        return await availabilityService.getBarberWorkloads(new Date(params.date));

      default:
        return { error: 'Unknown function' };
    }
  },
};
