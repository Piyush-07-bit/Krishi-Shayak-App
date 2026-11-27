import React, { useEffect, useRef, useState } from 'react';
import {
  Languages,
  MessageSquare,
  Mic,
  Send,
  ShieldCheck,
  Square,
  ThumbsUp,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ChatMessage, ForumPost } from '../types';
import { speakText } from '../utils/voice';

export const CommunityPage: React.FC = () => {
  const { user, lang } = useApp();
  const [tab, setTab] = useState<'forum' | 'chat'>('forum');
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [translatedIds, setTranslatedIds] = useState<Record<string, boolean>>({});

  // New Forum Post
  const [postForm, setPostForm] = useState({
    crop: user?.crops?.[0] || 'Wheat',
    title: '',
    body: '',
  });
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Live Chat Room
  const [chatText, setChatText] = useState('');
  const [recording, setRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState('');
  const recorderRef = useRef<MediaRecorder | null>(null);

  const loadData = () => {
    fetch('/api/community/posts')
      .then((r) => r.json())
      .then((d) => setPosts(d.posts || []))
      .catch(() => {});
    fetch('/api/community/chat')
      .then((r) => r.json())
      .then((d) => setChatMessages(d.messages || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      fetch('/api/community/chat')
        .then((r) => r.json())
        .then((d) => setChatMessages(d.messages || []))
        .catch(() => {});
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title.trim() || !postForm.body.trim()) return;
    const res = await fetch('/api/community/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorId: user?.id || 'farmer-1',
        authorName: user?.name || 'Guest Farmer',
        authorRole: user?.role || 'farmer',
        location: user ? `${user.district}, ${user.state}` : 'India',
        ...postForm,
      }),
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => [data.post, ...prev]);
      setPostForm({ ...postForm, title: '', body: '' });
    }
  };

  const upvotePost = async (id: string) => {
    const res = await fetch(`/api/community/posts/${id}/upvote`, { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => prev.map((p) => (p.id === id ? data.post : p)));
    }
  };

  const submitReply = async (postId: string) => {
    const body = replyDrafts[postId]?.trim();
    if (!body) return;
    const res = await fetch(`/api/community/posts/${postId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorName: user?.name || 'Guest Farmer',
        authorRole: user?.role || 'farmer',
        body,
      }),
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
      setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  const startVoiceNote = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    mr.ondataavailable = (e) => chunks.push(e.data);
    mr.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      const reader = new FileReader();
      reader.onloadend = () => {
        setRecordedAudioUrl(String(reader.result || ''));
      };
      reader.readAsDataURL(blob);
      stream.getTracks().forEach((t) => t.stop());
    };
    mr.start();
    recorderRef.current = mr;
    setRecording(true);
  };

  const stopVoiceNote = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() && !recordedAudioUrl) return;
    const res = await fetch('/api/community/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorId: user?.id || 'farmer-1',
        authorName: user?.name || 'Guest Farmer',
        authorRole: user?.role || 'farmer',
        location: user ? `${user.district}, ${user.state}` : 'India',
        text: chatText,
        audioDataUrl: recordedAudioUrl,
      }),
    });
    const data = await res.json();
    if (res.ok && data.message) {
      setChatMessages((prev) => [...prev, data.message]);
      setChatText('');
      setRecordedAudioUrl('');
    }
  };

  const toggleTranslate = (id: string) => {
    setTranslatedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-teal-700" />
            <span>
              {lang === 'hi'
                ? 'किसान समुदाय मंच व लाइव चैट रूम'
                : 'Community Q&A Forum & Real-Time Chat Room'}
            </span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {lang === 'hi'
              ? 'साथी किसानों व कृषि अधिकारियों से जुड़ें — वॉइस संदेश व हिंदी अनुवाद के साथ।'
              : 'Discuss crop issues with farmers & experts, send voice messages, and translate messages to Hindi.'}
          </p>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('forum')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'forum' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            Q&A Forum ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              tab === 'chat' ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            Live Chat Room ({chatMessages.length})
          </button>
        </div>
      </div>

      {tab === 'forum' ? (
        <div className="grid lg:grid-cols-3 gap-5">
          {/* Ask Community Form */}
          <form
            onSubmit={createPost}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-slate-900">
              {lang === 'hi' ? 'समुदाय से सवाल पूछें' : 'Ask Community Forum'}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Crop</label>
              <input
                value={postForm.crop}
                onChange={(e) => setPostForm({ ...postForm, crop: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Title</label>
              <input
                required
                value={postForm.title}
                onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                placeholder="e.g., Best organic spray for tomato curl?"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Details</label>
              <textarea
                required
                rows={3}
                value={postForm.body}
                onChange={(e) => setPostForm({ ...postForm, body: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold"
            >
              Post Question
            </button>
          </form>

          {/* Forum Posts */}
          <div className="lg:col-span-2 space-y-4">
            {posts.map((post) => {
              const showHi = translatedIds[post.id] ?? lang === 'hi';
              return (
                <div
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800">
                          {post.crop}
                        </span>
                        <span className="font-semibold text-slate-700">{post.authorName}</span>
                        <span className="text-slate-400">• {post.location}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{post.title}</h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleTranslate(post.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        <span>{showHi ? 'EN' : 'हिंदी'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => upvotePost(post.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{post.upvotes}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700">{showHi ? post.bodyHi : post.body}</p>

                  {/* Replies */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {post.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className={`p-3 rounded-xl text-xs space-y-1 ${
                          rep.authorRole === 'expert'
                            ? 'bg-sky-50 border border-sky-200'
                            : 'bg-slate-50 border border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 flex items-center gap-1">
                            {rep.authorName}
                            {rep.authorRole === 'expert' && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-700 text-white text-[10px]">
                                <ShieldCheck className="w-3 h-3" /> Verified Expert
                              </span>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakText(showHi ? rep.bodyHi : rep.body, showHi ? 'hi' : 'en')
                            }
                            className="text-slate-500 hover:text-emerald-700"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-slate-800 leading-relaxed">
                          {showHi ? rep.bodyHi : rep.body}
                        </p>
                      </div>
                    ))}

                    <div className="flex gap-2 pt-1">
                      <input
                        value={replyDrafts[post.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Write a helpful reply..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => submitReply(post.id)}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Real-time Chat Room with Voice Messages & Hindi Translation */
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {chatMessages.map((msg) => {
              const showHi = translatedIds[msg.id] ?? lang === 'hi';
              return (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-2xl border ${
                    msg.authorRole === 'expert'
                      ? 'bg-sky-50 border-sky-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{msg.authorName}</span>
                      <span className="text-slate-500">({msg.location})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleTranslate(msg.id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-300 text-[11px] font-semibold"
                      >
                        <Languages className="w-3 h-3" />
                        <span>{showHi ? 'Original' : 'हिंदी अनुवाद'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(showHi ? msg.textHi : msg.text, showHi ? 'hi' : 'en')
                        }
                        className="p-1 rounded hover:bg-white"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-emerald-700" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-800">{showHi ? msg.textHi : msg.text}</p>
                  {msg.audioDataUrl && (
                    <audio controls src={msg.audioDataUrl} className="mt-2 h-8 max-w-full" />
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={sendChatMessage} className="pt-3 border-t flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={recording ? stopVoiceNote : startVoiceNote}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                recording
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
              }`}
            >
              {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{recording ? 'Stop Voice Note' : 'Record Voice Note'}</span>
            </button>

            <input
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder={
                recordedAudioUrl
                  ? 'Voice note ready! Add caption or click Send...'
                  : 'Type a message to fellow farmers...'
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
