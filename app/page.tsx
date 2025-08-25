'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useState } from 'react';

// Define the type for a message
interface Message {
  id: number;
  created_at: string;
  content: string;
}

export default function Home() {
  // IMPORTANT: Make sure to create a `.env.local` file in your project's root
  // and add your Supabase URL and anon key.
  // NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_URL"
  // NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      setMessages(data as Message[]);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    const { data, error } = await supabase.from('messages').insert([{ content: newMessage }]).select();
    if (error) {
      console.error('Error sending message:', error);
    } else {
      setNewMessage('');
      // Add the new message to the top of the list
      if (data) {
        setMessages([data[0] as Message, ...messages]);
      }
    }
  }

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    });

    if (error) {
      console.error('Error signing in with Google:', error);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold mb-8">Message Board</h1>
        <button
          onClick={signInWithGoogle}
          className="px-4 py-2 font-semibold text-white bg-blue-500 rounded hover:bg-blue-700"
        >
          Sign In with Google
        </button>
      </div>

      <div className="w-full max-w-5xl mt-8">
        <form onSubmit={handleSendMessage} className="flex gap-4">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Write your message..."
            className="flex-grow p-2 border border-gray-300 rounded text-black"
          />
          <button
            type="submit"
            className="px-4 py-2 font-semibold text-white bg-green-500 rounded hover:bg-green-700"
          >
            Send
          </button>
        </form>
      </div>

      <div className="w-full max-w-5xl mt-8">
        <h2 className="text-2xl font-bold mb-4">Messages</h2>
        <div className="space-y-4">
          {messages.map((message) => (
            <div key={message.id} className="p-4 bg-gray-100 rounded-lg text-black">
              <p>{message.content}</p>
              <p className="text-xs text-gray-500 mt-2">
                {new Date(message.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
