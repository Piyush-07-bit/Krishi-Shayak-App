import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, ThumbsUp, Send, Mic, Square, Languages, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  loadChatMessages,
  loadForumPosts,
  saveChatMessages,
  saveForumPosts,
} from '../services/storage';
import type { ChatMessage, ForumPost } from '../types';

export function CommunityModule() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [replyTextByPost, setReplyTextByPost] = useState<Record<string, string>>({});

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [showHindi, setShowHindi] = useState(false);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    setPosts(loadForumPosts());
    setMessages(loadChatMessages());
  }, []);

  function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !user) return;
    const post: ForumPost = {
      id: `fp-${Date.now()}`,
      authorId: user.uid,
      authorName: user.name,
      title: newTitle.trim(),
      body: newBody.trim() || 'Looking for advice from fellow farmers.',
      likes: 0,
      replies: [],
      postedAt: 'Just now',
    };
    const next = [post, ...posts];
    setPosts(next);
    saveForumPosts(next);
    setNewTitle('');
    setNewBody('');
  }

  function handleLike(postId: string) {
    const next = posts.map((p) => (p.id === postId ? { ...p, likes: p.likes + 1 } : p));
    setPosts(next);
    saveForumPosts(next);
  }

  function handleReply(postId: string) {
    const text = (replyTextByPost[postId] || '').trim();
    if (!text || !user) return;
    const next = posts.map((p) =>
      p.id === postId
        ? {
            ...p,
            replies: [
              ...p.replies,
              { id: `r-${Date.now()}`, authorName: user.name, body: text, postedAt: 'Just now' },
            ],
          }
        : p
    );
    setPosts(next);
    saveForumPosts(next);
    setReplyTextByPost((prev) => ({ ...prev, [postId]: '' }));
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;
    const msg: ChatMessage = {
      id: `cm-${Date.now()}`,
      userId: user.uid,
      senderName: user.name,
      text: chatInput.trim(),
      hindiText: `हिंदी अनुवाद: ${chatInput.trim()}`,
      sentAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
    const next = [...messages, msg];
    setMessages(next);
    saveChatMessages(next);
    setChatInput('');
  }

  async function toggleVoiceNote() {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (!user) return;
          const msg: ChatMessage = {
            id: `cm-${Date.now()}`,
            userId: user.uid,
            senderName: user.name,
            text: 'Voice message',
            hindiText: 'वॉइस संदेश',
            voiceDataUrl: String(reader.result),
            sentAt: new Date().toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
          const next = [...messages, msg];
          setMessages(next);
          saveChatMessages(next);
        };
        reader.readAsDataURL(blob);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setRecording(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center gap-2">
        <Info className="w-4 h-4 shrink-0" />
        <span>
          Community posts and chat room messages are public to all Krishi Sahayak users.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Q&A Forum */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-brand-700" />
            <div>
              <h2 className="text-base font-bold text-stone-900">Forum Discussions</h2>
              <p className="text-xs text-stone-500">Ask and answer questions with fellow farmers</p>
            </div>
          </div>

          <form onSubmit={handleCreatePost} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Question title..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            />
            <textarea
              rows={2}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Add crop details or context..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold"
            >
              Post Question
            </button>
          </form>

          <div className="space-y-3 max-h-[28rem] overflow-y-auto">
            {posts.map((post) => (
              <div key={post.id} className="p-4 rounded-xl border border-stone-200 space-y-2">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-semibold text-stone-700">{post.authorName}</span>
                  <span>{post.postedAt}</span>
                </div>
                <h3 className="text-sm font-bold text-stone-900">{post.title}</h3>
                <p className="text-xs text-stone-600">{post.body}</p>

                <div className="flex items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => handleLike(post.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-brand-700"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{post.likes} Likes</span>
                  </button>
                  <span className="text-xs text-stone-500">{post.replies.length} Replies</span>
                </div>

                {post.replies.length > 0 && (
                  <div className="mt-2 pl-3 border-l-2 border-brand-200 space-y-1.5">
                    {post.replies.map((r) => (
                      <div key={r.id} className="text-xs">
                        <span className="font-semibold text-stone-800">{r.authorName}: </span>
                        <span className="text-stone-700">{r.body}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={replyTextByPost[post.id] || ''}
                    onChange={(e) =>
                      setReplyTextByPost((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Write a reply..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleReply(post.id)}
                    className="px-3 py-1.5 rounded-lg bg-stone-800 text-white text-xs font-medium"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Farmers Chat Room */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 flex flex-col h-[38rem]">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
            <div>
              <h2 className="text-base font-bold text-stone-900">Farmers Group Chat</h2>
              <p className="text-xs text-stone-500">Text &amp; voice messages</p>
            </div>
            <button
              type="button"
              onClick={() => setShowHindi((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                showHindi
                  ? 'bg-brand-700 text-white border-brand-700'
                  : 'bg-stone-50 text-stone-700 border-stone-300'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{showHindi ? 'Hindi On' : 'Translate to Hindi'}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
            {messages.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1">
                  <span className="font-semibold text-brand-800">{m.senderName}</span>
                  <span>{m.sentAt}</span>
                </div>
                {m.voiceDataUrl ? (
                  <audio controls src={m.voiceDataUrl} className="w-full h-8 mt-1" />
                ) : (
                  <p className="text-sm text-stone-800">
                    {showHindi && m.hindiText ? m.hindiText : m.text}
                  </p>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSendChat} className="pt-3 border-t border-stone-200 flex gap-2">
            <button
              type="button"
              onClick={() => void toggleVoiceNote()}
              title={recording ? 'Stop recording' : 'Record voice note'}
              className={`p-2.5 rounded-xl border transition ${
                recording
                  ? 'bg-red-600 border-red-600 text-white animate-pulse'
                  : 'bg-stone-100 border-stone-300 text-stone-700'
              }`}
            >
              {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold inline-flex items-center gap-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
