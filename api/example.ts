import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') {
      return res.status(405).send('Method Not Allowed');
    }

    const verb = (req.body?.verb || '').toString().trim().toLowerCase();
    if (!verb) return res.status(400).json({ error: 'Missing verb' });

    const prompt = `Sortu euskarazko esaldi bakar bat "${verb}" aditza erabiliz. Esaldia naturala eta laburra izan dadila (10-16 hitz).`;

    const response = await client.responses.create({
      model: 'gpt-5',
      input: prompt,
    });

    const example = (response.output_text || '').trim();
    return res.status(200).json({ example });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
