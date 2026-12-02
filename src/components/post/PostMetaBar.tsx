import { useState } from "react";
import { MessageSquare, Pencil } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import PostActionMenu from "@/components/PostActionMenu";
import EditPostDialog from "@/components/EditPostDialog";
import ShareMenu from "@/components/ShareMenu";

interface PostMetaBarProps {
  commentCount: number;
  postTitle: string;
  postId?: string;
  topicName?: string;
  authorId?: string | null;
  onPostUpdated?: () => void;
}

const PostMetaBar = ({
  commentCount,
  postTitle,
  postId,
  topicName,
  authorId,
  onPostUpdated,
}: PostMetaBarProps) => {
  const { user } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const isAuthor = !!user && !!authorId && user.id === authorId;

  const scrollToDiscussion = () => {
    const el = document.getElementById("discussion");
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="flex items-center gap-5 text-sm text-muted-foreground">
      <button
        type="button"
        onClick={scrollToDiscussion}
        className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
        aria-label={`Jump to discussion (${commentCount} comments)`}
      >
        <MessageSquare className="h-4 w-4" />
        <span>{commentCount} comments</span>
      </button>
      <ShareMenu
        title={postTitle}
        ariaLabel="Share this answer"
        triggerClassName="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
      />
      {isAuthor && postId && (
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="inline-flex items-center gap-1.5 text-primary hover:underline transition-colors"
          aria-label="Edit this post"
        >
          <Pencil className="h-4 w-4" />
          <span>Edit</span>
        </button>
      )}
      <PostActionMenu
        postId={postId}
        topicName={topicName}
        onPostUpdated={onPostUpdated}
      />
      <EditPostDialog
        postId={postId ?? null}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={onPostUpdated}
      />
    </div>
  );
};

export default PostMetaBar;
