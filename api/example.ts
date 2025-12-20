import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { verb } = req.body;

  if (!verb) {
    return res.status(400).json({ error: 'Missing verb' });
  }

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Sortu euskarazko esaldi natural eta labur bat aditza erabiliz.',
        },
        {
          role: 'user',
          content: verb,
        },
      ],
      max_tokens: 40,
      temperature: 0.7,
    });

    const example =
      completion.choices[0]?.message?.content?.trim() || '';

    res.status(200).json({ example });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'OpenAI error' });
  }
}
