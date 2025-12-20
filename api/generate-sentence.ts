import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { verb } = req.body;

  if (!verb) {
    return res.status(400).json({ error: 'Verb missing' });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'Sortu euskarazko esaldi sinple eta zuzena.'
          },
          {
            role: 'user',
            content: `Sortu esaldi bat "${verb}" aditza erabiliz.`
          }
        ],
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    const sentence = data.choices?.[0]?.message?.content;

    res.status(200).json({ sentence });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate sentence' });
  }
}
