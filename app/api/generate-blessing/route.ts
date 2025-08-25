import { NextResponse } from 'next/server';

// The API endpoint for MiniMax chat completions.
const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion';

export async function POST() {
  const groupId = process.env.MINIMAX_GROUP_ID;
  const apiKey = process.env.MINIMAX_API_KEY;

  if (!groupId || !apiKey) {
    return NextResponse.json(
      { error: 'MiniMax API keys are not configured in .env.local' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${MINIMAX_API_URL}?GroupId=${groupId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'abab5.5-chat',
        tokens_to_generate: 200,
        messages: [
          {
            sender_type: 'USER',
            text: '请用中文生成一条晚安祝福语，风格要温馨、简短。',
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('MiniMax API error:', errorText);
      return NextResponse.json(
        { error: `MiniMax API request failed: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Extract the generated text from the MiniMax API response.
    const blessingText = data.choices?.[0]?.text?.trim();

    if (!blessingText) {
      console.error('Could not extract blessing text from MiniMax response:', data);
      return NextResponse.json(
        { error: 'Failed to parse blessing text from MiniMax response.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ blessing: blessingText });
  } catch (error) {
    console.error('Error calling MiniMax API:', error);
    return NextResponse.json(
      { error: 'An internal server error occurred while calling MiniMax API.' },
      { status: 500 }
    );
  }
}

