"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Heart, Loader2, MessageCircle, RefreshCw, Send } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { useToast } from "@/components/Toast";
import { Button, Card, PageShell, SectionHeader } from "@/components/ui/apple";
import { useAuth } from "@/context/AuthContext";
import { useAuthCheck } from "@/hooks/useAuthCheck";
import { addComment, getUserByFirebaseUid, likePrompt, listPromptComments, listPrompts, listUserLikes, syncAuthenticatedUser, unlikePrompt } from "@/lib/database";
import { cn } from "@/lib/utils";
import type { AppUser, Comment, Prompt } from "@/types/database";

type PromptInteractionState = {
  liked: boolean;
  likesCount: number;
  comments: Comment[];
  commentsLoaded: boolean;
  commentsVisible: boolean;
  commentDraft: string;
  loadingComments: boolean;
  savingComment: boolean;
  togglingLike: boolean;
};

type InteractionMap = Record<string, PromptInteractionState>;

function createInteraction(prompt: Prompt, likesCount = prompt.likesCount, liked = false): PromptInteractionState {
  return {
    liked,
    likesCount,
    comments: [],
    commentsLoaded: false,
    commentsVisible: false,
    commentDraft: "",
    loadingComments: false,
    savingComment: false,
    togglingLike: false
  };
}

function getCommentUserName(comment: Comment, fallbackUser: AppUser | null) {
  return comment.user?.displayName ?? fallbackUser?.displayName ?? "PrompterAI User";
}

function isAlreadyLikedError(error: unknown) {
  return error instanceof Error && (error.message.includes("ALREADY_EXISTS") || error.message.includes("like_pkey"));
}

export default function PublicPromptsPage() {
  const { user, loading: authLoading } = useAuth();
  const { requireAuth, loginModal } = useAuthCheck({
    title: "Sign in to join the conversation",
    description: "Log in to like public prompts and post comments with your PrompterAI account."
  });
  const { showToast } = useToast();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [interactions, setInteractions] = useState<InteractionMap>({});
  const [loading, setLoading] = useState(true);

  const promptCountLabel = useMemo(() => {
    if (!prompts.length) return "No public prompts yet";
    return `${prompts.length} public prompt${prompts.length === 1 ? "" : "s"}`;
  }, [prompts.length]);

  const loadPrompts = useCallback(async () => {
    setLoading(true);
    try {
      const [data, likesData] = await Promise.all([
        listPrompts(),
        appUser ? listUserLikes(appUser.id) : Promise.resolve({ likes: [] })
      ]);
      const likedPromptIds = new Set(likesData.likes.map((like) => like.prompt.id));
      const publicPrompts = data.prompts.filter((prompt) => prompt.status === "published");
      setPrompts(publicPrompts);
      setInteractions((current) => {
        const next: InteractionMap = {};
        for (const prompt of publicPrompts) {
          next[prompt.id] = {
            ...(current[prompt.id] ?? createInteraction(prompt)),
            liked: likedPromptIds.has(prompt.id),
            likesCount: prompt.likesCount
          };
        }
        return next;
      });
    } catch (error) {
      console.error("Prompt list load failed", error);
      showToast(error instanceof Error ? error.message : "Prompts could not be loaded.", "error");
    } finally {
      setLoading(false);
    }
  }, [appUser, showToast]);

  useEffect(() => {
    void loadPrompts();
  }, [loadPrompts]);

  useEffect(() => {
    async function loadUser() {
      if (!user) {
        setAppUser(null);
        return;
      }

      await syncAuthenticatedUser(user);
      const userData = await getUserByFirebaseUid(user.uid);
      setAppUser(userData.users[0] ?? null);
    }

    if (!authLoading) {
      void loadUser().catch((error) => {
        console.error("User profile load failed", error);
        showToast(error instanceof Error ? error.message : "User profile could not be loaded.", "error");
      });
    }
  }, [authLoading, showToast, user]);

  async function loadComments(promptId: string) {
    setInteractions((current) => ({
      ...current,
      [promptId]: { ...current[promptId], loadingComments: true }
    }));

    try {
      const data = await listPromptComments(promptId);
      setInteractions((current) => ({
        ...current,
        [promptId]: { ...current[promptId], comments: data.comments, commentsLoaded: true, commentsVisible: true, loadingComments: false }
      }));
    } catch (error) {
      setInteractions((current) => ({
        ...current,
        [promptId]: { ...current[promptId], loadingComments: false }
      }));
      showToast(error instanceof Error ? error.message : "Comments could not be loaded.", "error");
    }
  }

  async function toggleLike(promptId: string) {
    if (!requireAuth({
      title: "Sign in to like prompts",
      description: "Likes are connected to your account so each user can support a prompt once."
    })) {
      return;
    }

    if (!appUser) {
      showToast("Your profile is still loading. Please try again.", "info");
      return;
    }

    const state = interactions[promptId];
    if (!state || state.togglingLike) return;

    setInteractions((current) => ({
      ...current,
      [promptId]: { ...current[promptId], togglingLike: true }
    }));

    try {
      const nextLiked = !state.liked;
      const nextLikesCount = Math.max(0, state.likesCount + (nextLiked ? 1 : -1));

      if (state.liked) {
        await unlikePrompt({ userId: appUser.id, promptId, likesCount: nextLikesCount });
      } else {
        await likePrompt({ userId: appUser.id, promptId, likesCount: nextLikesCount });
      }

      setInteractions((current) => {
        const currentPrompt = current[promptId];
        return {
          ...current,
          [promptId]: {
            ...currentPrompt,
            liked: nextLiked,
            likesCount: nextLikesCount,
            togglingLike: false
          }
        };
      });
    } catch (error) {
      if (isAlreadyLikedError(error)) {
        setInteractions((current) => ({
          ...current,
          [promptId]: { ...current[promptId], liked: true, togglingLike: false }
        }));
        return;
      }

      setInteractions((current) => ({
        ...current,
        [promptId]: { ...current[promptId], togglingLike: false }
      }));
      showToast(error instanceof Error ? error.message : "Like action failed.", "error");
    }
  }

  async function submitComment(event: FormEvent<HTMLFormElement>, promptId: string) {
    event.preventDefault();

    if (!requireAuth({
      title: "Sign in to comment",
      description: "Comments are posted from your account so the community knows who replied."
    })) {
      return;
    }

    if (!appUser) {
      showToast("Your profile is still loading. Please try again.", "info");
      return;
    }

    const state = interactions[promptId];
    const content = state?.commentDraft.trim();
    if (!content || state.savingComment) return;

    const prompt = prompts.find((item) => item.id === promptId);
    if (!prompt) return;

    setInteractions((current) => ({
      ...current,
      [promptId]: { ...current[promptId], savingComment: true }
    }));

    try {
      const data = await addComment({ content, userId: appUser.id, promptId });
      const insertedComment = data.comment_insert;
      const comment: Comment = insertedComment?.user ? insertedComment : {
        id: insertedComment?.id ?? `pending-${Date.now()}`,
        content: insertedComment?.content ?? content,
        createdAt: insertedComment?.createdAt ?? new Date().toISOString(),
        user: appUser,
        prompt
      };

      setInteractions((current) => ({
        ...current,
        [promptId]: {
          ...current[promptId],
          comments: [...current[promptId].comments, comment],
          commentsLoaded: true,
          commentsVisible: true,
          commentDraft: "",
          savingComment: false
        }
      }));
      void loadComments(promptId);
      showToast("Comment added.");
    } catch (error) {
      setInteractions((current) => ({
        ...current,
        [promptId]: { ...current[promptId], savingComment: false }
      }));
      showToast(error instanceof Error ? error.message : "Comment could not be saved.", "error");
    }
  }

  function updateCommentDraft(promptId: string, value: string) {
    setInteractions((current) => ({
      ...current,
      [promptId]: { ...current[promptId], commentDraft: value }
    }));
  }

  function toggleComments(promptId: string) {
    const state = interactions[promptId];
    if (!state?.commentsLoaded) {
      void loadComments(promptId);
      return;
    }

    setInteractions((current) => ({
      ...current,
      [promptId]: { ...current[promptId], commentsVisible: !current[promptId].commentsVisible }
    }));
  }

  return (
    <PageShell>
      {loginModal}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader eyebrow="Community" title="Public Prompts" description="Public prompts shared by users appear here. Anyone can view them; sign in to like or comment." />
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-[#6e6e73]">{promptCountLabel}</span>
          <Button type="button" variant="secondary" onClick={loadPrompts} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="flex min-h-60 items-center justify-center">
          <Loader2 className="animate-spin text-[#0071e3]" size={28} />
        </Card>
      ) : prompts.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {prompts.map((prompt) => {
            const state = interactions[prompt.id] ?? createInteraction(prompt);

            return (
              <Card key={prompt.id} className="grid gap-4 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#0071e3]">{prompt.category.categoryName}</p>
                    <h2 className="mt-1 text-lg font-semibold text-[#1d1d1f] dark:text-neutral-100">{prompt.title}</h2>
                    <p className="mt-1 text-xs text-[#86868b]">By {prompt.user.displayName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLike(prompt.id)}
                    disabled={state.togglingLike}
                    className={cn(
                      "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition disabled:opacity-60",
                      state.liked ? "border-red-200 bg-red-50 text-red-600" : "border-black/8 bg-white text-[#1d1d1f] hover:bg-[#fbfbfd]"
                    )}
                  >
                    <Heart size={16} fill={state.liked ? "currentColor" : "none"} />
                    {state.likesCount}
                  </button>
                </div>

                <pre className="max-h-64 overflow-auto whitespace-pre-wrap wrap-break-word rounded-2xl border border-black/6 bg-[#fbfbfd] p-4 text-sm leading-6 text-[#1d1d1f]">
                  {prompt.systemPrompt}
                </pre>

                <div className="grid gap-3 border-t border-black/6 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d1d1f]">
                      <MessageCircle size={16} />
                      Comments
                    </p>
                    <button type="button" onClick={() => toggleComments(prompt.id)} className="text-sm font-semibold text-[#0071e3] hover:underline">
                      {state.loadingComments ? "Loading..." : state.commentsLoaded && state.commentsVisible ? "Hide comments" : "Load comments"}
                    </button>
                  </div>

                  {state.commentsVisible && state.comments.length ? (
                    <div className="grid gap-2">
                      {state.comments.map((comment) => (
                        <div key={comment.id} className="rounded-2xl bg-[#fbfbfd] p-3">
                          <p className="text-xs font-semibold text-[#6e6e73]">{getCommentUserName(comment, appUser)}</p>
                          <p className="mt-1 text-sm leading-6 text-[#1d1d1f]">{comment.content}</p>
                        </div>
                      ))}
                    </div>
                  ) : state.commentsVisible && state.commentsLoaded ? (
                    <p className="text-sm text-[#86868b]">No comments yet.</p>
                  ) : (
                    <p className="text-sm text-[#86868b]">No comments loaded yet.</p>
                  )}

                  <form onSubmit={(event) => submitComment(event, prompt.id)} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={state.commentDraft}
                      onChange={(event) => updateCommentDraft(prompt.id, event.target.value)}
                      onFocus={() => {
                        if (!appUser) {
                          requireAuth({
                            title: "Sign in to write a comment",
                            description: "Log in first, then your comment will be attached to your account."
                          });
                        }
                      }}
                      placeholder={appUser ? "Write a comment" : "Log in to comment"}
                      readOnly={!appUser}
                      disabled={state.savingComment}
                      className="min-h-11 flex-1 rounded-2xl border border-black/8 bg-white px-4 text-sm outline-none transition focus:border-[#0071e3] focus:ring-4 focus:ring-[#0071e3]/10 disabled:opacity-60"
                    />
                    <Button type="submit" disabled={!state.commentDraft.trim() || state.savingComment} className="px-4">
                      {state.savingComment ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                      Post
                    </Button>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No public prompts yet" description="Generate a prompt and click Save. Published prompts will appear here." />
      )}
    </PageShell>
  );
}
