import { processUserChat } from '../services/aiAgent.service.js';
import { voiceService } from '../services/voice.service.js';
import { executeQuery } from '../config/db.js';

export const assistantController = {
  // POST /api/assistant/chat
  chat: async (req, res, next) => {
    try {
      const { message, conversationId, history = [] } = req.body;
      const user = req.user;

      if (!message || !message.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Prompt message is required.'
        });
      }

      // Process chat with AI Agent & Tool Calling
      const result = await processUserChat({
        message: message.trim(),
        conversationId,
        user,
        history
      });

      // Save to Conversation History if conversationId exists
      const convId = result.conversationId;
      try {
        await executeQuery(`
          IF NOT EXISTS (SELECT 1 FROM [dbo].[AIConversationHistory] WHERE ConversationID = @convId)
          BEGIN
            INSERT INTO [dbo].[AIConversationHistory] ([ConversationID], [UserID], [Title])
            VALUES (@convId, @userId, @title);
          END
        `, {
          convId,
          userId: user.userId,
          title: message.slice(0, 50)
        });

        // Save User Message
        await executeQuery(`
          INSERT INTO [dbo].[AIMessageHistory] ([ConversationID], [Role], [Content])
          VALUES (@convId, 'user', @content)
        `, { convId, content: message });

        // Save Assistant Message
        await executeQuery(`
          INSERT INTO [dbo].[AIMessageHistory] ([ConversationID], [Role], [Content], [ToolCallsJson], [StructuredDataJson])
          VALUES (@convId, 'assistant', @content, @toolCalls, @structured)
        `, {
          convId,
          content: result.response.markdown,
          toolCalls: JSON.stringify({ name: result.toolName, args: result.toolArgs }),
          structured: JSON.stringify(result.response)
        });
      } catch (dbErr) {
        // Silently continue if history write fails in mirror mode
      }

      return res.json({
        success: true,
        conversationId: convId,
        provider: result.provider,
        toolName: result.toolName,
        toolArgs: result.toolArgs,
        response: result.response,
        executionTimeMs: result.executionTimeMs
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/assistant/speech
  generateSpeech: async (req, res, next) => {
    try {
      const { text, voice = 'alloy' } = req.body;
      if (!text) {
        return res.status(400).json({ success: false, message: 'Text is required for TTS.' });
      }

      const speechData = await voiceService.generateSpeech(text, voice);
      return res.json({
        success: true,
        ...speechData
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/assistant/conversations
  getConversations: async (req, res, next) => {
    try {
      const userId = req.user.userId;
      const rows = await executeQuery(`
        SELECT [ConversationID], [Title], [CreatedAt], [UpdatedAt]
        FROM [dbo].[AIConversationHistory]
        WHERE [UserID] = @userId
        ORDER BY [UpdatedAt] DESC
      `, { userId }).catch(() => []);

      return res.json({
        success: true,
        conversations: rows
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/assistant/conversations/:id
  getConversationMessages: async (req, res, next) => {
    try {
      const convId = req.params.id;
      const rows = await executeQuery(`
        SELECT [MessageID], [Role], [Content], [ToolCallsJson], [StructuredDataJson], [CreatedAt]
        FROM [dbo].[AIMessageHistory]
        WHERE [ConversationID] = @convId
        ORDER BY [CreatedAt] ASC
      `, { convId }).catch(() => []);

      return res.json({
        success: true,
        messages: rows.map(r => ({
          id: r.MessageID,
          role: r.Role,
          content: r.Content,
          toolCalls: r.ToolCallsJson ? JSON.parse(r.ToolCallsJson) : null,
          structured: r.StructuredDataJson ? JSON.parse(r.StructuredDataJson) : null,
          createdAt: r.CreatedAt
        }))
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/assistant/conversations/:id
  deleteConversation: async (req, res, next) => {
    try {
      const convId = req.params.id;
      await executeQuery(`
        DELETE FROM [dbo].[AIConversationHistory] WHERE [ConversationID] = @convId
      `, { convId }).catch(() => {});

      return res.json({
        success: true,
        message: 'Conversation deleted.'
      });
    } catch (err) {
      next(err);
    }
  }
};
