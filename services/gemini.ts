
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

// Always use process.env.API_KEY directly as a string.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const geminiService = {
  // Chat Bot (gemini-3-pro-preview)
  async chat(message: string, history: any[] = []) {
    const ai = getAI();
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: "You are Femi9 Core Assistant, an expert in menstrual health, period care products, and CRM data analysis. Help the staff manage leads and customers effectively.",
      }
    });
    return await chat.sendMessage({ message });
  },

  // Summarize Lead History
  async summarizeLeadInteractions(leadName: string, interactions: any[]) {
    const ai = getAI();
    const historyText = interactions.map(i => `[${i.timestamp}] ${i.type} by ${i.performedBy}: ${i.content}`).join('\n');
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Please summarize the interaction history for lead "${leadName}" and suggest the next best action.
      
      History:
      ${historyText}`,
      config: {
        systemInstruction: "You are a senior sales manager at Femi9. Provide concise, strategic summaries and actionable next steps.",
      }
    });
    return response.text;
  },

  // Generate Call Summary
  // Added to fix the error in App.tsx where generateCallSummary was missing.
  async generateCallSummary(lead: any, duration: number) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Generate a concise summary for a sales call with lead "${lead.name}".
      Duration: ${duration} seconds.
      Lead Priority: ${lead.priority}
      Lead Source: ${lead.source}
      Interaction History (JSON): ${JSON.stringify(lead.interactions)}`,
      config: {
        systemInstruction: "You are an AI call analyst for Femi9. Summarize the key points of the conversation and suggest sentiment.",
      }
    });
    return response.text;
  },

  // Suggest Follow-up Timing
  async suggestFollowUpTiming(lead: any) {
    const ai = getAI();
    const historyText = lead.interactions.map((i: any) => `[${i.timestamp}] ${i.type}: ${i.content}`).join('\n');
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Based on the following lead's priority, source, and interaction history, suggest the OPTIMAL follow-up date and time.
      
      Current Time: ${new Date().toLocaleString()}
      Lead: ${JSON.stringify({ name: lead.name, priority: lead.priority, source: lead.source, status: lead.status })}
      History:
      ${historyText}
      
      Provide a suggested date/time (e.g., "Tomorrow at 10 AM") and a short reason why this timing is optimal for conversion.`,
      config: {
        systemInstruction: "You are an AI sales optimization expert. You understand conversion psychology and lead urgency.",
      }
    });
    return response.text;
  },

  // Smart Assignment Logic
  async getSmartAssignmentRecommendation(lead: any, executives: any[]) {
    const ai = getAI();
    const execProfiles = executives.map(e => ({
      name: e.name,
      conversion: e.metrics.conversionRate,
      load: e.metrics.currentLeadCount,
      responseTime: e.metrics.avgResponseTime,
      location: e.metrics.location
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Recommend the best Sales Executive for the following lead based on their performance metrics and proximity.
      
      Lead: ${JSON.stringify({ name: lead.name, city: lead.city, priority: lead.priority, coordinates: lead.coordinates })}
      Executives: ${JSON.stringify(execProfiles)}
      
      Provide a justification and a ranking. Return in a friendly but professional tone.`,
      config: {
        systemInstruction: "You are a Sales Operations Specialist at Femi9. Your goal is to maximize conversion by matching the right executive to the right lead based on data.",
      }
    });
    return response.text;
  },

  // Search Grounding (gemini-3-flash-preview)
  async searchMarketTrends(query: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide the latest market trends for: ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });
    return {
      text: response.text,
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  },

  // Image Generation (gemini-3-pro-image-preview)
  async generateAdImage(prompt: string, aspectRatio: string = "1:1", imageSize: string = "1K") {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: imageSize as any
        }
      }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  },

  // Video Generation (veo-3.1-fast-generate-preview)
  async generatePromoVideo(prompt: string, aspectRatio: '16:9' | '9:16' = '16:9') {
    const ai = getAI();
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: aspectRatio
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return null;
    
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  },

  // Image Understanding (gemini-3-pro-preview)
  async analyzeFeedbackImage(base64Image: string, prompt: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
          { text: prompt }
        ]
      }
    });
    return response.text;
  }
};

// Audio Utilities for Live API
export const audioUtils = {
  encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  },
  decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  },
  async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }
};
