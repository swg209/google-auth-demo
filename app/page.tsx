'use client';

import { createBrowserClient } from '@supabase/ssr';
import { User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

// Define the type for a message
interface Message {
  id: number;
  created_at: string;
  content: string;
}

// Define the type for AI content
interface AiContent {
  id: number;
  created_at: string;
  content: string;
  user_id: string;
}

export default function Home() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [aiHistory, setAiHistory] = useState<AiContent[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        fetchMessages();
        fetchAiHistory();
      }
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchMessages();
        fetchAiHistory();
      } else {
        setMessages([]);
        setAiHistory([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function fetchMessages() {
    const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      setMessages(data as Message[]);
    }
  }

  async function fetchAiHistory() {
    const { data, error } = await supabase.from('ai_content').select('*').order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching AI history:', error);
    } else {
      setAiHistory(data as AiContent[]);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (newMessage.trim() === '' || !user) return;

    const { data, error } = await supabase.from('messages').insert([{ content: newMessage }]).select();
    if (error) {
      console.error('Error sending message:', error);
    } else {
      setNewMessage('');
      if (data) {
        setMessages([data[0] as Message, ...messages]);
      }
    }
  }

  async function handleGenerateContent() {
    if (!user) return;

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-blessing', {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate content');
      }

      const { blessing } = await response.json();

      const { data, error } = await supabase
        .from('ai_content')
        .insert([{ content: blessing, user_id: user.id }])
        .select();

      if (error) {
        throw error;
      }

      if (data) {
        setAiHistory([data[0] as AiContent, ...aiHistory]);
      }
    } catch (error) {
      console.error('Error generating AI content:', error);
      alert('Failed to generate blessing. Please check the console for details.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/auth/callback`,
      },
    });
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <main className="flex min-h-screen flex-col items-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold mb-8">AI Content Platform</h1>
        {user ? (
          <div className="flex items-center gap-4">
            <p>Welcome, {user.email}</p>
            <button
              onClick={signOut}
              className="px-4 py-2 font-semibold text-white bg-red-500 rounded hover:bg-red-700"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={signInWithGoogle}
            className="px-4 py-2 font-semibold text-white bg-blue-500 rounded hover:bg-blue-700"
          >
            Sign In with Google
          </button>
        )}
      </div>

      {user && (
        <>
          <div className="w-full max-w-5xl mt-8">
            <h2 className="text-2xl font-bold mb-4">Message Board</h2>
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
            <div className="space-y-4 mt-4">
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

          <div className="w-full max-w-5xl mt-12">
            <h2 className="text-2xl font-bold mb-4">AI Blessing Generator</h2>
            <button
              onClick={handleGenerateContent}
              disabled={isGenerating}
              className="px-4 py-2 font-semibold text-white bg-purple-500 rounded hover:bg-purple-700 disabled:bg-purple-300"
            >
              {isGenerating ? 'Generating...' : 'Generate Good Night Blessing'}
            </button>
          </div>

          <div className="w-full max-w-5xl mt-8">
            <h2 className="text-2xl font-bold mb-4">AI Content History</h2>
            <div className="space-y-4">
              {aiHistory.map((item) => (
                <div key={item.id} className="p-4 bg-gray-200 rounded-lg text-black">
                  <p>{item.content}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </main>
  );
}